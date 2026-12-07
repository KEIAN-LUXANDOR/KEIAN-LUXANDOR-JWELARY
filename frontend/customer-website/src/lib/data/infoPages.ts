// Content for guide and policy pages.
// Replace with a CMS or backend fetch keyed by `topic` later.
export interface InfoPage {
  title: string;
  sections: [heading: string, text: string][];
}

export const INFO_PAGES: Record<string, InfoPage> = {
  'engagement-ring-guide': {
    title: 'Engagement Ring Guide',
    sections: [
      ['Start with her style', 'Notice the jewelry she already wears — metal colour, delicate or bold, vintage or modern.'],
      ['Choose a shape', 'Round is the most brilliant; oval and pear elongate the finger; emerald and radiant feel architectural.'],
      ['Set a budget', 'Balance carat weight with cut quality — a well-cut stone looks larger and brighter.'],
      ['Find her size', 'Borrow a ring she wears on her right hand, or book an appointment and we’ll help you find the size.'],
    ],
  },
  'choose-a-diamond': {
    title: 'Diamond Buying Guide',
    sections: [
      ['Cut', 'The most important of the 4Cs — it determines sparkle.'],
      ['Color', 'Graded D (colourless) to Z. G–H offers excellent value.'],
      ['Clarity', 'VS and SI grades are typically eye-clean.'],
      ['Carat', 'Weight, not size — shape and cut affect how large a stone looks.'],
    ],
  },
  'diamond-clarity': {
    title: 'Diamond Clarity Explained',
    sections: [
      ['FL / IF', 'Flawless or internally flawless — extremely rare.'],
      ['VVS1 / VVS2', 'Very, very slightly included; inclusions difficult to see under 10× magnification.'],
      ['VS1 / VS2', 'Very slightly included; minor inclusions under magnification.'],
      ['SI1 / SI2', 'Slightly included; often eye-clean and great value.'],
    ],
  },
  'shop-with-confidence': {
    title: 'Shop with Confidence',
    sections: [
      ['Lifetime warranty', 'Every piece is protected against manufacturing defects.'],
      ['Shipping & returns', 'Complimentary insured shipping and 15-day returns.'],
      ['Personal help', 'A Keian expert is a message, call or appointment away.'],
    ],
  },
  accessibility: {
    title: 'Accessibility',
    sections: [['Our commitment', 'We aim to meet WCAG 2.1 AA. Contact us if you have difficulty using any part of this site.']],
  },
  faq: {
    title: 'Frequently Asked Questions',
    sections: [
      ['Are your diamonds real?', 'Yes. Our lab-grown diamonds are real diamonds — chemically, physically and optically the same as mined diamonds.'],
      ['Which metals do you use?', '14K Yellow Gold, 14K Rose Gold, 14K White Gold and 925 Sterling Silver.'],
      ['How do I find my ring size?', 'Read our Engagement Ring Guide, compare with a ring you already wear, or book an appointment and we will help you.'],
      ['Is shipping free?', 'Yes — every order ships with complimentary insured delivery.'],
      ['Can I return my order?', 'Yes, within 15 days of delivery. See our Return Policy for the details.'],
      ['Is my jewelry covered by a warranty?', 'Every piece has a lifetime warranty against manufacturing defects.'],
      ['How do I care for my jewelry?', 'Clean it gently with warm water, mild soap and a soft brush, and store each piece separately so stones do not scratch each other.'],
      ['How can I contact you?', 'By phone, email, live chat or an appointment — see the Contact Us page.'],
    ],
  },
  terms: {
    title: 'Terms & Conditions',
    sections: [
      ['About these terms', 'These terms apply when you use this website or buy from Keian Luxandor. By placing an order you agree to them.'],
      ['Products and prices', 'We show our jewelry, metals and stones as accurately as we can. Prices can change, and the price that applies is the one shown when you place your order.'],
      ['Orders and payment', 'Your order is accepted once we confirm it by email. We may cancel an order if a product is unavailable or there is a pricing error, and we will refund any payment in full.'],
      ['Delivery', 'Orders ship with complimentary insured delivery. Delivery times are estimates.'],
      ['Returns and warranty', 'Our Return Policy and lifetime warranty explain your options after delivery.'],
      ['Website content', 'Photos, text and designs on this website belong to Keian Luxandor and may not be copied without permission.'],
      ['Contact', 'Questions about these terms? Contact us and we will be happy to help.'],
    ],
  },
  'return-policy': {
    title: 'Return Policy',
    sections: [
      ['15-day returns', 'You can return a piece within 15 days of delivery, unworn and in its original condition and packaging.'],
      ['How to start a return', 'Contact us with your order number. We will send you instructions and an insured return label.'],
      ['Refunds', 'Once we receive and check the piece, we refund the original payment method. We will email you when the refund is on its way.'],
      ['Exchanges', 'Want a different size or metal? Contact us and we will arrange an exchange.'],
      ['Pieces we cannot take back', 'Engraved, resized or custom-made pieces cannot be returned unless they arrive faulty.'],
      ['Faulty items', 'If something is wrong with your piece, contact us — it is covered by our lifetime warranty against manufacturing defects.'],
    ],
  },
  'privacy-policy': {
    title: 'Privacy Policy',
    sections: [['Your data', 'Add your privacy policy content here.']],
  },
};
