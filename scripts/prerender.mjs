import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { createClient } from '@supabase/supabase-js';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const rootDir = path.resolve(__dirname, '..');
const distDir = path.resolve(rootDir, 'dist');
const serverBundlePath = path.resolve(rootDir, 'dist-server', 'entry-server.js');

const SUPABASE_URL = process.env.VITE_SUPABASE_URL || 'https://femavdznbdfncnajvrye.supabase.co';
const SUPABASE_KEY = process.env.VITE_SUPABASE_ANON_KEY || 'sb_publishable_Z0teG4SUPeiqF_MJR6HpvQ_kEF1pOcu';

const STATIC_ROUTES = [
  '/',
  '/shop',
  '/collections',
  '/custom-rugs',
  '/the-atelier',
  '/about',
  '/craft',
  '/size-guide',
  '/rug-care',
  '/journal',
  '/shipping-returns',
  '/contact',
  '/terms',
  '/privacy',
];

function escapeHtml(value) {
  return String(value || '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

function renderHeadTags(head, routePath) {
  const lines = [
    `<title>${escapeHtml(head.title)}</title>`,
    `<meta name="robots" content="${escapeHtml(head.robots)}" />`,
    `<meta name="googlebot" content="${escapeHtml(head.robots)}" />`,
    `<meta name="title" content="${escapeHtml(head.title)}" />`,
    `<meta name="description" content="${escapeHtml(head.description)}" />`,
  ];

  if (routePath === '/') {
    lines.push(
      `<meta name="keywords" content="handmade rugs, Bhadohi rugs, contemporary rugs, hand-tufted wool rugs, hand-knotted rugs, custom rugs, quiet luxury, Indian craftsmanship, luxury area rugs" />`
    );
  }

  lines.push(
    `<link rel="canonical" href="${escapeHtml(head.canonicalUrl)}" />`,
    `<meta property="og:type" content="${escapeHtml(head.ogType)}" />`,
    `<meta property="og:url" content="${escapeHtml(head.ogUrl)}" />`,
    `<meta property="og:title" content="${escapeHtml(head.ogTitle)}" />`,
    `<meta property="og:description" content="${escapeHtml(head.ogDescription)}" />`,
    `<meta property="og:image" content="${escapeHtml(head.ogImage)}" />`,
    `<meta name="twitter:card" content="summary_large_image" />`,
    `<meta name="twitter:url" content="${escapeHtml(head.ogUrl)}" />`,
    `<meta name="twitter:title" content="${escapeHtml(head.twitterTitle)}" />`,
    `<meta name="twitter:description" content="${escapeHtml(head.twitterDescription)}" />`,
    `<meta name="twitter:image" content="${escapeHtml(head.ogImage)}" />`
  );

  if (routePath === '/') {
    lines.push(`<link rel="preload" as="image" href="/images/hero/hero-main.jpg" fetchpriority="high" />`);
  }

  if (head.jsonLd) {
    const safeJson = JSON.stringify(head.jsonLd).replace(/</g, '\\u003c');
    lines.push(`<script id="dynamic-page-jsonld" type="application/ld+json">${safeJson}</script>`);
  }

  return lines.join('\n  ');
}

async function fetchLiveProducts(fallbackProducts) {
  try {
    const supabase = createClient(SUPABASE_URL, SUPABASE_KEY);
    const { data: dbProducts, error } = await supabase
      .from('products')
      .select(`*, product_images (*), product_variants (*)`)
      .order('created_at', { ascending: false });

    if (error || !dbProducts || dbProducts.length === 0) {
      return fallbackProducts;
    }

    return dbProducts.map((p) => ({
      id: p.id,
      name: p.name,
      slug: p.slug,
      subtitle: p.subtitle || '',
      collection: (p.collection_slug || 'modern-forms').replace(/-/g, ' ').toUpperCase(),
      collectionSlug: p.collection_slug || 'modern-forms',
      technique: p.technique,
      techniqueDescription: p.technique_description || '',
      material: p.material,
      materialComposition: p.material_composition,
      colors: p.colors || [],
      pileHeight: p.pile_height || '',
      knotDensity: p.knot_density,
      origin: p.origin || 'Bhadohi, Uttar Pradesh, India',
      description: p.description,
      designStory: p.design_story || '',
      craftNotes: p.craft_notes || '',
      careSummary: p.care_summary || '',
      featured: p.featured ?? false,
      bestSeller: p.best_seller ?? false,
      isNew: p.is_new ?? false,
      isReadyToShip: p.is_ready_to_ship ?? true,
      images: (p.product_images || [])
        .sort((a, b) => (a.display_order ?? 0) - (b.display_order ?? 0))
        .map((img) => ({
          id: img.id,
          url: img.url,
          alt: img.alt,
          viewType: img.view_type,
          label: img.label,
        })),
      variants: (p.product_variants || [])
        .sort((a, b) => (Number(a.price_usd) || 0) - (Number(b.price_usd) || 0))
        .map((v) => ({
          id: v.id,
          size: v.size,
          dimensionsFt: v.dimensions_ft,
          sku: v.sku,
          priceUSD: Number(v.price_usd),
          inventory: v.inventory,
          isReadyToShip: v.is_ready_to_ship,
          productionTimeWeeks: v.production_time_weeks,
          weightKg: Number(v.weight_kg) || 20,
        })),
    }));
  } catch {
    return fallbackProducts;
  }
}

async function run() {
  const templatePath = path.resolve(distDir, 'index.html');
  const template = fs.readFileSync(templatePath, 'utf-8');

  const { render, PRODUCTS, COLLECTIONS, JOURNAL_ARTICLES } = await import(
    pathToFileURL(serverBundlePath).href
  );

  // Create clean noindex SPA shell for interactive utility routes (/cart, /checkout, /account, /admin, etc.)
  const spaShell = template
    .replace(
      /<!--app-head-->[\s\S]*?<!--\/app-head-->/,
      `<title>PRASRI RUGS</title>\n  <meta name="robots" content="noindex, nofollow" />`
    )
    .replace('<!--app-html-->', '');
  fs.writeFileSync(path.resolve(distDir, 'spa.html'), spaShell, 'utf-8');

  const liveProducts = await fetchLiveProducts(PRODUCTS);

  const routes = [
    ...STATIC_ROUTES,
    ...COLLECTIONS.map((c) => `/collections/${c.slug}`),
    ...liveProducts.map((p) => `/product/${p.slug}`),
    ...JOURNAL_ARTICLES.map((a) => `/journal/${a.slug}`),
  ];

  const seenTitles = new Map();
  const seenDescriptions = new Map();
  const seenCanonicals = new Map();

  for (const routePath of routes) {
    const { html, head } = render(routePath, liveProducts);

    if (!html || html.trim().length < 100) {
      throw new Error(`Pre-render produced empty body for route: ${routePath}`);
    }

    if (seenTitles.has(head.title)) {
      throw new Error(`Duplicate title "${head.title}" on ${routePath} and ${seenTitles.get(head.title)}`);
    }
    seenTitles.set(head.title, routePath);

    if (seenDescriptions.has(head.description)) {
      throw new Error(
        `Duplicate description "${head.description}" on ${routePath} and ${seenDescriptions.get(head.description)}`
      );
    }
    seenDescriptions.set(head.description, routePath);

    if (seenCanonicals.has(head.canonicalUrl)) {
      throw new Error(
        `Duplicate canonical "${head.canonicalUrl}" on ${routePath} and ${seenCanonicals.get(head.canonicalUrl)}`
      );
    }
    seenCanonicals.set(head.canonicalUrl, routePath);

    const headMarkup = renderHeadTags(head, routePath);
    const fullHtml = template
      .replace(/<!--app-head-->[\s\S]*?<!--\/app-head-->/, headMarkup)
      .replace('<!--app-html-->', html);

    const outFile =
      routePath === '/'
        ? path.resolve(distDir, 'index.html')
        : path.resolve(distDir, `${routePath.replace(/^\//, '')}.html`);

    fs.mkdirSync(path.dirname(outFile), { recursive: true });
    fs.writeFileSync(outFile, fullHtml, 'utf-8');
  }

  // Clean up temporary SSR bundle
  fs.rmSync(path.resolve(rootDir, 'dist-server'), { recursive: true, force: true });

  console.log(`Pre-rendered ${routes.length} routes successfully (0 duplicate titles/descriptions/canonicals).`);
}

run().catch((err) => {
  console.error('Pre-render failed:', err);
  process.exit(1);
});
