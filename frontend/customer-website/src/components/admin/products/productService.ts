// Products. Backend: GET/POST /api/admin/products, GET/PUT/DELETE /api/admin/products/{id}
import { createResource } from '@/components/admin/services/createResource';
import type { Product } from '@/components/admin/types/models';

export const productService = createResource<Product>('products', '/admin/products', 'prd');
