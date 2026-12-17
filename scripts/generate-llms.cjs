const fs = require('fs');
const path = require('path');

const BASE_URL = 'https://www.prasrirugs.com';

function loadProductsFromTs() {
  const tsPath = path.resolve(__dirname, '../src/data/products.ts');
  const raw = fs.readFileSync(tsPath, 'utf-8')
    .replace(/^import[^\n]*\n/, '')
    .replace(/export const PRODUCTS[^=]*=\s*/, '')
    .replace(/;\s*$/, '');
  return JSON.parse(raw);
}

function formatColors(colors) {
  if (!Array.isArray(colors) || colors.length === 0) return 'Natural wool tones';
  return colors
    .map((c) => c.trim().replace(/^and\s+/i, '').replace(/\.$/, ''))
    .filter(Boolean)
    .join(', ');
}

function generateLlmsTxt() {
  const products = loadProductsFromTs();

  const lines = [
    '# PRASRI RUGS',
    '',
    '> Independent artisan rug atelier based in Bhadohi, Uttar Pradesh, India, crafting contemporary hand-knotted and hand-tufted wool rugs for architectural spaces worldwide. Ships internationally via insured express air courier with custom bespoke sizing available.',
    '',
    '## Studio & Key Facts',
    '- Website: https://www.prasrirugs.com/',
    '- Origin: G.T. Road, Gopiganj, Bhadohi, Uttar Pradesh 221303, India',
    '- Email: prasrirugs@gmail.com',
    '- Techniques: Hand-Knotted, Hand-Tufted, Flatweave',
    '- Materials: 100% Pure Wool, New Zealand Blended Wool, Indian Blended Wool, Botanical Silk accents, unbleached cotton foundations',
    '- Delivery: Free domestic India courier (2–4 business days); insured international express air shipping (5–7 business days to US, UK, EU; 7–12 days worldwide)',
    '- Returns: 14-day returns on ready-to-ship catalog rugs (buyer covers return shipping)',
    '',
    '## Core Pages',
    `- [Homepage](${BASE_URL}/): Featured rugs, collections, Bhadohi craft story`,
    `- [Shop All Rugs](${BASE_URL}/shop): Complete catalog of ${products.length} contemporary handmade rugs`,
    `- [Curated Collections](${BASE_URL}/collections): Six aesthetic design disciplines`,
    `- [Bespoke Custom Rugs](${BASE_URL}/custom-rugs): Custom sizing, shapes, palettes, and trade commissions`,
    `- [The Atelier](${BASE_URL}/the-atelier): Origin and weaving philosophy in Bhadohi`,
    `- [About Us](${BASE_URL}/about): Independent weaver heritage`,
    `- [The Craft of the Loom](${BASE_URL}/craft): Hand-knotting vs. hand-tufting process`,
    `- [Rug Size Guide](${BASE_URL}/size-guide): Room placement proportions (5x8, 6x9, 8x10, 9x12, custom)`,
    `- [Rug Care Guide](${BASE_URL}/rug-care): Vacuuming, spill response, shedding, and storage`,
    `- [The Journal & FAQ](${BASE_URL}/journal): Essays on rug craft, sizing, and FAQs`,
    `- [Shipping & Returns](${BASE_URL}/shipping-returns): Worldwide air freight transit & customs guide`,
    `- [Contact Studio](${BASE_URL}/contact): Direct concierge and trade inquiries`,
    '',
    '## Collections (6)',
    `- [Modern Forms](${BASE_URL}/collections/modern-forms): Fluid lines, architectural minimalism, hand-tufted and hand-knotted`,
    `- [Quiet Neutrals](${BASE_URL}/collections/quiet-neutrals): Un-dyed wools, warm ivory, soft bone, oatmeal, and parchment`,
    `- [Botanical Studies](${BASE_URL}/collections/botanical-studies): Nature-inspired Gangetic flora motifs`,
    `- [Texture & Sculpture](${BASE_URL}/collections/texture-sculpture): High-low carved channels and dimensional relief piles`,
    `- [Heritage Reimagined](${BASE_URL}/collections/heritage-reimagined): Traditional Indian weaving motifs filtered through modern restraint`,
    `- [Hand-Knotted Collection](${BASE_URL}/collections/hand-knotted-collection): Heirloom rugs knotted individually on vertical timber looms`,
    '',
    `## Handcrafted Rugs (${products.length})`,
  ];

  for (const p of products) {
    const palette = formatColors(p.colors);
    const startingPrice = p.variants?.[0]?.priceUSD ? `From $${p.variants[0].priceUSD} USD` : 'Made to order';
    lines.push(
      `- [${p.name}](${BASE_URL}/product/${p.slug}): ${p.technique} · ${p.materialComposition || p.material} · ${palette} · ${startingPrice}`
    );
  }

  lines.push(
    '',
    '## Editorial Journal',
    `- [Hand-Knotted vs. Hand-Tufted Rugs](${BASE_URL}/journal/hand-knotted-vs-hand-tufted-rugs)`,
    `- [The Story of Bhadohi Carpet Making](${BASE_URL}/journal/the-story-of-bhadohi-carpet-making)`,
    `- [Architect's Guide to Rug Sizing](${BASE_URL}/journal/choosing-the-right-rug-size-architects-guide)`,
    ''
  );

  const outPath = path.resolve(__dirname, '../public/llms.txt');
  fs.writeFileSync(outPath, lines.join('\n'), 'utf-8');
  console.log(`Generated ${outPath} with ${products.length} products.`);
}

generateLlmsTxt();
