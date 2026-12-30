// ─────────────────────────────────────────────────────────────
// Main navigation / mega-menu data.
// Structure: menu → columns → links, plus an optional feature card.
// ─────────────────────────────────────────────────────────────
import type { NavLinkItem, NavMenu, UtilityLink } from '@/lib/types/common';
import { collectionHref } from './categories';

const c = (slug: string): string => collectionHref(slug);
const l = (label: string, slug: string, extra: Partial<NavLinkItem> = {}): NavLinkItem => ({ label, to: c(slug), ...extra });

/** Gives every link in a column its full page title, e.g. (label) => `${label} Engagement Rings`. */
const titled = (links: NavLinkItem[], title: (label: string) => string): NavLinkItem[] => links.map((link) => ({ ...link, title: title(link.label) }));

const METALS = {
  yellow: 'var(--metal-yellow-gold)',
  rose: 'var(--metal-rose-gold)',
  white: 'var(--metal-white-gold)',
  silver: 'var(--metal-silver)',
};

export const NAV_MENUS: NavMenu[] = [
  {
    id: 'jewelry',
    label: 'Jewelry',
    to: c('fine-jewelry'),
    columns: [
      {
        title: 'Rings',
        links: [
          l('Everyday Rings', 'rings-everyday'),
          l('Promise Rings', 'rings-promise'),
          l('Stackable Rings', 'rings-stackable'),
          l('Cocktail Rings', 'rings-cocktail'),
          l('Shop All Rings', 'rings', { strong: true }),
        ],
      },
      {
        title: 'Earrings',
        links: [
          l('Studs', 'earrings-stud', { title: 'Stud Earrings' }),
          l('Hoops & Huggies', 'earrings-hoop', { title: 'Hoop & Huggie Earrings' }),
          l('Drops', 'earrings-drop', { title: 'Drop Earrings' }),
          l('Shop All Earrings', 'earrings', { strong: true }),
        ],
      },
      {
        title: 'Necklaces',
        links: [
          l('Chain Necklaces', 'necklaces-chain'),
          l('Layering Necklaces', 'necklaces-layering'),
          l('Shop All Necklaces', 'necklaces', { strong: true }),
        ],
      },
      {
        title: 'Pendants',
        links: [
          l('Solitaire Pendants', 'pendants-solitaire'),
          l('Halo Pendants', 'pendants-halo'),
          l('Medallion Pendants', 'pendants-medallion'),
          l('Shop All Pendants', 'pendants', { strong: true }),
        ],
      },
      {
        title: 'Bracelets',
        links: [
          l('Tennis Bracelets', 'bracelets-tennis'),
          l('Bangles', 'bracelets-bangle'),
          l('Chain Bracelets', 'bracelets-chain'),
          l('Shop All Bracelets', 'bracelets', { strong: true }),
        ],
      },
      {
        title: 'Shop by Metal',
        links: [
          l('Yellow Gold', 'yellow-gold', { swatch: METALS.yellow }),
          l('Rose Gold', 'rose-gold', { swatch: METALS.rose }),
          l('White Gold', 'white-gold', { swatch: METALS.white }),
          l('Silver 925', 'sterling-silver', { swatch: METALS.silver }),
        ],
      },
      {
        title: 'Shop by Stone',
        links: [
          l('Diamond Jewelry', 'diamond-jewelry'),
          l('Gemstone Jewelry', 'gemstone-jewelry'),
          l('Birthstone Jewelry', 'birthstone-jewelry'),
        ],
      },
      {
        title: 'New & Bestsellers',
        links: [
          l('New Arrivals', 'new-arrivals'),
          l('Bestsellers', 'bestsellers'),
          l('Gifts Under $500', 'price-under-500'),
        ],
      },
    ],
    explore: l('Explore All Jewelry', 'fine-jewelry'),
    feature: { title: 'New In', cta: 'Shop New Arrivals', to: c('new-arrivals'), tone: 'gold' },
  },
  {
    id: 'bead-strands',
    label: 'Bead Strands',
    to: c('bead-strands'),
    columns: [
      {
        title: 'Shop by Color',
        links: [
          l('Black Diamond Strands', 'black-diamond-strands'),
          l('White Diamond Strands', 'white-diamond-strands'),
          l('Shop All Bead Strands', 'bead-strands', { strong: true }),
        ],
      },
      {
        title: 'Shop by Shape',
        links: [
          l('Rondelle', 'bead-strands-rondelle', { shape: 'bead-rondelle', title: 'Rondelle Bead Strands' }),
          l('Round', 'bead-strands-round', { shape: 'bead-round', title: 'Round Bead Strands' }),
          l('Faceted', 'bead-strands-faceted', { shape: 'bead-faceted', title: 'Faceted Bead Strands' }),
        ],
      },
    ],
    explore: l('Explore All Bead Strands', 'bead-strands'),
    feature: { title: 'Black & White Diamond Strands', cta: 'Shop All Bead Strands', to: c('bead-strands'), tone: 'cream', image: '/images/mala-black.webp' },
  },
  {
    id: 'engagement',
    label: 'Engagement Rings',
    to: c('engagement-rings'),
    columns: [
      {
        title: 'Shop by Shape',
        links: [
          ['Round', 'round'], ['Oval', 'oval'], ['Pear', 'pear'], ['Emerald', 'emerald'],
          ['Cushion', 'cushion'], ['Princess', 'princess'], ['Marquise', 'marquise'], ['Radiant', 'radiant'],
        ].map(([label, s]) => l(label, `engagement-${s}`, { shape: s, title: `${label} Engagement Rings` })),
      },
      {
        title: 'Shop by Style',
        links: ['Solitaire', 'Halo', 'Hidden Halo', 'Three Stone', 'Pavé', 'Vintage-Inspired', 'Toi et Moi'].map((label) =>
          l(label, `engagement-${label.toLowerCase().replace(/é/g, 'e').replace(/\s+/g, '-')}`, { title: `${label} Engagement Rings` }),
        ),
      },
      {
        title: 'Shop by Metal',
        links: titled([
          l('Yellow Gold', 'engagement-yellow-gold', { swatch: METALS.yellow }),
          l('Rose Gold', 'engagement-rose-gold', { swatch: METALS.rose }),
          l('White Gold', 'engagement-white-gold', { swatch: METALS.white }),
          l('Silver 925', 'engagement-silver', { swatch: METALS.silver }),
        ], (label) => `${label} Engagement Rings`),
      },
      {
        title: 'Ring Guides',
        links: [
          { label: 'Engagement Ring Guide', to: '/guides/engagement-ring-guide' },
          { label: 'Ring Size Guide', to: '/guides/ring-size-guide' },
          { label: 'Diamond Buying Guide', to: '/guides/choose-a-diamond' },
          { label: 'Diamond Clarity Explained', to: '/guides/diamond-clarity' },
          { label: 'Shop with Confidence', to: '/shop-with-confidence' },
        ],
      },
    ],
    explore: l('Explore Engagement Rings', 'engagement-rings'),
    feature: { title: 'Help Choosing a Ring', cta: 'Talk to a Keian Expert', to: '/contact', tone: 'blush' },
  },
  {
    id: 'wedding',
    label: 'Wedding Rings',
    to: c('wedding-rings'),
    columns: [
      {
        title: "Women's Bands",
        links: [
          l('Classic Bands', 'wedding-classic', { title: "Women's Classic Wedding Bands" }),
          l('Diamond Bands', 'wedding-diamond', { title: "Women's Diamond Wedding Bands" }),
          l('Eternity Bands', 'wedding-eternity', { title: 'Eternity Bands' }),
          l('Curved Bands', 'wedding-curved', { title: 'Curved Wedding Bands' }),
          l('Stackable Bands', 'wedding-stackable', { title: 'Stackable Wedding Bands' }),
          l("Shop All Women's Bands", 'wedding-womens', { strong: true }),
        ],
      },
      {
        title: "Men's Bands",
        links: [
          l('Classic Bands', 'mens-bands-classic', { title: "Men's Classic Wedding Bands" }),
          l('Diamond Bands', 'mens-bands-diamond', { title: "Men's Diamond Wedding Bands" }),
          l('Textured Bands', 'mens-bands-textured', { title: "Men's Textured Wedding Bands" }),
          l("Shop All Men's Bands", 'mens-wedding-bands', { strong: true }),
        ],
      },
      {
        title: 'Shop by Metal',
        links: titled([
          l('Yellow Gold', 'wedding-yellow-gold', { swatch: METALS.yellow }),
          l('Rose Gold', 'wedding-rose-gold', { swatch: METALS.rose }),
          l('White Gold', 'wedding-white-gold', { swatch: METALS.white }),
          l('Silver 925', 'wedding-silver', { swatch: METALS.silver }),
        ], (label) => `${label} Wedding Rings`),
      },
    ],
    explore: l('Explore Wedding Rings', 'wedding-rings'),
    feature: { title: 'Wedding Rings', cta: 'Shop Wedding Rings', to: c('wedding-rings'), tone: 'gold' },
  },
  {
    id: 'womens',
    label: "Women's",
    to: c('womens-jewelry'),
    columns: [
      {
        title: "Women's Jewelry",
        links: [
          l('Rings', 'womens-rings', { title: "Women's Rings" }),
          l('Earrings', 'womens-earrings', { title: "Women's Earrings" }),
          l('Necklaces', 'womens-necklaces', { title: "Women's Necklaces" }),
          l('Pendants', 'womens-pendants', { title: "Women's Pendants" }),
          l('Bracelets', 'womens-bracelets', { title: "Women's Bracelets" }),
          l('Bangles', 'womens-bangles', { title: "Women's Bangles" }),
          l("Shop All Women's Jewelry", 'womens-jewelry', { strong: true }),
        ],
      },
      {
        title: 'Shop by Style',
        links: [
          l('Everyday Essentials', 'womens-everyday'),
          l('Statement Pieces', 'womens-statement'),
          l('Diamond Jewelry', 'womens-diamond-jewelry'),
          l('Stackable Rings', 'womens-stackable-rings'),
          l('Tennis Bracelets', 'womens-tennis-bracelets'),
        ],
      },
      {
        title: 'Shop by Metal',
        links: titled([
          l('Yellow Gold', 'womens-yellow-gold', { swatch: METALS.yellow }),
          l('Rose Gold', 'womens-rose-gold', { swatch: METALS.rose }),
          l('White Gold', 'womens-white-gold', { swatch: METALS.white }),
          l('Silver 925', 'womens-silver', { swatch: METALS.silver }),
        ], (label) => `Women's ${label} Jewelry`),
      },
    ],
    explore: l("Explore All Women's Jewelry", 'womens-jewelry'),
    feature: { title: "Women's Jewelry", cta: "Shop Women's", to: c('womens-jewelry'), tone: 'blush' },
  },
  {
    id: 'gifts',
    label: 'Gifts',
    to: c('gifts'),
    columns: [
      {
        title: 'Gifts For',
        links: [
          l('Gifts for Her', 'gifts-for-her'),
          l('Gifts for Him', 'gifts-for-him'),
          l('Gifts for Mom', 'gifts-for-mom'),
        ],
      },
      {
        title: 'Occasions',
        links: [
          l('Anniversary', 'gifts-anniversary', { title: 'Anniversary Gifts' }),
          l('Birthday', 'gifts-birthday', { title: 'Birthday Gifts' }),
          l('Engagement & Wedding', 'gifts-wedding', { title: 'Engagement & Wedding Gifts' }),
          l('Graduation', 'gifts-graduation', { title: 'Graduation Gifts' }),
        ],
      },
      {
        title: 'Shop by Price',
        links: [
          l('Under $500', 'price-under-500'),
          l('$500 – $1,000', 'price-500-1000'),
          l('$1,000 – $2,500', 'price-1000-2500'),
          l('$2,500 & Above', 'price-over-2500'),
        ],
      },
      {
        title: 'Birthstones',
        wide: true,
        links: [
          ['January · Garnet', 'garnet', '#7b1e2b'], ['February · Amethyst', 'amethyst', '#8e5fb6'],
          ['March · Aquamarine', 'aquamarine', '#7fd1d8'], ['April · Diamond', 'diamond', '#eef2f5'],
          ['May · Emerald', 'emerald', '#1f8a5b'], ['June · Pearl', 'pearl', '#f1ece2'],
          ['July · Ruby', 'ruby', '#b3123a'], ['August · Peridot', 'peridot', '#a3c33a'],
          ['September · Sapphire', 'sapphire', '#1d3f9a'], ['October · Tourmaline', 'tourmaline', '#e48bb0'],
          ['November · Citrine', 'citrine', '#e6a73a'], ['December · Topaz', 'topaz', '#4aa3d6'],
        ].map(([label, s, color]) => l(label, `birthstone-${s}`, { swatch: color, title: `${label.split(' · ')[1]} Birthstone Jewelry` })),
      },
    ],
    explore: l('Shop All Gifts', 'gifts'),
    feature: { title: 'Gifts for Her', cta: 'Shop Gifts for Her', to: c('gifts-for-her'), tone: 'blush' },
  },
  {
    id: 'about',
    label: 'About Us',
    to: '/about',
    columns: [
      {
        title: 'Keian Luxandor',
        links: [
          { label: 'Our Story', to: '/about' },
          { label: 'Our Promise', to: '/our-values' },
          { label: 'Craftsmanship', to: '/about#craft' },
        ],
      },
      {
        title: 'Customer Care',
        links: [
          { label: 'Shipping & Delivery', to: '/shipping-policy' },
          { label: 'Returns & Refunds', to: '/return-policy' },
          { label: 'Warranty & Care', to: '/warranty' },
          { label: 'Contact Us', to: '/contact' },
        ],
      },
      {
        title: 'Guides',
        links: [
          { label: 'Engagement Ring Guide', to: '/guides/engagement-ring-guide' },
          { label: 'Ring Size Guide', to: '/guides/ring-size-guide' },
          { label: 'Diamond Buying Guide', to: '/guides/choose-a-diamond' },
        ],
      },
    ],
    feature: { title: 'Made to Order', cta: 'Read Our Story', to: '/about', tone: 'cream' },
  },
];

export const UTILITY_LINKS: UtilityLink[] = [
  { label: 'Contact Us', to: '/contact', icon: 'phone' },
];
