import { NextRequest, NextResponse } from 'next/server';
import { Webhooks } from '@octokit/webhooks';
import { db } from '@/lib/db';
import { repositories, scans } from '@/lib/db/schema';
import { eq } from 'drizzle-orm';
import { getInstallationOctokit } from '@/lib/github/app';
import { analyzeRepository } from '@/lib/scanner/analyzer';

const webhooks = new Webhooks({
  secret: process.env.GITHUB_WEBHOOK_SECRET!,
});

export async function POST(request: NextRequest) {
  const body = await request.text();
  const signature = request.headers.get('x-hub-signature-256')!;
  const event = request.headers.get('x-github-event')!;

  try {
    await webhooks.verify(body, signature);
  } catch (error) {
    return NextResponse.json({ error: 'Invalid signature' }, { status: 400 });
  }

  const payload = JSON.parse(body);

  try {
    switch (event) {
      case 'installation':
        // Handle app installation
        break;

      case 'push': {
        // Trigger scan on push to default branch
        const { repository, after, installation } = payload;

        if (repository.default_branch !== payload.ref.split('/').pop()) {
          break;
        }

        const [repo] = await db
          .select()
          .from(repositories)
          .where(eq(repositories.githubRepoId, repository.id))
          .limit(1);

        if (!repo) break;

        const octokit = await getInstallationOctokit(installation.id);
        const analysis = await analyzeRepository(
          repository.owner.login,
          repository.name,
          after,
          octokit
        );

        await db.insert(scans).values({
          repositoryId: repo.id,
          commitSha: after,
          branch: repository.default_branch,
          totalDependencies: analysis.summary.total,
          criticalRisk: analysis.summary.critical,
          highRisk: analysis.summary.high,
          mediumRisk: analysis.summary.medium,
          lowRisk: analysis.summary.low,
          graphData: analysis.graph,
          rawResults: { packages: analysis.packages },
          triggeredBy: 'webhook',
        });

        await db
          .update(repositories)
          .set({ lastScanAt: new Date() })
          .where(eq(repositories.id, repo.id));

        break;
      }

      case 'pull_request': {
        // Comment on PR with dependency analysis
        const { pull_request, repository, installation } = payload;

        if (payload.action !== 'opened' && payload.action !== 'synchronize') {
          break;
        }

        const octokit = await getInstallationOctokit(installation.id);
        const analysis = await analyzeRepository(
          repository.owner.login,
          repository.name,
          pull_request.head.sha,
          octokit
        );

        const comment = `## 🔍 Dependency Fire Drill Report

**Total Dependencies**: ${analysis.summary.total}
- 🚨 Critical Risk: ${analysis.summary.critical}
- ⚠️ High Risk: ${analysis.summary.high}
- ⚡ Medium Risk: ${analysis.summary.medium}
- ℹ️ Low Risk: ${analysis.summary.low}
- ✅ Safe: ${analysis.summary.safe}

${
  analysis.summary.critical > 0
    ? '⚠️ **This PR introduces critical risk dependencies!**'
    : ''
}

[View detailed analysis →](${process.env.NEXT_PUBLIC_APP_URL}/dashboard)`;

        await octokit.rest.issues.createComment({
          owner: repository.owner.login,
          repo: repository.name,
          issue_number: pull_request.number,
          body: comment,
        });

        break;
      }
    }

    return NextResponse.json({ success: true });
  } catch (error) {
    console.error('Webhook handler error:', error);
    return NextResponse.json(
      { error: 'Webhook processing failed' },
      { status: 500 }
    );
  }
}
