// GET /api/account/auth/session → { customer } when signed in, { customer: null } otherwise.
// Asks the backend every time (GET /api/customers/me), so a blocked or deleted account is signed out at once.
import { NextResponse, type NextRequest } from 'next/server';
import { CUSTOMER_COOKIE, backendUrl, clearSessionCookie } from '@/lib/server/customerSession';

export async function GET(request: NextRequest) {
  const token = request.cookies.get(CUSTOMER_COOKIE)?.value;
  if (!token) return NextResponse.json({ customer: null });
  try {
    const res = await fetch(`${backendUrl()}/api/customers/me`, {
      headers: { Accept: 'application/json', Authorization: `Bearer ${token}` },
      cache: 'no-store',
    });
    if (res.status === 401 || res.status === 403) {
      const response = NextResponse.json({ customer: null });
      clearSessionCookie(response);
      return response;
    }
    if (!res.ok) return NextResponse.json({ message: 'Unable to check your sign-in.' }, { status: 503 });
    return NextResponse.json({ customer: await res.json() });
  } catch {
    return NextResponse.json({ message: 'We can’t reach our server right now.' }, { status: 503 });
  }
}
