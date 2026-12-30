// ─────────────────────────────────────────────────────────────
// Texts of the policy, help and guide pages. Layout: components/common/InfoContent.tsx.
// Company facts and times come from config/company.ts, shipping prices from Admin → Settings.
//
// A section's `body` is a list of blocks, top to bottom:
//   'text'                     a paragraph
//   { list: ['…', '…'] }       bullet points
//   { table: [['…','…'], …] }  a table; the first row is its heading
// Inside a text: {shipping} = the shipping rule, [words](/address) = a link.
// ─────────────────────────────────────────────────────────────
import { insideWidth } from '@/lib/catalog/ringSize';
import type { IconName } from '@/lib/types/common';
import { COMPANY, POLICIES_UPDATED, RETURN_DAYS, TIMES } from './company';
import { RING_GUIDE } from './ringGuide';
import { SITE } from './site';

export type InfoBlock = string | { list: string[] } | { table: string[][] };

export interface InfoSection {
  title: string;
  body: InfoBlock[];
}

export interface InfoPage {
  title: string;
  /** One or two sentences under the title. */
  intro: string;
  /** For Google, up to about 155 characters. */
  description: string;
  /** Policies show when they were last changed. */
  updated?: string;
  /** Short facts in a band under the title. */
  facts?: { icon: IconName; title: string; text: string }[];
  /** 'questions' = open-and-close questions (FAQ). */
  layout?: 'questions';
  groups?: { title: string; questions: [question: string, answer: InfoBlock[]][] }[];
  sections: InfoSection[];
  /** Related pages at the end. */
  related?: { label: string; to: string }[];
}

const MAIL = `[${SITE.email}](mailto:${SITE.email})`;
const PHONE = SITE.phone ? `, or call [${SITE.phone}](tel:${SITE.phone.replace(/[^\d+]/g, '')})` : '';
const CONTACT_LINES = `Email ${MAIL} and we reply within one business day. Prefer to talk? [Book a call](/contact) in your US time zone${PHONE}.`;
const POST = `${COMPANY.legalName}, ${COMPANY.address.join(', ')}`;

