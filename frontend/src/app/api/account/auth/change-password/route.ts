// POST /api/account/auth/change-password { currentPassword, newPassword } → { customer }.
// The backend answers with a fresh sign-in (older ones end), which replaces the cookie here.
import { NextResponse, type NextRequest } from 'next/server';
import { CUSTOMER_COOKIE, backendMessage, backendUrl, isSameOrigin, setSessionCookie } from '@/lib/server/customerSession';

export async function POST(request: NextRequest) {
  if (!isSameOrigin(request)) return NextResponse.json({ message: 'Cross-origin request rejected.' }, { status: 403 });
  const token = request.cookies.get(CUSTOMER_COOKIE)?.value;
  if (!token) return NextResponse.json({ message: 'Please sign in.' }, { status: 401 });
  try {
    const res = await fetch(`${backendUrl()}/api/customers/me/password`, {
      method: 'PUT',
      headers: { Accept: 'application/json', 'Content-Type': 'application/json', Authorization: `Bearer ${token}` },
      body: await request.text(),
      cache: 'no-store',
    });
    if (!res.ok) return NextResponse.json({ message: await backendMessage(res, 'Password not changed. Please try again.') }, { status: res.status });
    const result = (await res.json()) as { accessToken: string; expiresIn: number; customer: unknown };
    const response = NextResponse.json({ customer: result.customer });
    setSessionCookie(response, result.accessToken, result.expiresIn);
    return response;
  } catch {
    return NextResponse.json({ message: 'We can’t reach our server right now. Please try again.' }, { status: 503 });
  }
}
