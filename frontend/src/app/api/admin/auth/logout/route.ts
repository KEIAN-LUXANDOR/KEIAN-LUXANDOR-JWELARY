
import { NextRequest, NextResponse } from 'next/server';

const COOKIE_NAME = 'kl-admin-session';

export async function POST(request: NextRequest) {
  if (request.headers.get('origin') !== request.nextUrl.origin) {
    return NextResponse.json(
      { message: 'Cross-origin request rejected.' },
      { status: 403 },
    );
  }

  const response = NextResponse.json({
    message: 'Admin signed out successfully.',
  });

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