export const INFO_PAGES: Record<string, InfoPage> = {
  // ───────────── Policies ─────────────
  'shipping-policy': {
    title: 'Shipping & Delivery',
    intro: 'Each piece is made for you, packed with care and insured until it reaches your door.',
    description: 'How long a Keian Luxandor piece takes to make and deliver, what shipping costs, insurance, customs and duties.',
    updated: POLICIES_UPDATED,
    facts: [
      { icon: 'award', title: 'Made to order', text: TIMES.making },
      { icon: 'truck', title: 'US delivery', text: `${TIMES.delivery} after it ships` },
      { icon: 'shield', title: 'Insured', text: 'Until it is delivered to you' },
    ],
    sections: [
      {
        title: 'How long it takes',
        body: [
          'We do not keep finished pieces on a shelf. Once your payment is confirmed, we make your piece in the metal and size you chose.',
          { table: [['Step', 'Time'], ['Making your piece', TIMES.making], ['Delivery after it ships', TIMES.delivery]] },
          'Business days are Monday to Friday, not counting public holidays. Busy seasons and customs checks can add time to delivery. Need it for a date? [Write to us](/contact) before you order and we will tell you if we can make it.',
        ],
      },
      { title: 'What shipping costs', body: ['{shipping}', 'You see the exact amount at checkout, before you place your order.'] },
      {
        title: 'If we are late',
        body: [
          'If we cannot ship within the time shown when you ordered, we will contact you with a new date. You can then choose to wait or to cancel for a full refund.',
        ],
      },
      {
        title: 'Tracking and signature',
        body: [
          'We send you a tracking number when your order leaves us. For your security, an adult needs to sign for the package.',
          'Please check the package when it arrives. If it looks opened or damaged, take photos and contact us within 48 hours so we can open an insurance claim.',
        ],
      },
      {
        title: 'Customs, duties and taxes',
        body: [
          'Your order ships from our studio in Surat, India. US customers: US customs charges import duty on jewelry from abroad, even on small orders. Unless checkout shows it, duty is not included in our prices, and the carrier collects it from you before or at delivery, sometimes with a handling fee.',
          'Want to know the cost first? [Ask us](/contact) before you order and we will give you an estimate. Shipping to another country? Its own duty and tax rules apply.',
          'We state the true value of every piece on the customs papers.',
        ],
      },
      {
        title: 'Address changes',
        body: ['Please check your address before you order. If you notice a mistake, contact us as soon as you can: we can change it until the piece has shipped.'],
      },
    ],
    related: [
      { label: 'Returns, Refunds & Cancellations', to: '/return-policy' },
      { label: 'Warranty & Care', to: '/warranty' },
      { label: 'FAQ', to: '/faq' },
    ],
  },

  'return-policy': {
    title: 'Returns, Refunds & Cancellations',
    intro: `Take your time with your piece at home. If it is not right, you have ${RETURN_DAYS} days to send it back.`,
    description: `Return a Keian Luxandor piece within ${RETURN_DAYS} days of delivery. How returns, refunds, exchanges and cancellations work.`,
    updated: POLICIES_UPDATED,
    facts: [
      { icon: 'calendar', title: `${RETURN_DAYS} days`, text: 'From the day it is delivered' },
      { icon: 'refresh', title: 'Exchange', text: 'Another size, metal or design' },
      { icon: 'lock', title: 'Refund', text: 'To the payment method you used' },
    ],
    sections: [
      {
        title: 'What you can return',
        body: [
          `You can return any piece from our website within ${RETURN_DAYS} days of delivery. This includes our standard designs, even though we make each one to order in your metal and size.`,
          'The piece must be:',
          { list: ['unworn, unaltered and in its original condition', 'in its original packaging', 'together with its certificate and any papers that came with it'] },
        ],
      },
      {
        title: 'What we cannot take back',
        body: [
          { list: ['pieces engraved or personalized for you', 'one-of-a-kind designs we created with you', 'pieces that were worn, damaged, or resized or repaired by another jeweler'] },
          'This never applies to a piece that arrives faulty, damaged or different from what you ordered. We will always put that right.',
        ],
      },
      {
        title: 'How to return a piece',
        body: [
          { list: ['Contact us with your order number and a photo of the piece.', 'We send you instructions and an insured return label.', 'Pack the piece in its original box, with its papers, and hand it to the carrier.'] },
          `${CONTACT_LINES} Please do not send a piece back before you hear from us, so it is insured on its way.`,
        ],
      },
      {
        title: 'Refunds',
        body: [
          'We check your piece when it reaches us and start your refund within 2 business days. The money goes back to the payment method you used, usually within 5 to 7 business days after that.',
          'We refund the price you paid for the piece. The original shipping charge, if there was one, is refunded only when the return is our mistake.',
        ],
      },
      { title: 'Exchanges', body: [`Want another size, metal or design? Ask us within ${RETURN_DAYS} days of delivery. If the new piece has a different price, we charge or refund the difference. Each order can be exchanged once.`] },
      {
        title: 'Canceling an order',
        body: [
          'You can cancel a standard design free of charge until it ships, for a full refund. Contact us with your order number as soon as possible.',
          'Engraved, personalized and one-of-a-kind pieces cannot be canceled once we have started making them. After a piece has shipped, please use the return steps above.',
        ],
      },
    ],
    related: [
      { label: 'Shipping & Delivery', to: '/shipping-policy' },
      { label: 'Warranty & Care', to: '/warranty' },
      { label: 'Contact Us', to: '/contact' },
    ],
  },

  warranty: {
    title: 'Limited Lifetime Warranty & Care',
    intro: 'We stand behind the way every piece is made, for as long as you own it.',
    description: 'What the Keian Luxandor limited lifetime warranty covers, how to make a claim, and how to care for your jewelry.',
    updated: POLICIES_UPDATED,
    facts: [
      { icon: 'shield', title: 'Lifetime', text: 'For as long as you own the piece' },
      { icon: 'award', title: 'Repairs', text: 'No charge for manufacturing defects' },
      { icon: 'gem', title: 'Care', text: 'Simple steps to keep the shine' },
    ],
    sections: [
      {
        title: 'What is covered',
        body: [
          'We cover defects in materials and workmanship in every Keian Luxandor piece. The warranty lasts for as long as you, the first owner, own the piece. Examples:',
          { list: ['a stone that comes loose because of how it was set', 'a clasp, hinge or earring post that fails in normal use', 'a solder joint that opens'] },
        ],
      },
      {
        title: 'What we do',
        body: ['We repair the piece without charge. If it cannot be repaired, we replace it with the same or a similar piece, or refund the price you paid.'],
      },
      {
        title: 'What is not covered',
        body: [
          { list: ['normal wear, such as scratches, thinning metal and worn plating', 'accidents, knocks, chemicals and rough handling', 'loss or theft', 'damage caused by another jeweler’s work'] },
          'We are still glad to help with these. Send us photos and we will tell you what a repair would cost.',
        ],
      },
      {
        title: 'How to make a claim',
        body: [`Send us your order number, a short description and photos. ${CONTACT_LINES} We will answer with the next steps and shipping instructions.`],
      },
      {
        title: 'Your legal rights',
        body: [
          'This warranty gives you specific legal rights, and you may also have other rights which vary from state to state.',
          `Warranty given by ${POST}.`,
        ],
      },
      {
        title: 'Everyday care',
        body: [
          { list: ['Put jewelry on last, after perfume, lotion and hair spray.', 'Take it off for the pool, the gym, housework and sleep.', 'Store each piece on its own, so diamonds do not scratch other pieces.'] },
        ],
      },
      {
        title: 'Cleaning at home',
        body: [
          'Soak the piece for a few minutes in warm water with a little mild dish soap. Brush gently behind the stones with a soft toothbrush, rinse in a bowl (not over an open drain) and dry with a soft cloth.',
          'Do not use bleach, chlorine or toothpaste. Once a year, have a jeweler check the prongs.',
        ],
      },
    ],
    related: [
      { label: 'Returns, Refunds & Cancellations', to: '/return-policy' },
      { label: 'Ring Size Guide', to: '/guides/ring-size-guide' },
      { label: 'Contact Us', to: '/contact' },
    ],
  },

  'privacy-policy': {
    title: 'Privacy Policy',
    intro: 'What we collect, why we need it, and the choices you have.',
    description: 'How Keian Luxandor collects, uses, shares and protects your personal information, and the privacy choices you have.',
    updated: POLICIES_UPDATED,
    facts: [
      { icon: 'lock', title: 'Not for sale', text: 'We never sell your information' },
      { icon: 'eyeOff', title: 'No ad tracking', text: 'No advertising cookies on this website' },
      { icon: 'mail', title: 'Your choice', text: 'See, correct or delete your data' },
    ],
    sections: [
      { title: 'Who we are', body: [`This website is run by ${POST} (India company registration ${COMPANY.cin}). In this policy, “we” means this company.`] },
      {
        title: 'What we collect',
        body: [
          {
            table: [
              ['When you', 'We collect'],
              ['Place an order', 'Name, email, shipping address, phone number if you add it, and what you ordered'],
              ['Create an account', 'Name, email, a scrambled form of your password, saved addresses, bag and wishlist'],
              ['Contact us or book an appointment', 'Name, email, phone number if you add it, your message, preferred time and time zone'],
              ['Join our newsletter', 'Email address'],
              ['Visit the website', 'Technical details that every website receives, such as IP address and browser type'],
            ],
          },
          'We do not see or store your full card number. Card payments are handled by a payment company.',
        ],
      },
      {
        title: 'Why we use it',
        body: [
          { list: ['to make, ship and support your order', 'to answer you and arrange appointments', 'to keep your account, bag and wishlist', 'to send our newsletter, only if you asked for it', 'to prevent fraud and misuse', 'to keep the records the law asks for'] },
        ],
      },
      {
        title: 'Who we share it with',
        body: [
          'We do not sell or rent your personal information, and we do not share it for advertising on other websites. We share only what is needed with:',
          { list: ['payment companies, to take your payment', 'carriers, insurers and customs, to deliver your order', 'technology companies that host our website, data and email', 'authorities, when the law requires it'] },
        ],
      },
      {
        title: 'Cookies and browser storage',
        body: [
          'We use one cookie to keep you signed in. Your bag, wishlist, language and shopping region are remembered in your browser. They are needed for the website to work as you chose.',
          'We do not use advertising cookies. Because we do not track you across other websites, a “Do Not Track” or Global Privacy Control signal does not change anything here.',
        ],
      },
      {
        title: 'Your choices and rights',
        body: [
          'Wherever you live, you can ask us to:',
          { list: ['tell you what information we have about you and give you a copy', 'correct it', 'delete it, except what we must keep by law', 'stop sending you marketing emails'] },
          `Write to ${MAIL}. To protect you, we may ask you to confirm your identity. We answer within 30 days. You may ask someone you trust to write for you, and we will never treat you differently for using your rights.`,
          'Residents of California and other US states with privacy laws have these rights by law. If we say no to a request, you can ask us to look at it again by replying to our answer.',
        ],
      },
      {
        title: 'How long we keep it',
        body: ['We keep account information until you ask us to delete it. We keep order records for as long as tax, accounting and warranty rules require. We keep messages only as long as we need them to help you.'],
      },
      {
        title: 'How we protect it',
        body: ['The website uses an encrypted connection, passwords are stored in a form nobody can read, and only staff who need your information can see it. No system is perfectly safe, so please use a password you do not use anywhere else.'],
      },
      { title: 'Where it is stored', body: ['We are based in India, so your information is handled there and in the countries where our service companies work. We protect it in the way described here wherever it is.'] },
      { title: 'Children', body: ['This website is for adults. We do not knowingly collect information from anyone under 18. If you think a child has given us information, tell us and we will delete it.'] },
      { title: 'Changes and contact', body: [`When this policy changes, we update the date at the top. Questions? ${CONTACT_LINES}`, `By post: ${POST}.`] },
    ],
    related: [
      { label: 'Terms & Conditions', to: '/terms' },
      { label: 'Contact Us', to: '/contact' },
    ],
  },

  terms: {
    title: 'Terms & Conditions',
    intro: 'The agreement between you and us when you use this website or buy a piece.',
    description: 'Terms for using the Keian Luxandor website and buying jewelry: orders, prices, payment, delivery, returns and warranty.',
    updated: POLICIES_UPDATED,
    sections: [
      { title: 'About these terms', body: [`These terms apply when you use this website or buy from ${POST} (India company registration ${COMPANY.cin}). By placing an order you accept them. You must be at least 18 years old to order.`] },
      {
        title: 'Our jewelry',
        body: [
          'Our diamonds are lab-grown. They have the same optical, physical and chemical properties as mined diamonds, and they are not mined.',
          'Pieces are made to order, so weights and measurements can differ slightly from those shown. Photos can look larger than the piece, and colors can look different on your screen.',
        ],
      },
      { title: 'Prices', body: ['Prices are in US dollars. They can change, but the price shown when you place your order is the price you pay for the piece. Shipping is shown at checkout. Import duties and taxes are explained in our [Shipping & Delivery](/shipping-policy) page.'] },
      {
        title: 'Orders',
        body: [
          'Placing an order is an offer to buy. We accept it when we confirm it to you and your payment has been received.',
          'We may refuse or cancel an order if a piece can no longer be made, a price was clearly wrong, or we suspect fraud. We then refund everything you paid.',
        ],
      },
      { title: 'Delivery', body: [`We make standard designs in ${TIMES.making}. {shipping} See [Shipping & Delivery](/shipping-policy) for the details.`] },
      { title: 'Returns and cancellations', body: [`You can return most pieces within ${RETURN_DAYS} days of delivery and cancel a standard design until it ships. See [Returns, Refunds & Cancellations](/return-policy).`] },
      { title: 'Warranty', body: ['Every piece comes with our [Limited Lifetime Warranty](/warranty). Beyond that warranty, and as far as the law allows, we make no other promises about our products or this website. Some states do not allow limits on implied warranties, so this may not apply to you.'] },
      { title: 'Using the website', body: ['Please keep your password private and give correct details. Do not copy the website, disturb it, or use it for anything unlawful. Our name, logo, photos, designs and texts belong to us and may not be used without our written permission.'] },
      { title: 'Our responsibility', body: ['As far as the law allows, we are not responsible for indirect losses, or for delays outside our control. The most we owe for an order is the amount you paid for it. Nothing in these terms limits rights that cannot be limited by law, such as liability for injury or fraud. Some states do not allow these limits, so they may not apply to you.'] },
      { title: 'Law and disputes', body: [`Please talk to us first: most problems can be solved quickly. Write to ${MAIL} and we will answer within 30 days.`, 'These terms follow the laws of India, and the courts of Maharashtra, India, decide disputes. This does not take away any consumer rights you have under the laws of the place where you live.'] },
      { title: 'Changes and contact', body: [`We may update these terms. The version on this page when you order is the one that counts for your order. ${CONTACT_LINES}`] },
    ],
    related: [
      { label: 'Shipping & Delivery', to: '/shipping-policy' },
      { label: 'Returns, Refunds & Cancellations', to: '/return-policy' },
      { label: 'Privacy Policy', to: '/privacy-policy' },
    ],
  },

  accessibility: {
    title: 'Accessibility',
    intro: 'We want everyone to be able to enjoy and buy our jewelry.',
    description: 'How Keian Luxandor works to make this website usable for everyone, and how to get help or report a problem.',
    updated: POLICIES_UPDATED,
    sections: [
      { title: 'Our goal', body: ['We build this website to follow the Web Content Accessibility Guidelines (WCAG) 2.1, level AA. There can still be parts that need work, and we fix them when we find them.'] },
      {
        title: 'What we do',
        body: [{ list: ['Menus, forms and pop-ups can be used with a keyboard.', 'Text and background colors are chosen to be easy to read.', 'Photos and buttons have descriptions for screen readers.', 'If you ask your device to reduce motion, our video does not play by itself.'] }],
      },
      { title: 'Need help?', body: [`If something is hard to use, tell us the page and what happened. We will help you directly, including placing an order with you by phone or email, and we will work on a fix. ${CONTACT_LINES}`] },
    ],
    related: [{ label: 'Contact Us', to: '/contact' }],
  },

  // ───────────── Help ─────────────
  'shop-with-confidence': {
    title: 'Shop with Confidence',
    intro: 'Fine jewelry is a special purchase. This is what we promise with each one.',
    description: 'What comes with every Keian Luxandor piece: lab-grown diamonds, limited lifetime warranty, insured shipping and 15-day returns.',
    facts: [
      { icon: 'shield', title: 'Lifetime warranty', text: 'On materials and workmanship' },
      { icon: 'refresh', title: `${RETURN_DAYS}-day returns`, text: 'From the day it is delivered' },
      { icon: 'truck', title: 'Insured shipping', text: 'Until it reaches your door' },
    ],
    sections: [
      { title: 'Real diamonds, grown in a lab', body: ['Our lab-grown diamonds are real diamonds with the same sparkle and hardness as mined ones. We always tell you clearly that they are lab-grown.'] },
      { title: 'Independent certificates', body: ['Diamond pieces come with a certificate from an independent laboratory, such as IGI (International Gemological Institute). Keep it with your papers: you need it for a return and it helps with insurance.'] },
      { title: 'Solid gold, clearly marked', body: ['We work in solid 9K, 14K and 18K gold. Each product page shows the metal, the gold weight, the number of diamonds and their total weight.'] },
      { title: 'Made for you', body: [`We make your piece in your metal and size in ${TIMES.making}, and check each stone and setting before it leaves us.`] },
      { title: 'Shipping and returns', body: ['{shipping}', `If your piece is not right, return it within ${RETURN_DAYS} days of delivery. Read the full [return policy](/return-policy).`] },
      { title: 'Warranty', body: ['Every piece has a [limited lifetime warranty](/warranty) against manufacturing defects.'] },
      { title: 'A real person to talk to', body: [`Not sure about a size, a stone or a gift? ${CONTACT_LINES}`] },
    ],
    related: [
      { label: 'Our Promise', to: '/our-values' },
      { label: 'Diamond Buying Guide', to: '/guides/choose-a-diamond' },
      { label: 'FAQ', to: '/faq' },
    ],
  },

  faq: {
    title: 'Frequently Asked Questions',
    intro: 'Quick answers about our jewelry, your order and what happens next.',
    description: 'Answers about Keian Luxandor lab-grown diamonds, metals, ring sizes, delivery time, shipping, returns, warranty and care.',
    layout: 'questions',
    sections: [],
    groups: [
      {
        title: 'Diamonds & gold',
        questions: [
          ['Are your diamonds real?', ['Yes. Our diamonds are lab-grown: real diamonds with the same optical, physical and chemical properties as mined diamonds. The only difference is where they come from.']],
          ['Do diamonds come with a certificate?', ['Yes. Diamond pieces come with a certificate from an independent laboratory, such as IGI (International Gemological Institute).']],
          ['Which metals do you use?', ['Solid 9K, 14K and 18K gold in yellow, white and rose. Some pieces mix two colors. The product page shows the metal and the gold weight.']],
          ['What is the difference between 9K, 14K and 18K gold?', ['The number shows how much pure gold is inside: 18K is 75%, 14K is 58.5% and 9K is 37.5%. The rest is other metals that make it stronger. 18K has the richest color, 14K is a good balance for daily wear, and 9K is the hardest and costs the least.']],
        ],
      },
      {
        title: 'Rings & sizes',
        questions: [
          ['How do I find my ring size?', ['Use our [Ring Size Guide](/guides/ring-size-guide), or measure a ring that already fits you. You can also book an appointment and we will help.']],
          ['Which sizes do you make?', ['US sizes 3 to 13, including half sizes. Need a quarter size or another size? [Ask us](/contact).']],
          ['What if my ring does not fit?', [`Contact us within ${RETURN_DAYS} days of delivery and we will exchange it for the right size. After that, ask us about resizing.`]],
          ['Can you make a design just for me?', ['Yes. [Tell us your idea](/contact) or book an appointment, and we will talk about design, stones, time and price.']],
        ],
      },
      {
        title: 'Orders & delivery',
        questions: [
          ['How long until I get my order?', [`We make your piece in ${TIMES.making}. Delivery takes another ${TIMES.delivery}. See [Shipping & Delivery](/shipping-policy).`]],
          ['Where is my piece made?', ['In our own studio in Surat, India, a world center for diamond cutting. We make it to order for you and ship it, insured, to your address in the US.']],
          ['How much is shipping?', ['{shipping}']],
          ['Will I pay customs or import duty?', ['Yes, in most cases. Your order ships from India, and US customs charges import duty on jewelry from abroad. Unless checkout shows it, duty is not included in the price. [Ask us](/contact) for an estimate before you order. Read more in [Shipping & Delivery](/shipping-policy).']],
          ['Is my order insured?', ['Yes, until it is delivered and signed for.']],
          ['Can I change or cancel my order?', ['You can cancel a standard design free of charge until it ships. Engraved and personalized pieces cannot be canceled once we have started. [Contact us](/contact) as soon as you can.']],
        ],
      },
      {
        title: 'Returns & warranty',
        questions: [
          ['Can I return my order?', [`Yes, within ${RETURN_DAYS} days of delivery, unworn and with its box and certificate. This includes our standard made-to-order designs. Engraved and personalized pieces cannot be returned unless they arrive faulty. See the [return policy](/return-policy).`]],
          ['When do I get my refund?', ['We start it within 2 business days after your piece reaches us. It usually takes another 5 to 7 business days to show on your account.']],
          ['Does my jewelry have a warranty?', ['Yes, a [limited lifetime warranty](/warranty) against manufacturing defects.']],
          ['How do I clean my jewelry?', ['Use warm water, a little mild soap and a soft brush, then dry it with a soft cloth. More tips are on our [care page](/warranty).']],
        ],
      },
      {
        title: 'Help',
        questions: [
          ['How can I contact you?', [`${CONTACT_LINES} You can also use the form on our [Contact Us](/contact) page.`]],
          ['Do you have a store?', ['We sell online. You can book a video or phone appointment to see pieces and ask questions.']],
        ],
      },
    ],
    related: [
      { label: 'Shipping & Delivery', to: '/shipping-policy' },
      { label: 'Returns, Refunds & Cancellations', to: '/return-policy' },
      { label: 'Warranty & Care', to: '/warranty' },
    ],
  },

  // ───────────── Guides ─────────────
  'engagement-ring-guide': {
    title: 'Engagement Ring Guide',
    intro: 'Six simple steps from first idea to the right ring.',
    description: 'How to choose an engagement ring: style, diamond shape, setting, metal, budget, ring size and when to order.',
    sections: [
      { title: 'Start with her style', body: ['Look at the jewelry she wears every day. Is it yellow, white or rose? Fine or bold? Plain or detailed? A ring that matches what she already loves is the safest choice.'] },
      {
        title: 'Choose a shape',
        body: [
          { table: [['Shape', 'The look'], ['Round', 'Classic, with the most sparkle'], ['Oval, pear, marquise', 'Makes the finger look longer'], ['Emerald', 'Calm, clear flashes of light'], ['Cushion, radiant', 'Soft corners and plenty of fire'], ['Princess', 'Modern and square']] },
        ],
      },
      { title: 'Pick a setting', body: [{ list: ['Solitaire: one diamond, nothing to distract from it.', 'Halo: small diamonds around the center make it look larger.', 'Three stone: often chosen for past, present and future.', 'Pavé: small diamonds along the band for extra shine.'] }] },
      { title: 'Choose the metal', body: ['Yellow gold looks warm and classic. White gold lets the diamond take the lead. Rose gold is soft and romantic. 18K has the richest color, 14K is a good balance for daily wear, and 9K costs the least.'] },
      { title: 'Set a budget', body: ['Decide what feels right for you, not what a rule says. Put cut first: a well-cut diamond looks brighter and often larger. Lab-grown diamonds usually give you more size for the same money. See our [Diamond Buying Guide](/guides/choose-a-diamond).'] },
      { title: 'Find the size and plan the date', body: [`Borrow a ring she wears on the same finger and use our [Ring Size Guide](/guides/ring-size-guide). Then leave enough time: we make each ring in ${TIMES.making}, and delivery takes ${TIMES.delivery}.`] },
    ],
    related: [
      { label: 'Shop Engagement Rings', to: '/collections/engagement-rings' },
      { label: 'Ring Size Guide', to: '/guides/ring-size-guide' },
      { label: 'Diamond Buying Guide', to: '/guides/choose-a-diamond' },
    ],
  },

  'ring-size-guide': {
    title: 'Ring Size Guide',
    intro: 'Find your US ring size at home in five minutes.',
    description: 'Measure your US ring size at home. Chart for sizes 3 to 13 in inches and millimeters, with tips for the best fit.',
    sections: [
      { title: RING_GUIDE.ring.title, body: [RING_GUIDE.ring.text] },
      { title: RING_GUIDE.finger.title, body: [RING_GUIDE.finger.text] },
      {
        title: RING_GUIDE.chart.title,
        body: [
          {
            table: [
              [...RING_GUIDE.chart.columns, 'Around (inches)'],
              ...Array.from({ length: 21 }, (_, i) => {
                const size = 3 + i / 2;
                const across = insideWidth(size) ?? 0;
                return [String(size), `${across.toFixed(1)}\u00a0mm`, `${(across * Math.PI).toFixed(1)}\u00a0mm`, `${((across * Math.PI) / 25.4).toFixed(2)}\u00a0in`];
              }),
            ],
          },
        ],
      },
      { title: 'Most common sizes', body: ['Most women in the US buy sizes 5 to 7, and most men buy sizes 8 to 10½. If the ring is a surprise, this is a good place to start.'] },
      { title: RING_GUIDE.tips.title, body: [{ list: RING_GUIDE.tips.list }] },
      { title: 'Still not sure?', body: [`Book an appointment or [write to us](/contact). If the ring does not fit, you can exchange it within ${RETURN_DAYS} days of delivery.`] },
    ],
    related: [
      { label: 'Shop Rings', to: '/rings' },
      { label: 'Engagement Ring Guide', to: '/guides/engagement-ring-guide' },
      { label: 'Return Policy', to: '/return-policy' },
    ],
  },

  'choose-a-diamond': {
    title: 'Diamond Buying Guide',
    intro: 'The 4Cs in plain words, and where your money makes the biggest difference.',
    description: 'Cut, color, clarity and carat explained simply, plus what lab-grown means and what to look for in a diamond certificate.',
    sections: [
      { title: 'Lab-grown or mined?', body: ['A lab-grown diamond is a real diamond. It has the same crystal, hardness and sparkle as a mined one, but it is grown in weeks instead of underground. All Keian Luxandor diamonds are lab-grown.'] },
      { title: 'Cut: put this first', body: ['Cut is how well the diamond is shaped and polished. It decides how much light comes back to your eye. A well-cut smaller diamond can look brighter than a larger one with a poor cut.'] },
      { title: 'Color', body: [{ table: [['Grade', 'What you see'], ['D to F', 'Colorless'], ['G to J', 'Near colorless: looks white in most settings'], ['K and below', 'A warm tint, which can suit yellow gold']] }] },
      { title: 'Clarity', body: ['Clarity describes tiny marks inside the stone. Many VS and SI diamonds look clean without magnification. Read more in [Diamond Clarity Explained](/guides/diamond-clarity).'] },
      { title: 'Carat', body: ['Carat is weight, not size. One carat is 0.2 grams. Long shapes such as oval and marquise often look larger than a round diamond of the same weight.', 'In pieces with many diamonds we show the total weight of all of them together.'] },
      { title: 'The certificate', body: ['An independent laboratory, such as IGI, examines the diamond and writes down what it finds. Check that it says “laboratory-grown” and that the details match your piece.'] },
    ],
    related: [
      { label: 'Shop All Jewelry', to: '/shop' },
      { label: 'Diamond Clarity Explained', to: '/guides/diamond-clarity' },
      { label: 'Engagement Ring Guide', to: '/guides/engagement-ring-guide' },
    ],
  },

  'diamond-clarity': {
    title: 'Diamond Clarity Explained',
    intro: 'What the letters mean, and which grades look clean to the eye.',
    description: 'Diamond clarity grades from FL to I3 explained in plain words, with tips on which grade to choose.',
    sections: [
      { title: 'What clarity is', body: ['Almost every diamond has tiny marks. Marks inside are called inclusions, and marks on the surface are called blemishes. An expert looks for them at 10× magnification and gives a grade.'] },
      {
        title: 'The grades',
        body: [
          {
            table: [
              ['Grade', 'Meaning'],
              ['FL, IF', 'Flawless or internally flawless. Very rare.'],
              ['VVS1, VVS2', 'Marks are very hard to see, even at 10×.'],
              ['VS1, VS2', 'Small marks that are visible only at 10×.'],
              ['SI1, SI2', 'Marks are easy to see at 10×, and often not with the eye alone.'],
              ['I1, I2, I3', 'Marks can be visible without magnification.'],
            ],
          },
        ],
      },
      { title: 'Which grade to choose', body: [{ list: ['VS1 to SI1 is good value for most rings.', 'Emerald and other step cuts show more, so choose VS2 or better.', 'Round and radiant cuts hide small marks well.', 'In small side stones, clarity is very hard to see.'] }] },
      { title: 'Want advice?', body: ['Book a video appointment and we will go through the options with you, or [send us a message](/contact).'] },
    ],
    related: [
      { label: 'Diamond Buying Guide', to: '/guides/choose-a-diamond' },
      { label: 'Shop All Jewelry', to: '/shop' },
    ],
  },
};
