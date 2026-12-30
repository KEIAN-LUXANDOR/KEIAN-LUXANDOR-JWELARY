// Customers. Backend (V009): GET /api/admin/customers, GET /api/admin/customers/{id},
// PUT /api/admin/customers/{id} { status?: 'active' | 'blocked', notes?, marketingOptIn? }.
// Customers create their own accounts on the website, so there is no "add" or "delete" here.
import { api } from './client';
import type { Resource } from './createResource';
import type { Customer } from '@/lib/types/admin';

const BASE = '/admin/customers';

export const customerService: Resource<Customer> = {
  list: () => api.get<Customer[]>(BASE),
  get: (id) => api.get<Customer>(`${BASE}/${encodeURIComponent(id)}`),
  create: () => Promise.reject(new Error('Customers create their own accounts on the website.')),
  update: (id, patch) =>
    api.put<Customer>(`${BASE}/${encodeURIComponent(id)}`, { status: patch.status, notes: patch.notes, marketingOptIn: patch.marketingOptIn }),
  remove: () => Promise.reject(new Error('Customer accounts can’t be deleted here. Block the account instead.')),
};
