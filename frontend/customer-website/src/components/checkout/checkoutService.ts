// Places an order: create it, then start payment.
// Keeps the order + payment steps in one place so the form stays simple.
import { createOrder, recordPayment } from '@/components/orders/orderService';
import { processPayment } from '@/components/payments/paymentService';
import type { CartItem } from '@/components/cart/cartTypes';
import type { Order } from '@/components/orders/orderTypes';
import type { CheckoutValues } from './checkoutTypes';

export async function placeOrder(values: CheckoutValues, items: CartItem[], customerId: string | null): Promise<Order> {
  const order = await createOrder({
    email: values.email.trim(),
    customerId,
    items,
    shippingAddress: values.address,
    paymentMethod: values.paymentMethod,
  });
  const payment = await processPayment(order.id, values.paymentMethod, order.total);
  return (await recordPayment(order.id, payment)) ?? order;
}
