import { NextResponse } from 'next/server';
import { githubApp } from '@/lib/github/app';

export async function GET() {
  const { url } = githubApp.oauth.getWebFlowAuthorizationUrl({
    state: crypto.randomUUID(),
    scopes: ['user:email', 'read:org'],
    redirectUrl: `${process.env.NEXT_PUBLIC_APP_URL}/api/auth/github/callback`,
  });

  return NextResponse.redirect(url);
}
