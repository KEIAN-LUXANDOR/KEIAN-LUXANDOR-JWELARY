// ─────────────────────────────────────────────────────────────
// Orders. Backend (NEXT_PUBLIC_CUSTOMER_API=true), through src/app/api/account/[...path]:
//   POST /api/account/orders          → backend POST /api/orders (guests too). The browser only says what is
//                                       bought (product, metal, size, qty); the backend sets the prices and stock.
//   GET  /api/account/me/orders       → backend GET /api/customers/me/orders
//   GET  /api/account/me/orders/{no}  → backend GET /api/customers/me/orders/{KL-10001}
// A guest can't look orders up, so the order just placed is kept in this tab (sessionStorage) for the
// confirmation page. Payment isn't connected yet: new orders are "Awaiting Payment".
// Without a backend, orders are kept in this browser's localStorage (demo only).
// ─────────────────────────────────────────────────────────────
import { DEFAULT_SHIPPING, shippingFor } from '@/lib/shop/shipping';
import { apiGet, apiPost, isApiEnabled } from './client';
import { loadJSON, saveJSON } from '@/lib/storage';
import { createId } from '@/lib/text';
import { cartSubtotal } from '@/lib/shop/cart';
import type { PaymentMethodId, PaymentResult } from '@/lib/types/payment';
import type { AddressInput } from '@/lib/types/account';
import type { NewOrder, Order, OrderStatus } from '@/lib/types/order';

const ORDERS_KEY = 'kl.orders';
const LAST_ORDER_KEY = 'kl.last-order';

/** An order as the backend sends it (OrderResponse). */
interface ApiOrder {
  id: string;
  createdAt: string;
  status: OrderStatus;
  paymentMethod: PaymentMethodId;
  email: string;
  customerId: string | null;
  items: { productId: string | null; sku: string | null; name: string; metal: string | null; size: string | null; image: string | null; qty: number; unitPrice: number }[];
  shippingAddress: AddressInput;
  subtotal: number;
  shipping: number;
  total: number;
  trackingNumber?: string;
  timeline?: { status: OrderStatus; at: string; note: string }[];
}

const fromApi = (o: ApiOrder): Order => ({
  id: o.id,
  createdAt: o.createdAt,
  status: o.status,
  email: o.email,
  customerId: o.customerId,
  paymentMethod: o.paymentMethod,
  shippingAddress: o.shippingAddress,
  subtotal: Number(o.subtotal),
  shipping: Number(o.shipping),
  total: Number(o.total),
  trackingNumber: o.trackingNumber || undefined,
  timeline: o.timeline ?? [],
  items: o.items.map((i) => ({
    qty: i.qty,
    size: i.size,
    product: {
      id: i.productId ?? '',
      sku: i.sku ?? undefined,
      name: i.name,
      type: '',
      metal: i.metal ?? '',
      price: Number(i.unitPrice),
      badge: null,
      rating: 0,
      reviews: 0,
      tone: 'cream',
      image: i.image ?? undefined,
      images: i.image ? [i.image] : undefined,
      collection: '',
    },
  })),
});

const toApi = (input: NewOrder) => ({
  email: input.email,
  paymentMethod: input.paymentMethod,
  shippingAddress: input.shippingAddress,
  items: input.items.map((i) => ({ productId: Number(i.product.id), metal: i.product.metal, size: i.size, qty: i.qty })),
});

const lastOrder = (): Order | null => {
  try {
    const raw = typeof window === 'undefined' ? null : window.sessionStorage.getItem(LAST_ORDER_KEY);
    return raw ? (JSON.parse(raw) as Order) : null;
  } catch {
    return null;
  }
};

const loadOrders = () => loadJSON<Order[]>(ORDERS_KEY, []);

export async function createOrder(input: NewOrder): Promise<Order> {
  if (isApiEnabled) {
    const order = fromApi(await apiPost<ApiOrder>('/account/orders', toApi(input)));
    try {
      window.sessionStorage.setItem(LAST_ORDER_KEY, JSON.stringify(order));
    } catch {
      /* storage blocked: the confirmation page then needs sign-in to show the order */
    }
    return order;
  }
  const subtotal = cartSubtotal(input.items);
  const shipping = shippingFor(DEFAULT_SHIPPING, input.shippingAddress.country, subtotal);
  const order: Order = {
    ...input,
    id: createId('KL'),
    createdAt: new Date().toISOString(),
    status: 'Awaiting Payment',
    subtotal,
    shipping,
    total: subtotal + shipping,
  };
  saveJSON(ORDERS_KEY, [order, ...loadOrders()]);
  return order;
}

export async function recordPayment(orderId: string, payment: PaymentResult): Promise<Order | null> {
  if (isApiEnabled) return null; // payment provider not connected yet
  let updated: Order | null = null;
  saveJSON(
    ORDERS_KEY,
    loadOrders().map((o) => {
      if (o.id !== orderId) return o;
      updated = { ...o, payment, status: payment.status === 'authorized' ? 'Processing' : 'Awaiting Payment' };
      return updated;
    }),
  );
  return updated;
}

export async function getOrder(id: string): Promise<Order | null> {
  if (isApiEnabled) {
    const kept = lastOrder();
    if (kept?.id === id) return kept;
    try {
      return fromApi(await apiGet<ApiOrder>(`/account/me/orders/${encodeURIComponent(id)}`));
    } catch {
      return null; // not signed in, or not this customer's order
    }
  }
  return loadOrders().find((o) => o.id === id) ?? null;
}

export async function getCustomerOrders(customerId: string, email: string): Promise<Order[]> {
  if (isApiEnabled) return (await apiGet<ApiOrder[]>('/account/me/orders')).map(fromApi);
  return loadOrders().filter((o) => o.customerId === customerId || o.email.toLowerCase() === email.toLowerCase());
}
