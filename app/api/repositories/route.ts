import { NextRequest, NextResponse } from 'next/server';
import { verifyToken } from '@/lib/auth/jwt';
import { db } from '@/lib/db';
import { repositories } from '@/lib/db/schema';
import { eq } from 'drizzle-orm';

export async function GET(request: NextRequest) {
  const token = request.cookies.get('auth_token')?.value;

  if (!token) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }

  const payload = await verifyToken(token);
  if (!payload) {
    return NextResponse.json({ error: 'Invalid token' }, { status: 401 });
  }

  const repos = await db
    .select({
      id: repositories.id,
      fullName: repositories.fullName,
      isPrivate: repositories.isPrivate,
      lastScanAt: repositories.lastScanAt,
    })
    .from(repositories)
    .where(eq(repositories.userId, payload.userId));

  return NextResponse.json(repos);
}
