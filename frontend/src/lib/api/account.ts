// ─────────────────────────────────────────────────────────────
// Customer profile & address book.
// Backend (NEXT_PUBLIC_CUSTOMER_API=true), through src/app/api/account/[...path]:
//   PUT  /api/account/me            → backend PUT /api/customers/me { firstName, lastName, phone } → Customer
//   GET  /api/account/me/addresses  → backend GET /api/customers/me/addresses → Address[]
//   PUT  /api/account/me/addresses  → backend PUT /api/customers/me/addresses Address[] (whole list) → Address[]
// Without a backend, data is kept in this browser's localStorage.
// ─────────────────────────────────────────────────────────────
import { apiGet, apiPut, isApiEnabled } from './client';
import { loadJSON, saveJSON } from '@/lib/storage';
import type { Customer } from '@/lib/types/auth';
import { saveMockCustomer } from './auth';
import type { Address, ProfileInput } from '@/lib/types/account';

const addressKey = (customerId: string) => `kl.addresses.${customerId}`;

export async function updateProfile(customer: Customer, input: ProfileInput): Promise<Customer> {
  if (isApiEnabled) return apiPut<Customer>('/account/me', input);
  const updated: Customer = { ...customer, firstName: input.firstName.trim(), lastName: input.lastName.trim(), phone: input.phone.trim() || undefined };
  saveMockCustomer(updated);
  return updated;
}

export async function getAddresses(customerId: string): Promise<Address[]> {
  if (isApiEnabled) return apiGet<Address[]>('/account/me/addresses');
  return loadJSON<Address[]>(addressKey(customerId), []);
}

export async function saveAddresses(customerId: string, addresses: Address[]): Promise<Address[]> {
  if (isApiEnabled) return apiPut<Address[]>('/account/me/addresses', addresses);
  saveJSON(addressKey(customerId), addresses);
  return addresses;
}
