// How to measure a ring size: the Ring Size Guide page (config/infoPages.ts) and the Size Guide tab on the product page.
// Every text here is translated in config/i18n/*.json: change it there too.
export const RING_GUIDE = {
  ring: { title: 'Measure a ring that fits', text: 'Put a ring that fits the right finger on a ruler. Measure straight across the inside, edge to edge, in millimeters. Find that number under “Across” in the chart.' },
  finger: { title: 'Or measure the finger', text: 'Wrap a thin strip of paper around the base of the finger. Mark where it meets, and measure the length in inches or millimeters. Find that number under “Around” in the chart.' },
  chart: { title: 'US ring sizes', columns: ['US size', 'Across', 'Around'] },
  tips: {
    title: 'Tips for a good fit',
    list: ['Measure at the end of the day, when fingers are a little larger.', 'Do not measure when your hands are cold.', 'The ring must pass over the knuckle: if it is larger, measure it too and choose a size in between.', 'Wide bands feel tighter. Go up half a size.', 'Between two sizes? Choose the larger one.'],
  },
};
