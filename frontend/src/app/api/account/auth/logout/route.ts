// POST /api/account/auth/logout → removes the session cookie (tokens are stateless, nothing to tell the backend).
import { NextResponse, type NextRequest } from 'next/server';
import { clearSessionCookie, isSameOrigin } from '@/lib/server/customerSession';

export async function POST(request: NextRequest) {
  if (!isSameOrigin(request)) return NextResponse.json({ message: 'Cross-origin request rejected.' }, { status: 403 });
  const response = NextResponse.json({ ok: true });
  clearSessionCookie(response);
  return response;
}
