// Places an order: create it, then start payment.
// Keeps the order + payment steps in one place so the form stays simple.
import { isApiEnabled } from './client';
import { createOrder, recordPayment } from './orders';
import { processPayment } from './payments';
import type { CartItem } from '@/lib/types/cart';
import type { Order } from '@/lib/types/order';
import type { CheckoutValues } from '@/lib/types/checkout';

export async function placeOrder(values: CheckoutValues, items: CartItem[], customerId: string | null): Promise<Order> {
  const order = await createOrder({
    email: values.email.trim(),
    customerId,
    items,
    shippingAddress: values.address,
    paymentMethod: values.paymentMethod,
  });
  // Backend mode: payment isn't connected yet, so the order stays "Awaiting Payment".
  if (isApiEnabled) return order;
  const payment = await processPayment(order.id, values.paymentMethod, order.total);
  return (await recordPayment(order.id, payment)) ?? order;
}
