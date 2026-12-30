// Ways to answer a customer from Admin → Inbox. Staff always press Send themselves, in their own mail program.
import type { Inquiry } from '@/lib/api/admin/inquiries';

export interface ContactLinks {
  /** New Gmail / mail-app message with address and subject; the designed email is pasted into it. */
  gmail: string;
  mailApp: string;
  call: string | null;
  /** Only for numbers written with a country code (+1 …): WhatsApp needs it. */
  whatsApp: string | null;
}

export function replySubject(i: Pick<Inquiry, 'kind' | 'topic'>): string {
  if (i.kind === 'appointment') return 'Your appointment with Keian Luxandor';
  return `Your message to Keian Luxandor${i.topic && i.topic !== 'Other' ? `: ${i.topic}` : ''}`;
}

export function contactLinks(i: Pick<Inquiry, 'kind' | 'email' | 'phone' | 'topic'>): ContactLinks {
  const to = encodeURIComponent(i.email);
  const subject = encodeURIComponent(replySubject(i));
  const number = i.phone?.replace(/[^\d+]/g, '') ?? '';
  return {
    gmail: `https://mail.google.com/mail/?view=cm&fs=1&to=${to}&su=${subject}`,
    mailApp: `mailto:${to}?subject=${subject}`,
    call: number ? `tel:${number}` : null,
    whatsApp: number.startsWith('+') ? `https://wa.me/${number.replace(/\D/g, '')}` : null,
  };
}
