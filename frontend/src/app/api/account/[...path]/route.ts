// Forwards the website's account calls to the backend with the customer's token from the cookie.
//   /api/account/me/**      → backend /api/customers/me/**  (needs sign-in)
//   POST /api/account/orders → backend POST /api/orders     (guests too; signed-in customers get the order on their account)
// Nothing else is forwarded.
import { NextResponse, type NextRequest } from 'next/server';
import { CUSTOMER_COOKIE, backendUrl, clearSessionCookie, isSameOrigin } from '@/lib/server/customerSession';

type RouteContext = { params: Promise<{ path: string[] }> };

const MUTATING = new Set(['POST', 'PUT', 'PATCH', 'DELETE']);

function target(method: string, path: string[]): { url: string; needsSignIn: boolean } | null {
  const encoded = path.map((s) => encodeURIComponent(s)).join('/');
  if (path[0] === 'me') return { url: `/api/customers/${encoded}`, needsSignIn: true };
  if (path.length === 1 && path[0] === 'orders' && method === 'POST') return { url: '/api/orders', needsSignIn: false };
  return null;
}

async function proxy(request: NextRequest, context: RouteContext): Promise<NextResponse> {
  if (MUTATING.has(request.method) && !isSameOrigin(request)) {
    return NextResponse.json({ message: 'Cross-origin request rejected.' }, { status: 403 });
  }
  const { path } = await context.params;
  const t = target(request.method, path ?? []);
  if (!t) return NextResponse.json({ message: 'Not found.' }, { status: 404 });

  const token = request.cookies.get(CUSTOMER_COOKIE)?.value;
  if (t.needsSignIn && !token) return NextResponse.json({ message: 'Please sign in.' }, { status: 401 });

  const headers = new Headers({ Accept: 'application/json' });
  if (token) headers.set('Authorization', `Bearer ${token}`);
  const contentType = request.headers.get('content-type');
  if (contentType) headers.set('Content-Type', contentType);

  try {
    const res = await fetch(`${backendUrl()}${t.url}${request.nextUrl.search}`, {
      method: request.method,
      headers,
      body: MUTATING.has(request.method) ? await request.arrayBuffer() : undefined,
      cache: 'no-store',
      redirect: 'manual',
    });
    const out = new NextResponse(res.status === 204 ? null : res.body, {
      status: res.status,
      headers: { 'content-type': res.headers.get('content-type') ?? 'application/json' },
    });
    if (res.status === 401 && token) clearSessionCookie(out);
    return out;
  } catch {
    return NextResponse.json({ message: 'We can’t reach our server right now. Please try again.' }, { status: 503 });
  }
}

export const GET = proxy;
export const POST = proxy;
export const PUT = proxy;
export const DELETE = proxy;
