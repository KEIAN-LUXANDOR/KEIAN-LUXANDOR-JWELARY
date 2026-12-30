
import { NextRequest, NextResponse } from 'next/server';
import { backendMessage } from '@/lib/server/customerSession';

const COOKIE_NAME = 'kl-admin-session';

interface BackendLoginResponse {
  accessToken: string;
  tokenType: string;
  expiresIn: number;
}

export async function POST(request: NextRequest) {
  if (request.headers.get('origin') !== request.nextUrl.origin) {
    return NextResponse.json(
      { message: 'Cross-origin request rejected.' },
      { status: 403 },
    );
  }

  try {
    const body: unknown = await request.json();

    if (
      typeof body !== 'object' ||
      body === null ||
      !('email' in body) ||
      !('password' in body) ||
      typeof body.email !== 'string' ||
      typeof body.password !== 'string' ||
      !body.email.trim() ||
      !body.password
    ) {
      return NextResponse.json(
        { message: 'Enter your email and password.' },
        { status: 400 },
      );
    }

    const backendUrl = (
      process.env.BACKEND_URL || 'http://localhost:8080'
    ).replace(/\/+$/, '');

    const backendResponse = await fetch(
      `${backendUrl}/api/auth/login`,
      {
        method: 'POST',
        headers: {
          Accept: 'application/json',
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          email: body.email.trim(),
          password: body.password,
        }),
        cache: 'no-store',
      },
    );

    if (!backendResponse.ok) {
      if (backendResponse.status === 401) {
        return NextResponse.json(
          { message: 'Email or password is incorrect.' },
          { status: 401 },
        );
      }

      // Too many wrong passwords: the backend says how long to wait.
      if (backendResponse.status === 429) {
        return NextResponse.json(
          { message: await backendMessage(backendResponse, 'Too many wrong passwords. Please try again later.') },
          { status: 429 },
        );
      }

      return NextResponse.json(
        { message: 'Unable to sign in right now. Please try again.' },
        {
          status:
            backendResponse.status >= 500
              ? 503
              : backendResponse.status,
        },
      );
    }

    const result =
      (await backendResponse.json()) as BackendLoginResponse;

    if (
      typeof result.accessToken !== 'string' ||
      !result.accessToken ||
      result.tokenType !== 'Bearer' ||
      !Number.isFinite(result.expiresIn) ||
      result.expiresIn <= 0
    ) {
      return NextResponse.json(
        { message: 'The authentication server returned an invalid response.' },
        { status: 502 },
      );
    }

    const response = NextResponse.json({
      email: body.email.trim().toLowerCase(),
      role: 'ADMIN',
    });

    response.cookies.set({
      name: COOKIE_NAME,
      value: result.accessToken,
      httpOnly: true,
      secure: process.env.NODE_ENV === 'production',
      sameSite: 'lax',
      path: '/',
      maxAge: result.expiresIn,
    });

    return response;
  } catch {
    return NextResponse.json(
      { message: 'Unable to connect to the authentication server.' },
      { status: 503 },
    );
  }
}
