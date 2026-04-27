import { NextResponse } from 'next/server';

export async function GET() {
  const response = NextResponse.redirect(`${process.env.NEXT_PUBLIC_APP_URL}`);
  response.cookies.delete('auth_token');
  return response;
}
