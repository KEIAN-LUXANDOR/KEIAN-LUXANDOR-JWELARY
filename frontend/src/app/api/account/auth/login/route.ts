// POST /api/account/auth/login { email, password } → { customer } and the httpOnly session cookie.
import type { NextRequest } from 'next/server';
import { authenticate } from '@/lib/server/customerSession';

export async function POST(request: NextRequest) {
  return authenticate(request, '/api/customers/auth/login', 'Email or password is incorrect.');
}
