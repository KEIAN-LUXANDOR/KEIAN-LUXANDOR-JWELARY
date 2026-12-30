
import { NextRequest, NextResponse } from 'next/server';

const COOKIE_NAME = 'kl-admin-session';

interface BackendSessionResponse {
  email: string;
  role: string;
}

export async function GET(request: NextRequest) {
  const token = request.cookies.get(COOKIE_NAME)?.value;

  if (!token) {
    return NextResponse.json({ user: null });
  }

  const backendUrl = (
    process.env.BACKEND_URL || 'http://localhost:8080'
  ).replace(/\/+$/, '');

  try {
    const backendResponse = await fetch(
      `${backendUrl}/api/auth/me`,
      {
        method: 'GET',
        headers: {
          Accept: 'application/json',
          Authorization: `Bearer ${token}`,
        },
        cache: 'no-store',
      },
    );

    if (backendResponse.status === 401 || backendResponse.status === 403) {
      const response = NextResponse.json({ user: null });

      response.cookies.set({
        name: COOKIE_NAME,
        value: '',
        httpOnly: true,
        secure: process.env.NODE_ENV === 'production',
        sameSite: 'lax',
        path: '/',
        maxAge: 0,
      });

      return response;
    }

    if (!backendResponse.ok) {
      return NextResponse.json(
        { message: 'Unable to verify the admin session.' },
        { status: 503 },
      );
    }

    const result =
      (await backendResponse.json()) as BackendSessionResponse;

    if (
      typeof result.email !== 'string' ||
      typeof result.role !== 'string' ||
      result.role !== 'ADMIN'
    ) {
      return NextResponse.json(
        { message: 'The authentication server returned an invalid session.' },
        { status: 502 },
      );
    }

    return NextResponse.json({
      user: {
        email: result.email,
        role: result.role,
      },
    });
  } catch {
    return NextResponse.json(
      { message: 'Unable to connect to the authentication server.' },
      { status: 503 },
    );
  }
}
