// POST /api/account/auth/forgot-password { email } → { message }. Same answer whether or not the email has an account.
import type { NextRequest } from 'next/server';
import { forwardForm } from '@/lib/server/customerSession';

export async function POST(request: NextRequest) {
  return forwardForm(request, '/api/customers/auth/forgot-password', 'We couldn’t send the link. Please try again.');
}
