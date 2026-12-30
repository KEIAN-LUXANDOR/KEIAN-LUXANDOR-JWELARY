// ─────────────────────────────────────────────────────────────
// Login / registration.
//
// With NEXT_PUBLIC_CUSTOMER_API=true, calls the website's own routes (src/app/api/account/auth/),
// which talk to the backend's customer sign-in (/api/customers/auth/…) and keep the token in the
// httpOnly cookie "kl-customer-session":
//   POST /api/account/auth/login     { email, password } → { customer }
//   POST /api/account/auth/register  { firstName, lastName, email, password(min 8) } → { customer }
//   POST /api/account/auth/logout
//   GET  /api/account/auth/session   → { customer | null }
//   POST /api/account/auth/forgot-password { email } → { message }   (the link is valid 30 minutes)
//   POST /api/account/auth/reset-password  { token, password }
//   POST /api/account/auth/change-password { currentPassword, newPassword } → { customer }
//
// Without a backend this is a DEMO ONLY mock: it keeps a list of
// registered customers in localStorage and does NOT check passwords.
// Never ship the mock to production.
// ─────────────────────────────────────────────────────────────
import { apiGet, apiPost, isApiEnabled } from './client';
import { loadJSON, saveJSON } from '@/lib/storage';
import { createId } from '@/lib/text';
import type { Customer, LoginInput, RegisterInput } from '@/lib/types/auth';

const MOCK_CUSTOMERS_KEY = 'kl.mock.customers';

class AuthError extends Error {}

export async function login(input: LoginInput): Promise<Customer> {
  if (isApiEnabled) return (await apiPost<{ customer: Customer }>('/account/auth/login', input)).customer;

  const customers = loadJSON<Customer[]>(MOCK_CUSTOMERS_KEY, []);
  const found = customers.find((c) => c.email.toLowerCase() === input.email.trim().toLowerCase());
  if (!found) throw new AuthError('No account found for this email. Please create an account.');
  return found;
}

export async function register(input: RegisterInput): Promise<Customer> {
  if (isApiEnabled) return (await apiPost<{ customer: Customer }>('/account/auth/register', input)).customer;

  const customers = loadJSON<Customer[]>(MOCK_CUSTOMERS_KEY, []);
  const email = input.email.trim().toLowerCase();
  if (customers.some((c) => c.email.toLowerCase() === email)) {
    throw new AuthError('An account with this email already exists. Please sign in.');
  }
  const customer: Customer = { id: createId('CUS'), firstName: input.firstName.trim(), lastName: input.lastName.trim(), email };
  saveJSON(MOCK_CUSTOMERS_KEY, [...customers, customer]);
  return customer;
}

export async function logout(): Promise<void> {
  if (isApiEnabled) await apiPost<unknown>('/account/auth/logout', {});
}

const NEEDS_BACKEND = 'Password reset needs the backend (NEXT_PUBLIC_CUSTOMER_API=true).';

/** Sends a reset link if the email has an account. Always resolves with the same message. */
export async function forgotPassword(email: string): Promise<string> {
  if (!isApiEnabled) return 'If an account exists for this email, we’ve sent a link to reset the password.';
  return (await apiPost<{ message?: string }>('/account/auth/forgot-password', { email: email.trim() })).message ?? '';
}

/** Sets a new password with the token from the emailed link. */
export async function resetPassword(token: string, password: string): Promise<void> {
  if (!isApiEnabled) throw new Error(NEEDS_BACKEND);
  await apiPost<unknown>('/account/auth/reset-password', { token, password });
}

/** Signed-in customer changes their password; other devices are signed out. */
export async function changePassword(currentPassword: string, newPassword: string): Promise<Customer> {
  if (!isApiEnabled) throw new Error(NEEDS_BACKEND);
  return (await apiPost<{ customer: Customer }>('/account/auth/change-password', { currentPassword, newPassword })).customer;
}

/** The signed-in customer according to the server (backend mode), or null. */
export async function currentCustomer(): Promise<Customer | null> {
  return (await apiGet<{ customer: Customer | null }>('/account/auth/session')).customer;
}

/** Keeps the mock customer list in step with profile edits. */
export function saveMockCustomer(customer: Customer): void {
  if (isApiEnabled) return;
  const customers = loadJSON<Customer[]>(MOCK_CUSTOMERS_KEY, []);
  saveJSON(
    MOCK_CUSTOMERS_KEY,
    customers.map((c) => (c.id === customer.id ? customer : c)),
  );
}
