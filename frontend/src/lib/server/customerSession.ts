// Server-only helpers for the customer sign-in cookie (used by src/app/api/account/**).
// The customer's token from the backend lives in the httpOnly cookie "kl-customer-session":
// the browser can't read it, and it is separate from the admin cookie ("kl-admin-session").
import { NextResponse, type NextRequest } from 'next/server';

export const CUSTOMER_COOKIE = 'kl-customer-session';

export const backendUrl = () => (process.env.BACKEND_URL || 'http://localhost:8080').replace(/\/+$/, '');

/** Blocks form posts from other websites (the cookie is sent with any same-site request). */
export const isSameOrigin = (request: NextRequest) => request.headers.get('origin') === request.nextUrl.origin;

export function setSessionCookie(response: NextResponse, token: string, maxAgeSeconds: number) {
  response.cookies.set({
    name: CUSTOMER_COOKIE,
    value: token,
    httpOnly: true,
    secure: process.env.NODE_ENV === 'production',
    sameSite: 'lax',
    path: '/',
    maxAge: maxAgeSeconds,
  });
}

export function clearSessionCookie(response: NextResponse) {
  setSessionCookie(response, '', 0);
}

/** The backend's error text ("detail" of its JSON), or a fallback. */
export async function backendMessage(res: Response, fallback: string): Promise<string> {
  try {
    const body = (await res.json()) as { detail?: string; message?: string };
    return body.detail || body.message || fallback;
  } catch {
    return fallback;
  }
}

interface BackendAuthResponse {
  accessToken: string;
  tokenType: string;
  expiresIn: number;
  customer: unknown;
}

/** Sends sign-in / sign-up to the backend, keeps the token in the cookie, returns only the customer to the browser. */
export async function authenticate(request: NextRequest, backendPath: string, fallbackError: string): Promise<NextResponse> {
  if (!isSameOrigin(request)) return NextResponse.json({ message: 'Cross-origin request rejected.' }, { status: 403 });
  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ message: 'Please fill in the form.' }, { status: 400 });
  }
  try {
    const res = await fetch(`${backendUrl()}${backendPath}`, {
      method: 'POST',
      headers: { Accept: 'application/json', 'Content-Type': 'application/json' },
      body: JSON.stringify(body),
      cache: 'no-store',
    });
    if (!res.ok) {
      return NextResponse.json({ message: await backendMessage(res, fallbackError) }, { status: res.status >= 500 ? 503 : res.status });
    }
    const result = (await res.json()) as BackendAuthResponse;
    if (typeof result.accessToken !== 'string' || !result.accessToken || result.tokenType !== 'Bearer' || !(result.expiresIn > 0)) {
      return NextResponse.json({ message: 'The sign-in server sent an invalid answer.' }, { status: 502 });
    }
    const response = NextResponse.json({ customer: result.customer });
    setSessionCookie(response, result.accessToken, result.expiresIn);
    return response;
  } catch {
    return NextResponse.json({ message: 'We can’t reach our server right now. Please try again.' }, { status: 503 });
  }
}

/** Forwards a small JSON form to the backend (no sign-in needed) and passes the answer on. */
export async function forwardForm(request: NextRequest, backendPath: string, fallbackError: string): Promise<NextResponse> {
  if (!isSameOrigin(request)) return NextResponse.json({ message: 'Cross-origin request rejected.' }, { status: 403 });
  try {
    const res = await fetch(`${backendUrl()}${backendPath}`, {
      method: 'POST',
      headers: { Accept: 'application/json', 'Content-Type': 'application/json' },
      body: await request.text(),
      cache: 'no-store',
    });
    if (!res.ok) return NextResponse.json({ message: await backendMessage(res, fallbackError) }, { status: res.status >= 500 ? 503 : res.status });
    const body = res.status === 204 ? {} : ((await res.json().catch(() => ({}))) as Record<string, unknown>);
    return NextResponse.json({ ok: true, ...body });
  } catch {
    return NextResponse.json({ message: 'We can’t reach our server right now. Please try again.' }, { status: 503 });
  }
}
