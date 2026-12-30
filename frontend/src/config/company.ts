// ─────────────────────────────────────────────────────────────
// Company facts and promises used in the policy pages, the bag, checkout and product pages.
// Change them HERE and every page follows. Taken from the old keianluxandor.com pages (23 Dec 2026).
// Shipping prices are not here: Admin → Settings → Shipping.
// ─────────────────────────────────────────────────────────────
export const COMPANY = {
  legalName: 'KEIAN Luxandor Private Limited',
  cin: 'U20239MH2025PTC451816', // company registration number (India)
  address: ['8th Floor, 802, Armieda', 'Varachha Main Road, Mini Bazar Crossroads', 'Varachha, Surat 395006', 'Gujarat, India'],
  /** For US customers: the studio's day is the US night, so calls are booked instead of listing hours. */
  hours: 'We reply within one business day. Calls by appointment, in your US time zone.',
} as const;

/** Same as the second number of TIMES.making: used for the "ships by" date on product pages. */
export const MAKING_DAYS_MAX = 14;

/** Business days. US rule: an order must SHIP within the time shown here (or the customer may cancel). */
export const TIMES = {
  making: '10 to 14 business days',
  delivery: '10 to 15 business days',
} as const;

export const MADE_TO_ORDER = `Made to order for you in ${TIMES.making}, then delivered in ${TIMES.delivery}.`;
export const MADE_TO_ORDER_SHORT = `Made to order: ships in ${TIMES.making}.`;

export const RETURN_DAYS = 15;

/** Shown at the top of the policy pages. Change it when a policy text changes. */
export const POLICIES_UPDATED = 'December 23, 2026';
