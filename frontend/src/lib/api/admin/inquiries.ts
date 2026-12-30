// Admin → Inbox and Newsletter. Backend (V016): GET /api/admin/inquiries (+ /new-count), PUT/DELETE /{id}; GET /api/admin/newsletter, DELETE /{id}.
import { api } from './client';

export type InquiryStatus = 'new' | 'replied' | 'closed';

export interface Inquiry {
  id: number;
  kind: 'message' | 'appointment';
  name: string;
  email: string;
  phone: string | null;
  topic: string | null;
  message: string | null;
  meetingType: string | null;
  preferredDate: string | null; // 2026-12-26
  preferredTime: string | null;
  timeZone: string | null;
  status: InquiryStatus;
  notes: string | null;
  createdAt: string;
}

export interface Subscriber {
  id: number;
  email: string;
  createdAt: string;
}

export const listInquiries = () => api.get<Inquiry[]>('/admin/inquiries');
export const countNewInquiries = async () => (await api.get<{ count: number }>('/admin/inquiries/new-count')).count;
export const updateInquiry = (id: number, patch: { status?: InquiryStatus; notes?: string }) => api.put<Inquiry>(`/admin/inquiries/${id}`, patch);
export const deleteInquiry = (id: number) => api.delete<void>(`/admin/inquiries/${id}`);
export const listSubscribers = () => api.get<Subscriber[]>('/admin/newsletter');
export const deleteSubscriber = (id: number) => api.delete<void>(`/admin/newsletter/${id}`);
