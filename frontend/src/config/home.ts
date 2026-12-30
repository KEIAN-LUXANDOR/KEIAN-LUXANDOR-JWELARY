// ─────────────────────────────────────────────────────────────
// Home page content. Every `image` field is optional — leave it empty to
// show the styled placeholder, or use an image from the public folder
// like '/banners/hero-banner.webp'.
// ─────────────────────────────────────────────────────────────
import type { Tone } from '@/lib/types/common';
import { collectionHref } from './categories';
import { RETURN_DAYS, TIMES } from './company';

interface Cta {
  label: string;
  to: string;
}

export const HERO: {
  /**
   * 'wide' = wide photo fills the hero (behind the menu too), dark fades in on the left behind the text;
   * 'full' = photo fills the hero, text centred at the bottom.
   * On phones both use `mobileImage` (a tall photo).
   */
  layout: 'wide' | 'full';
  mobileImage?: string;
  eyebrow: string;
  title: string;
  text?: string; // one short sentence, or leave out
  cta: Cta;
  image: string;
  tone: Tone;
} = {
  layout: 'full',
  eyebrow: 'Lab-Grown Diamond Jewelry',
  title: 'Diamonds for Every Day',
  cta: { label: 'Shop All Jewelry', to: '/shop' },
  // Built-in banner, used until Admin → Banners has an active "Home — main banner" saved in the backend.
  // TEST ONLY — not a Keian photo. Replace before launch (see LAUNCH-CHECKLIST.md).
  // For layout 'wide' (text on the left): '/banners/TEMP-test-hero-bracelets-wide.webp'.
  image: '/banners/TEMP-test-hero-bracelets-center.webp',   // 2200 × 1100, wrist in the middle, background extended to both sides
  mobileImage: '/banners/TEMP-test-hero-bracelets.webp',  // tall original, for phones
  tone: 'gold',
};

export const CATEGORY_INTRO = { title: 'Shop by Category' };

export const CATEGORIES: { label: string; to: string; tone: Tone; image?: string }[] = [
  { label: 'Rings', to: '/rings', tone: 'gold', image: '/images/ring-solitaire.webp' },        // 18K solitaire (text removed from the Instagram post)
  { label: 'Earrings', to: '/earrings', tone: 'gold', image: '/images/earring-petal.webp' },    // Petal Drop Earrings
  { label: 'Necklaces', to: '/necklaces', tone: 'cream', image: '/images/necklace-main.webp' },
  { label: 'Bracelets', to: '/bracelets', tone: 'silver', image: '/images/bracelet-marquise.webp' }, // Marquise Flow Bracelet
  { label: 'Pendants', to: '/pendants', tone: 'gold', image: '/images/pendant-sol.webp' },      // Sol Medallion
];

// "Diamond Bead Strands" spotlight (below "Pieces We Love").
// Swap `image` for a studio photo when one is ready (the crop is set in home.css → .beads__media img).
export const BEAD_STRANDS = {
  title: 'Diamond Bead Strands',
  text: 'Black and white diamond beads on a strand. Wear one, or a few together.',
  shapes: ['Rondelle', 'Round', 'Faceted'],
  cta: { label: 'Shop Bead Strands', to: collectionHref('bead-strands') },
  links: [
    { label: 'Black Diamond', to: collectionHref('black-diamond-strands') },
    { label: 'White Diamond', to: collectionHref('white-diamond-strands') },
  ],
  image: '/images/mala-black.webp',
};

// "Where to Start": two photo tiles with the text underneath.
export const HER_STORY = {
  title: 'Where to Start',
  tiles: [
    {
      id: 'proposal',
      title: 'Engagement Rings',
      text: 'Choose your gold and your ring size. We make the ring for you.',
      cta: { label: 'Shop Engagement Rings', to: collectionHref('engagement-rings') },
      image: '/images/story-promise-ring.webp',   // solitaire in the KEIAN box
      position: 'center 70%',
    },
    {
      id: 'gift',
      title: 'Gifts for Her',
      text: 'Bracelets, earrings and pendants in 9K, 14K and 18K gold.',
      cta: { label: 'Shop Gifts for Her', to: collectionHref('gifts-for-her') },
      image: '/images/story-marquise-bracelet.webp',   // Marquise Flow Bracelet
      position: 'center 45%',
    },
  ],
};

// "Why Keian": what people ask before they order. Use only facts that are true and also stand in the policies (infoPages.ts).
// After changing a text here, change it in src/config/i18n/ too, or it shows in English in the other languages.
export const WHY = {
  title: 'Why Keian',
  text: 'What people ask us before they order.',
  cta: { label: 'More Questions', to: '/faq' },
  questions: [
    {
      ask: 'Are the diamonds real?',
      answer: 'Yes. They are lab-grown: real diamonds, the same to look at and to wear as mined ones. The only difference is where they come from.',
    },
    {
      ask: 'Where is my piece made?',
      answer: `In our own studio in Surat, India, a city known for diamond cutting. We start after you order, and it is ready in ${TIMES.making}.`,
    },
    {
      ask: 'How do you keep the price fair?',
      answer: 'We make each piece in our own studio after you order it, and we sell it online. There is no store to pay for.',
    },
    {
      ask: 'What if it does not fit?',
      answer: `Write to us within ${RETURN_DAYS} days of delivery and we will exchange it for the right size.`,
    },
    {
      ask: 'Which gold should I choose?',
      answer: '18K has the richest color. 14K is a good balance for every day. 9K is the hardest and costs the least.',
    },
    {
      ask: 'Can you make my own idea?',
      answer: 'Yes. Tell us what you have in mind, and we will talk about the design, the stones, the time and the price.',
    },
  ],
};

// "Questions? Talk to Us" (above the promises).
export const SPECIALIST = {
  title: 'Questions? Talk to Us',
  text: 'Not sure about your ring size, or which gift to choose? Book a call or send us a message.',
  book: 'Book an Appointment',
  chat: 'Chat With an Expert',
  message: 'Send Us a Message',
};

// "Made to Order" section: ring video and three steps.
// After changing a text here, change it in src/config/i18n/ too, or it shows in English in the other languages.
export const CRAFT: {
  title: string;
  steps: { title: string; text: string }[];
  cta: Cta;
  video?: string;
  poster?: string;
  image: string;
} = {
  title: 'Made to Order',
  steps: [
    { title: 'You choose', text: 'The ring, the gold and your size.' },
    { title: 'We make it', text: `In our studio in Surat, India, in ${TIMES.making}. We check each stone and setting.` },
    { title: 'We send it', text: `Insured to your door. Delivery takes ${TIMES.delivery}.` },
  ],
  cta: { label: 'Read Our Story', to: '/about' },
  // Ring video in the arch (plays silently on repeat). Remove `video` to show `image` instead.
  video: '/videos/craft-ring.mp4',
  poster: '/videos/craft-ring.webp',
  image: '/images/bracelet.webp',
};

// The four promises above the footer.
// Please keep these in line with Keian's real shipping, returns and warranty policies.
export const BENEFITS: { title: string; text: string }[] = [
  { title: 'Free US Shipping', text: '{shipping}' } /* {shipping} = the rule from Admin → Settings */,
  { title: '15-Day Returns', text: 'Not right? Send it back within 15 days.' },
  { title: 'Lifetime Warranty', text: 'For as long as you own your piece.' },
  { title: 'Lab-Grown Diamonds', text: 'Set in 9K, 14K and 18K gold.' },
];
