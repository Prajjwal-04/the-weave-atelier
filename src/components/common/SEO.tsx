import React, { createContext, useContext, useEffect } from 'react';

export interface HeadData {
  title: string;
  description: string;
  canonicalUrl: string;
  ogUrl: string;
  ogTitle: string;
  ogDescription: string;
  ogImage: string;
  ogType: 'website' | 'article' | 'product';
  twitterTitle: string;
  twitterDescription: string;
  robots: string;
  jsonLd?: Record<string, any> | Record<string, any>[];
}

export interface SEOProps {
  title?: string;
  description?: string;
  canonicalPath?: string;
  image?: string;
  type?: 'website' | 'article' | 'product';
  ogTitle?: string;
  ogDescription?: string;
  twitterDescription?: string;
  noindex?: boolean;
  robotsContent?: string;
  jsonLd?: Record<string, any> | Record<string, any>[];
}

export const BASE_URL = 'https://www.prasrirugs.com';
const DEFAULT_IMAGE = `${BASE_URL}/images/hero/hero-main.jpg`;
const DEFAULT_TITLE = 'PRASRI RUGS — Artisan Rugs for Architectural Spaces';
const DEFAULT_DESCRIPTION =
  'Contemporary rugs, rooted in Indian craftsmanship. Handcrafted slowly in Bhadohi, India for discerning architectural spaces worldwide. Ready-to-ship collections and bespoke custom sizing.';
const DEFAULT_ROBOTS = 'index, follow, max-image-preview:large, max-snippet:-1, max-video-preview:-1';

export const SEOHeadContext = createContext<{ setHead: (head: HeadData) => void } | null>(null);

export const toAbsoluteUrl = (pathOrUrl: string): string => {
  if (!pathOrUrl) return DEFAULT_IMAGE;
  if (pathOrUrl.startsWith('http://') || pathOrUrl.startsWith('https://')) {
    return pathOrUrl;
  }
  const clean = pathOrUrl.startsWith('/') ? pathOrUrl : `/${pathOrUrl}`;
  return `${BASE_URL}${clean}`;
};

export const buildHeadData = ({
  title,
  description = DEFAULT_DESCRIPTION,
  canonicalPath = '',
  image = DEFAULT_IMAGE,
  type = 'website',
  ogTitle,
  ogDescription,
  twitterDescription,
  noindex = false,
  robotsContent,
  jsonLd,
}: SEOProps): HeadData => {
  const formattedTitle = title
    ? title.includes('PRASRI RUGS')
      ? title
      : `${title} | PRASRI RUGS`
    : DEFAULT_TITLE;

  const cleanPath = canonicalPath.startsWith('/') ? canonicalPath : `/${canonicalPath}`;
  const canonicalUrl = `${BASE_URL}${cleanPath === '/' ? '/' : cleanPath}`;
  const fullImageUrl = toAbsoluteUrl(image);
  const resolvedOgTitle = ogTitle || formattedTitle;
  const resolvedOgDescription = ogDescription || description;
  const resolvedTwitterDescription = twitterDescription || resolvedOgDescription;
  const robots = noindex ? 'noindex, follow' : robotsContent || DEFAULT_ROBOTS;

  return {
    title: formattedTitle,
    description,
    canonicalUrl,
    ogUrl: canonicalUrl,
    ogTitle: resolvedOgTitle,
    ogDescription: resolvedOgDescription,
    ogImage: fullImageUrl,
    ogType: type,
    twitterTitle: resolvedOgTitle,
    twitterDescription: resolvedTwitterDescription,
    robots,
    jsonLd,
  };
};

export const SEO: React.FC<SEOProps> = (props) => {
  const headContext = useContext(SEOHeadContext);
  const head = buildHeadData(props);

  // Register synchronously during SSR render
  if (headContext) {
    headContext.setHead(head);
  }

  useEffect(() => {
    document.title = head.title;

    const setMetaTag = (selector: string, attrName: string, attrVal: string, content: string) => {
      let element = document.querySelector(selector);
      if (!element) {
        element = document.createElement('meta');
        element.setAttribute(attrName, attrVal);
        document.head.appendChild(element);
      }
      element.setAttribute('content', content);
    };

    setMetaTag('meta[name="description"]', 'name', 'description', head.description);
    setMetaTag('meta[name="title"]', 'name', 'title', head.title);
    setMetaTag('meta[name="robots"]', 'name', 'robots', head.robots);
    setMetaTag('meta[name="googlebot"]', 'name', 'googlebot', head.robots);

    let canonicalEl = document.querySelector('link[rel="canonical"]') as HTMLLinkElement | null;
    if (!canonicalEl) {
      canonicalEl = document.createElement('link');
      canonicalEl.setAttribute('rel', 'canonical');
      document.head.appendChild(canonicalEl);
    }
    canonicalEl.setAttribute('href', head.canonicalUrl);

    setMetaTag('meta[property="og:type"]', 'property', 'og:type', head.ogType);
    setMetaTag('meta[property="og:url"]', 'property', 'og:url', head.ogUrl);
    setMetaTag('meta[property="og:title"]', 'property', 'og:title', head.ogTitle);
    setMetaTag('meta[property="og:description"]', 'property', 'og:description', head.ogDescription);
    setMetaTag('meta[property="og:image"]', 'property', 'og:image', head.ogImage);

    setMetaTag('meta[name="twitter:card"]', 'name', 'twitter:card', 'summary_large_image');
    setMetaTag('meta[name="twitter:url"]', 'name', 'twitter:url', head.ogUrl);
    setMetaTag('meta[name="twitter:title"]', 'name', 'twitter:title', head.twitterTitle);
    setMetaTag('meta[name="twitter:description"]', 'name', 'twitter:description', head.twitterDescription);
    setMetaTag('meta[name="twitter:image"]', 'name', 'twitter:image', head.ogImage);

    let scriptTag = document.getElementById('dynamic-page-jsonld') as HTMLScriptElement | null;
    if (head.jsonLd) {
      if (!scriptTag) {
        scriptTag = document.createElement('script');
        scriptTag.id = 'dynamic-page-jsonld';
        scriptTag.type = 'application/ld+json';
        document.head.appendChild(scriptTag);
      }
      scriptTag.textContent = JSON.stringify(head.jsonLd);
    } else if (scriptTag) {
      scriptTag.remove();
    }
  }, [
    head.title,
    head.description,
    head.canonicalUrl,
    head.ogUrl,
    head.ogTitle,
    head.ogDescription,
    head.ogImage,
    head.ogType,
    head.twitterTitle,
    head.twitterDescription,
    head.robots,
    props.jsonLd,
  ]);

  return null;
};

export default SEO;
