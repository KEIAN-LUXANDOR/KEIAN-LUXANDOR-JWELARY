
import { revalidateTag } from 'next/cache';
import { NextRequest, NextResponse } from 'next/server';
import { BACKEND_TAG } from '@/lib/server/cacheTag';

const COOKIE_NAME = 'kl-admin-session';

type RouteContext = {
  params: Promise<{
    path: string[];
  }>;
};

const MUTATING_METHODS = new Set(['POST', 'PUT', 'PATCH', 'DELETE']);

function isSameOrigin(request: NextRequest): boolean {
  const origin = request.headers.get('origin');

  return origin !== null && origin === request.nextUrl.origin;
}

function clearSessionCookie(response: NextResponse): void {
  response.cookies.set({
    name: COOKIE_NAME,
    value: '',
    httpOnly: true,
    secure: process.env.NODE_ENV === 'production',
    sameSite: 'lax',
    path: '/',
    maxAge: 0,
  });
}

async function proxyAdminRequest(
  request: NextRequest,
  context: RouteContext,
): Promise<NextResponse> {
  if (MUTATING_METHODS.has(request.method) && !isSameOrigin(request)) {
    return NextResponse.json(
      { message: 'Cross-origin request rejected.' },
      { status: 403 },
    );
  }

  const token = request.cookies.get(COOKIE_NAME)?.value;

  if (!token) {
    return NextResponse.json(
      { message: 'Admin authentication required.' },
      { status: 401 },
    );
  }

  const { path } = await context.params;

  if (!path || path.length === 0) {
    return NextResponse.json(
      { message: 'Admin API path is required.' },
      { status: 400 },
    );
  }

  const backendUrl = (
    process.env.BACKEND_URL || 'http://localhost:8080'
  ).replace(/\/+$/, '');

  const encodedPath = path.map((segment) =>
    encodeURIComponent(segment),
  ).join('/');

  const targetUrl =
    `${backendUrl}/api/admin/${encodedPath}${request.nextUrl.search}`;

  try {
    const headers = new Headers({
      Accept: request.headers.get('accept') || 'application/json',
      Authorization: `Bearer ${token}`,
    });

    const contentType = request.headers.get('content-type');

    if (contentType) {
      headers.set('Content-Type', contentType);
    }

    const hasBody = MUTATING_METHODS.has(request.method);

    const backendResponse = await fetch(targetUrl, {
      method: request.method,
      headers,
      body: hasBody ? await request.arrayBuffer() : undefined,
      cache: 'no-store',
      redirect: 'manual',
    });

    const responseHeaders = new Headers();

    for (const headerName of [
      'content-type',
      'content-disposition',
      'cache-control',
    ]) {
      const value = backendResponse.headers.get(headerName);

      if (value) {
        responseHeaders.set(headerName, value);
      }
    }

    const response = new NextResponse(backendResponse.body, {
      status: backendResponse.status,
      headers: responseHeaders,
    });

    // Something was saved: the shop forgets what it kept, so the change shows at once.
    if (hasBody && backendResponse.ok) {
      revalidateTag(BACKEND_TAG, { expire: 0 });
    }

    if (backendResponse.status === 401) {
      clearSessionCookie(response);
    }

    return response;
  } catch {
    return NextResponse.json(
      { message: 'Unable to connect to the admin API.' },
      { status: 503 },
    );
  }
}

export async function GET(
  request: NextRequest,
  context: RouteContext,
) {
  return proxyAdminRequest(request, context);
}

export async function POST(
  request: NextRequest,
  context: RouteContext,
) {
  return proxyAdminRequest(request, context);
}

export async function PUT(
  request: NextRequest,
  context: RouteContext,
) {
  return proxyAdminRequest(request, context);
}

export async function PATCH(
  request: NextRequest,
  context: RouteContext,
) {
  return proxyAdminRequest(request, context);
}

export async function DELETE(
  request: NextRequest,
  context: RouteContext,
) {
  return proxyAdminRequest(request, context);
}
