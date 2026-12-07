import { SITE } from '@/lib/site';
import type { CtaLink, FooterColumn } from '@/lib/types/common';
export const FOOTER_COLUMNS: FooterColumn[] = [
  {
    title: 'Shop',
    links: [
      { label: 'Shop All Jewelry', to: '/shop' },
      { label: 'All Categories', to: '/categories' },
      { label: 'Engagement Rings', to: '/collections/engagement-rings' },
      { label: 'Wedding Rings', to: '/collections/wedding-rings' },
      { label: "Women's Jewelry", to: '/collections/womens-jewelry' },
      { label: 'Gifts', to: '/collections/gifts' },
    ],
  },
  {
    title: 'About Keian',
    links: [
      { label: 'About Us', to: '/about' },
      { label: 'Our Promise', to: '/our-values' },
      { label: 'Ring Guides', to: '/guides/engagement-ring-guide' },
      { label: 'Contact Us', to: '/contact' },
    ],
  },
  {
    title: 'Help',
    links: [
      { label: 'FAQ', to: '/faq' },
      { label: 'Return Policy', to: '/return-policy' },
      { label: 'Warranty & Care', to: '/our-values#warranty' },
      { label: 'Shop with Confidence', to: '/shop-with-confidence' },
      { label: 'Accessibility', to: '/accessibility' },
    ],
  },
  {
    title: 'Contact Us',
    links: [
      { label: SITE.phone, href: `tel:${SITE.phone.replace(/[^\d+]/g, '')}`, icon: 'phone' },
      { label: SITE.email, href: `mailto:${SITE.email}`, icon: 'mail' },
      { label: 'Live Chat', action: 'chat', icon: 'chat' },
      { label: 'Book Appointment', action: 'appointment', icon: 'calendar' },
      { label: 'Find a Store', to: '/store-locator', icon: 'pin' },
    ],
  },
  {
    title: 'My Account',
    links: [
      { label: 'Sign In / Register', to: '/login' },
      { label: 'My Account', to: '/account' },
      { label: 'My Orders', to: '/account/orders' },
      { label: 'Wishlist', to: '/wishlist' },
      { label: 'Shopping Bag', to: '/cart' },
    ],
  },
];

export const FOOTER_LEGAL: CtaLink[] = [
  { label: 'Sitemap', to: '/sitemap' },
  { label: 'Privacy Policy', to: '/privacy-policy' },
  { label: 'Terms & Conditions', to: '/terms' },
  { label: 'Return Policy', to: '/return-policy' },
];