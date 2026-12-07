// Payments. Backend: GET /api/admin/payments, POST /api/admin/payments/{id}/refund
import { api, useBackend } from '@/components/admin/services/apiClient';
import { createResource } from '@/components/admin/services/createResource';
import { orderService, changeOrderStatus } from '@/components/admin/orders/orderService';
import type { Payment } from '@/components/admin/types/models';

export const paymentService = createResource<Payment>('payments', '/admin/payments', 'pay');

/** Refunds a captured payment and marks its order as refunded. */
export async function refundPayment(payment: Payment): Promise<Payment> {
  if (useBackend) return api.post<Payment>(`/admin/payments/${encodeURIComponent(payment.id)}/refund`, {});
  const refunded = await paymentService.update(payment.id, { status: 'Refunded' });
  const order = await orderService.get(payment.orderId);
  if (order && order.status !== 'Refunded') await changeOrderStatus(order, 'Refunded', 'Refunded from Payments');
  return refunded;
}
