import React from 'react';
import { HeroSection } from '../components/home/HeroSection';
import { BrandStatement } from '../components/home/BrandStatement';
import { FeaturedCollection } from '../components/home/FeaturedCollection';
import { ShopByCollection } from '../components/home/ShopByCollection';
import { CraftsmanshipSection } from '../components/home/CraftsmanshipSection';
import { BhadohiNarrative } from '../components/home/BhadohiNarrative';
import { CustomRugsPreview } from '../components/home/CustomRugsPreview';
import { EditorialJournalPreview } from '../components/home/EditorialJournalPreview';
import { TrustBanner } from '../components/home/TrustBanner';
import { useInventory } from '../context/InventoryContext';
import { SEO } from '../components/common/SEO';

export const HomePage: React.FC = () => {
  const { products } = useInventory();

  const organizationJsonLd = {
    '@context': 'https://schema.org',
    '@graph': [
      {
        '@type': 'Organization',
        '@id': 'https://www.prasrirugs.com/#organization',
        name: 'Prasri Rugs',
        url: 'https://www.prasrirugs.com',
        logo: 'https://www.prasrirugs.com/images/prasri-medallion.jpg',
        email: 'prasrirugs@gmail.com',
        address: {
          '@type': 'PostalAddress',
          streetAddress: 'G.T. Road, Gopiganj',
          addressLocality: 'Bhadohi',
          addressRegion: 'Uttar Pradesh',
          postalCode: '221303',
          addressCountry: 'IN',
        },
        sameAs: ['https://instagram.com/prasrirugs'],
        description:
          'Artisan rug atelier based in Bhadohi, India producing contemporary hand-tufted and hand-knotted architectural wool rugs.',
      },
      {
        '@type': 'WebSite',
        '@id': 'https://www.prasrirugs.com/#website',
        url: 'https://www.prasrirugs.com',
        name: 'Prasri Rugs',
        potentialAction: {
          '@type': 'SearchAction',
          target: {
            '@type': 'EntryPoint',
            urlTemplate: 'https://www.prasrirugs.com/shop?search={search_term_string}',
          },
          'query-input': 'required name=search_term_string',
        },
        publisher: {
          '@id': 'https://www.prasrirugs.com/#organization',
        },
      },
    ],
  };

  return (
    <div className="animate-fadeIn">
      <SEO
        title="PRASRI RUGS — Artisan Rugs for Architectural Spaces"
        description="Contemporary rugs, rooted in Indian craftsmanship. Handcrafted slowly in Bhadohi, India for discerning architectural spaces worldwide. Ready-to-ship collections and bespoke custom sizing."
        canonicalPath="/"
        ogTitle="PRASRI RUGS — Artisan Rugs for Architectural Spaces"
        ogDescription="Handcrafted slowly in Bhadohi, India. Designed for contemporary living. Ready-to-ship collections and made-to-order bespoke rugs."
        twitterDescription="Handcrafted in Bhadohi, India. Ready-to-ship collections and made-to-order bespoke rugs."
        jsonLd={organizationJsonLd}
      />
      {/* 1. Hero Section */}
      <HeroSection />

      {/* 2. Brand Statement */}
      <BrandStatement />

      {/* 3. Featured Collection */}
      <FeaturedCollection products={products} />

      {/* 4. Shop by Collection */}
      <ShopByCollection />

      {/* 5. Craftsmanship Section */}
      <CraftsmanshipSection />

      {/* 6. From Bhadohi Story */}
      <BhadohiNarrative />

      {/* 7. Custom Rugs Section */}
      <CustomRugsPreview />

      {/* 9. Editorial / Journal */}
      <EditorialJournalPreview />

      {/* 10. Trust & Authenticity Banner */}
      <TrustBanner />
    </div>
  );
};
