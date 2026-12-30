// POST /api/account/auth/reset-password { token, password } → { ok } or { message } (expired / used link).
import type { NextRequest } from 'next/server';
import { forwardForm } from '@/lib/server/customerSession';

export async function POST(request: NextRequest) {
  return forwardForm(request, '/api/customers/auth/reset-password', 'We couldn’t change your password. Please try again.');
}
