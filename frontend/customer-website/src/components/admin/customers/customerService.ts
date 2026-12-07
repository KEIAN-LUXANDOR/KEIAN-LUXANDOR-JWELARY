// Customers. Backend: GET /api/admin/customers, GET/PUT /api/admin/customers/{id}
import { createResource } from '@/components/admin/services/createResource';
import type { Customer } from '@/components/admin/types/models';

export const customerService = createResource<Customer>('customers', '/admin/customers', 'cus');
