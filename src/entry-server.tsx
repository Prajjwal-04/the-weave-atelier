import React from 'react';
import { renderToString } from 'react-dom/server';
import { StaticRouter } from 'react-router-dom/server';
import { AppShell } from './App';
import { SEOHeadContext, HeadData, buildHeadData } from './components/common/SEO';
import { PRODUCTS } from './data/products';
import { COLLECTIONS } from './data/collections';
import { JOURNAL_ARTICLES } from './data/journal';
import { Product } from './types';

export { PRODUCTS, COLLECTIONS, JOURNAL_ARTICLES };

export interface RenderResult {
  html: string;
  head: HeadData;
}

export function render(url: string, initialProducts?: Product[]): RenderResult {
  let capturedHead: HeadData | null = null;

  const html = renderToString(
    <SEOHeadContext.Provider
      value={{
        setHead: (head: HeadData) => {
          capturedHead = head;
        },
      }}
    >
      <StaticRouter location={url}>
        <AppShell initialProducts={initialProducts} />
      </StaticRouter>
    </SEOHeadContext.Provider>
  );

  return {
    html,
    head: capturedHead || buildHeadData({ canonicalPath: url }),
  };
}
