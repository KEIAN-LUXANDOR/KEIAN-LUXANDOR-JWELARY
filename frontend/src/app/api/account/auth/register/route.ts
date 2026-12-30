// POST /api/account/auth/register { firstName, lastName, email, password } → { customer } and the httpOnly session cookie.
import type { NextRequest } from 'next/server';
import { authenticate } from '@/lib/server/customerSession';

export async function POST(request: NextRequest) {
  return authenticate(request, '/api/customers/auth/register', 'We couldn’t create your account. Please try again.');
}
