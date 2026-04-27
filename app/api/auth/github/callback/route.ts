import { NextRequest, NextResponse } from 'next/server';
import { githubApp } from '@/lib/github/app';
import { db } from '@/lib/db';
import { users } from '@/lib/db/schema';
import { eq } from 'drizzle-orm';
import { createToken } from '@/lib/auth/jwt';

export async function GET(request: NextRequest) {
  const searchParams = request.nextUrl.searchParams;
  const code = searchParams.get('code');

  if (!code) {
    return NextResponse.redirect(`${process.env.NEXT_PUBLIC_APP_URL}?error=no_code`);
  }

  try {
    // Exchange code for token
    const { authentication } = await githubApp.oauth.createToken({
      code,
    });

    // Fetch user info
    const octokit = await githubApp.oauth.getUserOctokit({
      token: authentication.token,
    });

    const { data: githubUser } = await octokit.rest.users.getAuthenticated();

    // Find or create user
    let [user] = await db
      .select()
      .from(users)
      .where(eq(users.githubId, githubUser.id))
      .limit(1);

    if (!user) {
      const [newUser] = await db
        .insert(users)
        .values({
          githubId: githubUser.id,
          username: githubUser.login,
          email: githubUser.email,
          avatarUrl: githubUser.avatar_url,
        })
        .returning();
      user = newUser;
    }

    // Create JWT
    const token = await createToken({
      userId: user.id,
      githubId: user.githubId,
    });

    // Set cookie and redirect
    const response = NextResponse.redirect(
      `${process.env.NEXT_PUBLIC_APP_URL}/dashboard`
    );
    response.cookies.set('auth_token', token, {
      httpOnly: true,
      secure: process.env.NODE_ENV === 'production',
      sameSite: 'lax',
      maxAge: 60 * 60 * 24 * 7, // 7 days
    });

    return response;
  } catch (error) {
    console.error('GitHub OAuth error:', error);
    return NextResponse.redirect(
      `${process.env.NEXT_PUBLIC_APP_URL}?error=auth_failed`
    );
  }
}
