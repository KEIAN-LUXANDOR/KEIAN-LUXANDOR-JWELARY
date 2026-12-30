// Orders. Backend (V009): GET /api/admin/orders, GET /api/admin/orders/{id},
// PUT /api/admin/orders/{id} { status?, paymentStatus?, trackingNumber?, notes?, note? }.
// The backend calls a new order "Awaiting Payment"; the admin panel shows it as "Pending".
import { api } from './client';
import type { Resource } from './createResource';
import type { Order, OrderStatus, PaymentMethod, PaymentStatus } from '@/lib/types/admin';

interface ApiOrder {
  id: string; // order number, KL-10001
  dbId: number;
  createdAt: string;
  status: string;
  paymentStatus: PaymentStatus;
  paymentMethod: 'card' | 'paypal' | 'bank-transfer';
  email: string;
  customerId: string | null;
  customerName: string;
  items: { productId: string | null; sku: string | null; name: string; metal: string | null; size: string | null; qty: number; unitPrice: number }[];
  shippingAddress: { firstName: string; lastName: string; line1: string; line2: string; city: string; state: string; zip: string; country: string; phone: string };
  subtotal: number;
  shipping: number;
  total: number;
  trackingNumber: string;
  notes: string;
  timeline: { status: string; at: string; note: string }[];
}

const BASE = '/admin/orders';
const METHOD: Record<ApiOrder['paymentMethod'], PaymentMethod> = { card: 'Card', paypal: 'PayPal', 'bank-transfer': 'Bank Transfer' };
const toAdminStatus = (s: string): OrderStatus => (s === 'Awaiting Payment' ? 'Pending' : (s as OrderStatus));
const toApiStatus = (s: OrderStatus): string => (s === 'Pending' ? 'Awaiting Payment' : s);

const toOrder = (o: ApiOrder): Order => ({
  id: String(o.dbId),
  number: o.id,
  customerId: o.customerId ?? '',
  customerName: o.customerName,
  email: o.email,
  createdAt: o.createdAt,
  status: toAdminStatus(o.status),
  paymentStatus: o.paymentStatus,
  paymentMethod: METHOD[o.paymentMethod] ?? 'Card',
  items: o.items.map((i) => ({ productId: i.productId ?? '', name: i.name, sku: i.sku ?? '', metal: (i.metal ?? '') as Order['items'][number]['metal'], size: i.size, qty: i.qty, price: Number(i.unitPrice) })),
  subtotal: Number(o.subtotal),
  discount: 0,
  shipping: Number(o.shipping),
  tax: 0,
  total: Number(o.total),
  couponCode: null,
  shippingAddress: {
    name: `${o.shippingAddress.firstName} ${o.shippingAddress.lastName}`.trim(),
    line1: o.shippingAddress.line1,
    line2: o.shippingAddress.line2,
    city: o.shippingAddress.city,
    state: o.shippingAddress.state,
    zip: o.shippingAddress.zip,
    country: o.shippingAddress.country,
    phone: o.shippingAddress.phone,
  },
  trackingNumber: o.trackingNumber,
  notes: o.notes,
  timeline: o.timeline.map((e) => ({ status: toAdminStatus(e.status), at: e.at, note: e.note })),
});

const notHere = () => Promise.reject(new Error('Orders are created by customers at checkout.'));

export const orderService: Resource<Order> = {
  list: async () => (await api.get<ApiOrder[]>(BASE)).map(toOrder),
  get: async (id) => toOrder(await api.get<ApiOrder>(`${BASE}/${encodeURIComponent(id)}`)),
  create: notHere,
  /** Sends only what the backend can change; the newest timeline entry's note is saved as the history note. */
  update: async (id, patch) => {
    const note = patch.timeline?.length ? patch.timeline[patch.timeline.length - 1].note : undefined;
    const body = {
      status: patch.status ? toApiStatus(patch.status) : undefined,
      paymentStatus: patch.paymentStatus,
      trackingNumber: patch.trackingNumber,
      notes: patch.notes,
      note,
    };
    return toOrder(await api.put<ApiOrder>(`${BASE}/${encodeURIComponent(id)}`, body));
  },
  remove: () => Promise.reject(new Error('Orders can’t be deleted. Cancel the order instead.')),
};

/** Moves an order to a new status; the backend adds it to the order's history. */
export async function changeOrderStatus(order: Order, status: OrderStatus, note: string, trackingNumber?: string): Promise<Order> {
  const event = { status, at: new Date().toISOString(), note: note.trim() || `Marked as ${status}` };
  return orderService.update(order.id, {
    status,
    trackingNumber: trackingNumber ?? order.trackingNumber,
    paymentStatus: status === 'Refunded' ? 'Refunded' : order.paymentStatus,
    timeline: [...order.timeline, event],
  });
}
