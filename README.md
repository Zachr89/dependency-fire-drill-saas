# dependency-fire-drill-saas

**GitHub App + visual dependency blast radius analysis for supply chain security**

## What is this?

A freemium SaaS platform that transforms dependency risk assessment from a local CLI tool into a collaborative web dashboard with GitHub integration. Scan public repositories for free; unlock private repos, CI/CD pipelines, Slack alerts, and historical tracking for $29/month. Built for teams that need to understand the security surface of their dependency trees at a glance.

## Features

- **Blast Radius Visualization** – Interactive dependency graphs with risk heatmaps highlighting filesystem access, network calls, and eval() usage
- **GitHub App Integration** – Automatic PR comments warning about risky package additions in real-time
- **CI/CD Templates** – One-click GitHub Actions and GitLab CI integration for automated scanning
- **Slack & Discord Alerts** – Webhook notifications for new CVE detections in your dependency tree
- **Historical Tracking** – Monitor dependency risk trends over time with audit logs
- **Freemium Model** – Free tier for public repositories; $29/mo for private repos and premium features
- **Enterprise Ready** – SSO support and $299/mo organization tier for teams at scale

## Quick Start

### Installation

1. **Clone and install dependencies**
   ```bash
   git clone <repo>
   cd dependency-fire-drill-saas
   npm install
   ```

2. **Configure environment variables**
   ```bash
   cp .env.example .env.local
   ```
   Add your GitHub App credentials, Stripe API keys, and database URL.

3. **Setup database**
   ```bash
   npm run db:push
   ```

4. **Start development server**
   ```bash
   npm run dev
   ```
   Open `http://localhost:3000` in your browser.

### GitHub App Registration

1. Create a GitHub App at `https://github.com/settings/apps/new`
2. Set webhook URL to `https://yourdomain.com/api/webhooks/github`
3. Add permissions: `contents:read`, `pull_requests:write`, `metadata:read`
4. Copy Client ID and private key to `.env.local`

## Usage

### For Users

1. **Sign in** via GitHub OAuth on the homepage
2. **Grant app permissions** when prompted
3. **View repositories** on the dashboard – public repos scan immediately
4. **Subscribe** to enable private repo scanning and CI/CD integration
5. **Configure alerts** – Connect Slack workspace and set notification preferences

### For Developers

```typescript
// Analyze a dependency tree
import { analyzeDependencies } from '@/lib/scanner/analyzer'

const report = await analyzeDependencies({
  repoOwner: 'user',
  repoName: 'my-project',
  branch: 'main'
})

// Access blast radius scores
console.log(report.blastRadius) // 0-100 risk score
console.log(report.riskFactors) // [{ type: 'filesystem_access', packages: [...] }]
```

## Tech Stack

- **Framework**: Next.js 14 (App Router)
- **Language**: TypeScript
- **Database**: Drizzle ORM with PostgreSQL
- **Auth**: GitHub OAuth + JWT sessions
- **Payments**: Stripe (Checkout + Webhooks)
- **Styling**: Tailwind CSS
- **GitHub Integration**: Octokit (GitHub API client)
- **Deployment**: Vercel-ready

## License

MIT