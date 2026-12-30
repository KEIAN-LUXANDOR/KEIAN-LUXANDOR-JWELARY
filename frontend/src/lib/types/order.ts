import type { CartItem } from './cart';
import type { AddressInput } from './account';
import type { PaymentMethodId, PaymentResult } from './payment';

export type OrderStatus = 'Awaiting Payment' | 'Processing' | 'Shipped' | 'Delivered' | 'Cancelled' | 'Refunded';

export interface Order {
  id: string;
  createdAt: string; // ISO date
  status: OrderStatus;
  email: string;
  customerId: string | null;
  items: CartItem[];
  shippingAddress: AddressInput;
  paymentMethod: PaymentMethodId;
  payment?: PaymentResult;
  subtotal: number;
  shipping: number;
  total: number;
  /** Carrier tracking number, once shipped (backend only). */
  trackingNumber?: string;
  /** Status history, oldest first (backend only). */
  timeline?: { status: OrderStatus; at: string; note: string }[];
}

export interface NewOrder {
  email: string;
  customerId: string | null;
  items: CartItem[];
  shippingAddress: AddressInput;
  paymentMethod: PaymentMethodId;
}
