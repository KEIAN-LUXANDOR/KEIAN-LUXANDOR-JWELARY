// ─────────────────────────────────────────────────────────────
// Central brand / site configuration.
// ─────────────────────────────────────────────────────────────
import type { IconName } from '@/lib/types/common';

/** Live chat: false until a real chat service is connected in ChatWidget.tsx (its replies are only a demo). Hides every chat button. */
export const CHAT_ENABLED: boolean = false;

export const SITE = {
  name: 'Keian Luxandor',
  fullName: 'Keian Luxandor',
  logoTop: 'Keian',
  logoBottom: 'Luxandor',
  description: 'Lab-grown diamond jewelry in 9K, 14K and 18K gold, made to order: rings, earrings, bracelets and pendants.',
  /** US phone number, e.g. '+1 (212) 555-0123'. Empty = no phone is shown on the website (email and booked calls only). India office: +91 98985 52297. */
  phone: '' as string,
  email: 'info@keianluxandor.com',
  currency: 'USD',
  locale: 'en-US',
  /**
   * DEFAULT rates only: how many units of another currency make 1 US dollar. The backend sends prices
   * in INR and the shop divides by today's rate, which staff set in Admin → Pricing → "Exchange rate".
   * This number is used only when no rate has been set there (see lib/pricing/exchangeRate.ts).
   */
  exchangeRates: { INR: 96 } as Record<string, number>,
  social: [
    { name: 'Facebook', url: 'https://www.facebook.com/profile.php?id=61583916794218', icon: 'facebook' },
    { name: 'Instagram', url: 'https://www.instagram.com/keianluxandor/', icon: 'instagram' },
    { name: 'Pinterest', url: 'https://in.pinterest.com/keianluxandor/', icon: 'pinterest' },
    { name: 'YouTube', url: 'https://www.youtube.com/channel/UCNpBVbTRNbZL-Xsn-z30hWQ', icon: 'youtube' },
    { name: 'LinkedIn', url: '', icon: 'linkedin' }, // no address known yet: the icon shows as soon as one is filled in
  ] satisfies { name: string; url: string; icon: IconName }[],
} as const;
