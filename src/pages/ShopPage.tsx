import React, { useState, useMemo, useEffect, useRef } from 'react';
import { useSearchParams, useNavigate } from 'react-router-dom';
import { Filter, X, ChevronDown, SlidersHorizontal, ChevronLeft, ChevronRight, LayoutGrid, Square } from 'lucide-react';
import { COLLECTIONS } from '../data/collections';
import { Product, Technique, Material } from '../types';
import { ProductCard } from '../components/product/ProductCard';
import { QuickViewModal } from '../components/product/QuickViewModal';
import { CustomSizeModal } from '../components/product/CustomSizeModal';
import { useCurrency } from '../context/CurrencyContext';
import { useInventory } from '../context/InventoryContext';
import { SEO } from '../components/common/SEO';

export const ShopPage: React.FC = () => {
  const navigate = useNavigate();
  const [searchParams, setSearchParams] = useSearchParams();
  const { formatPrice } = useCurrency();
  const { products } = useInventory();

  // Search parameter defaults
  const initialCollection = searchParams.get('collection') || 'all';
  const initialAvailability = searchParams.get('availability') || 'all';
  const searchQuery = searchParams.get('search') || '';

  // Pagination Configuration (24 rugs per page so all designs display)
  const ITEMS_PER_PAGE = 24;
  const [currentPage, setCurrentPage] = useState(1);
  const catalogTopRef = useRef<HTMLDivElement>(null);

  // Filter States
  const [selectedCollection, setSelectedCollection] = useState<string>(initialCollection);
  const [selectedTechnique, setSelectedTechnique] = useState<string>('all');
  const [selectedMaterial, setSelectedMaterial] = useState<string>('all');
  const [selectedColor, setSelectedColor] = useState<string>('all');
  const [selectedSize, setSelectedSize] = useState<string>('all');
  const [selectedAvailability, setSelectedAvailability] = useState<string>(initialAvailability);
  const [sortBy, setSortBy] = useState<string>('featured');
  const [mobileFilterOpen, setMobileFilterOpen] = useState(false);
  const [mobileColumns, setMobileColumns] = useState<1 | 2>(2);

  // Lock body scroll on mobile filter drawer
  useEffect(() => {
    if (mobileFilterOpen) {
      document.body.style.overflow = 'hidden';
    } else {
      document.body.style.overflow = 'unset';
    }
    return () => {
      document.body.style.overflow = 'unset';
    };
  }, [mobileFilterOpen]);

  // Modals
  const [quickViewProduct, setQuickViewProduct] = useState<Product | null>(null);
  const [customSizeProduct, setCustomSizeProduct] = useState<Product | null>(null);

  // Unique lists for filter options
  const techniques = ['all', 'Hand-Tufted', 'Hand-Knotted', 'Flatweave'];
  const materials = ['all', 'Blended Wool', '100% Pure Wool', 'Wool & Botanical Silk', 'New Zealand Wool & Viscose'];
  const colors = ['all', 'Warm Ivory', 'Parchment', 'Oatmeal', 'Cream', 'Muted Taupe', 'Charcoal', 'Muted Terracotta'];
  const sizes = ['all', "5' × 8'", "6' × 9'", "8' × 10'", "9' × 12'", "10' × 14'", "2.5' × 10'"];

  // Filter and Sort Logic
  const filteredProducts = useMemo(() => {
    return products.filter((product) => {
      // Search query
      if (searchQuery) {
        const q = searchQuery.toLowerCase();
        const matchName = product.name.toLowerCase().includes(q);
        const matchCol = product.collection.toLowerCase().includes(q);
        const matchTech = product.technique.toLowerCase().includes(q);
        const matchMat = product.material.toLowerCase().includes(q);
        if (!matchName && !matchCol && !matchTech && !matchMat) return false;
      }

      // Collection
      if (selectedCollection !== 'all' && product.collectionSlug !== selectedCollection) {
        return false;
      }

      // Technique
      if (selectedTechnique !== 'all' && product.technique !== selectedTechnique) {
        return false;
      }

      // Material
      if (selectedMaterial !== 'all' && product.material !== selectedMaterial) {
        return false;
      }

      // Color
      if (selectedColor !== 'all' && !product.colors.some((c) => c.toLowerCase().includes(selectedColor.toLowerCase()))) {
        return false;
      }

      // Availability
      if (selectedAvailability === 'ready-to-ship' && !product.isReadyToShip) {
        return false;
      }
      if (selectedAvailability === 'made-to-order' && product.isReadyToShip) {
        return false;
      }

      // Size
      if (selectedSize !== 'all') {
        const cleanSelected = selectedSize.replace(/×/g, 'x').replace(/['"]/g, '').toLowerCase().trim();
        const matchesSize = product.variants.some((v) => {
          const cleanDim = (v.dimensionsFt || v.size || '').replace(/×/g, 'x').replace(/['"]/g, '').toLowerCase();
          return cleanDim.includes(cleanSelected);
        });
        if (!matchesSize) return false;
      }

      return true;
    }).sort((a, b) => {
      const priceA = a.variants[0]?.priceUSD || 0;
      const priceB = b.variants[0]?.priceUSD || 0;

      if (sortBy === 'price-asc') return priceA - priceB;
      if (sortBy === 'price-desc') return priceB - priceA;
      if (sortBy === 'newest') return (b.isNew ? 1 : 0) - (a.isNew ? 1 : 0);
      if (sortBy === 'best-selling') return (b.bestSeller ? 1 : 0) - (a.bestSeller ? 1 : 0);
      return (b.featured ? 1 : 0) - (a.featured ? 1 : 0);
    });
  }, [
    searchQuery,
    selectedCollection,
    selectedTechnique,
    selectedMaterial,
    selectedColor,
    selectedSize,
    selectedAvailability,
    sortBy,
    products,
  ]);

  // Reset pagination to page 1 whenever any filter changes
  useEffect(() => {
    setCurrentPage(1);
  }, [
    searchQuery,
    selectedCollection,
    selectedTechnique,
    selectedMaterial,
    selectedColor,
    selectedSize,
    selectedAvailability,
    sortBy,
  ]);

  const totalPages = Math.max(1, Math.ceil(filteredProducts.length / ITEMS_PER_PAGE));

  const paginatedProducts = useMemo(() => {
    const startIndex = (currentPage - 1) * ITEMS_PER_PAGE;
    return filteredProducts.slice(startIndex, startIndex + ITEMS_PER_PAGE);
  }, [filteredProducts, currentPage]);

  const handlePageChange = (newPage: number) => {
    const targetPage = Math.max(1, Math.min(newPage, totalPages));
    setCurrentPage(targetPage);
    if (catalogTopRef.current) {
      catalogTopRef.current.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  };

  const clearAllFilters = () => {
    setSelectedCollection('all');
    setSelectedTechnique('all');
    setSelectedMaterial('all');
    setSelectedColor('all');
    setSelectedSize('all');
    setSelectedAvailability('all');
    setSortBy('featured');
    setCurrentPage(1);
    setSearchParams({});
  };

  const hasActiveFilters =
    selectedCollection !== 'all' ||
    selectedTechnique !== 'all' ||
    selectedMaterial !== 'all' ||
    selectedColor !== 'all' ||
    selectedSize !== 'all' ||
    selectedAvailability !== 'all' ||
    !!searchQuery;

  // Dynamic SEO Title, Description, and Canonical URL
  const { seoTitle, seoDescription, seoCanonical } = useMemo(() => {
    if (searchQuery) {
      return {
        seoTitle: `Search: "${searchQuery}" — Contemporary Rug Catalog`,
        seoDescription: `Browse artisan handcrafted rugs matching "${searchQuery}". Handcrafted in Bhadohi, India with bespoke custom sizing.`,
        seoCanonical: '/shop',
      };
    }
    if (selectedCollection !== 'all') {
      const colObj = COLLECTIONS.find((c) => c.slug === selectedCollection);
      const name = colObj ? colObj.name : selectedCollection.replace(/-/g, ' ');
      return {
        seoTitle: `${name} Rugs Collection — Handcrafted Contemporary Works`,
        seoDescription: colObj?.description || `Explore our ${name} collection of contemporary handmade rugs woven slowly in Bhadohi, India.`,
        seoCanonical: `/collections/${selectedCollection}`,
      };
    }
    if (selectedTechnique !== 'all') {
      return {
        seoTitle: `Handmade ${selectedTechnique} Rugs — Contemporary Works`,
        seoDescription: `Discover our collection of ${selectedTechnique.toLowerCase()} rugs woven from pure and blended wools in Bhadohi, India. Ready to ship and bespoke custom sizing.`,
        seoCanonical: '/shop',
      };
    }
    if (selectedAvailability === 'ready-to-ship') {
      return {
        seoTitle: 'Ready-to-Ship Contemporary Rugs — In-Stock Handcrafted Works',
        seoDescription: 'Shop our curated gallery of in-stock contemporary wool rugs ready to dispatch immediately from our Bhadohi atelier with worldwide insured express shipping.',
        seoCanonical: '/shop',
      };
    }
    return {
      seoTitle: 'Shop Contemporary Handmade Rugs | PRASRI RUGS',
      seoDescription: 'Browse 24 hand-knotted and hand-tufted wool rugs crafted in Bhadohi, India across warm ivory, oatmeal, sage, terracotta, and indigo palettes. Ready to ship worldwide or made to custom size.',
      seoCanonical: '/shop',
    };
  }, [searchQuery, selectedCollection, selectedTechnique, selectedAvailability]);

  const shopJsonLd = useMemo(() => {
    if (hasActiveFilters) return undefined;
    return {
      '@context': 'https://schema.org',
      '@type': 'CollectionPage',
      name: 'Shop Contemporary Handmade Rugs — Prasri Rugs',
      url: 'https://www.prasrirugs.com/shop',
      mainEntity: {
        '@type': 'ItemList',
        numberOfItems: filteredProducts.length,
        itemListElement: filteredProducts.map((p, idx) => ({
          '@type': 'ListItem',
          position: idx + 1,
          url: `https://www.prasrirugs.com/product/${p.slug}`,
          name: p.name,
        })),
      },
    };
  }, [hasActiveFilters, filteredProducts]);

  return (
    <div className="pt-20 sm:pt-24 pb-20 bg-atelier-ivory min-h-screen">
      <SEO
        title={seoTitle}
        description={seoDescription}
        canonicalPath={seoCanonical}
        jsonLd={shopJsonLd}
      />
      <div ref={catalogTopRef} className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Page Header */}
        <div className="border-b border-atelier-parchment pb-8 mb-8">
          <div className="text-[10px] sm:text-[11px] tracking-[0.3em] uppercase font-medium mb-2 flex items-center space-x-2">
            <span className="text-atelier-agedgold">COMPLETE CATALOG</span>
            <span className="text-atelier-taupe/40">·</span>
            <span className="text-atelier-taupe">CATALOG & ARCHIVE</span>
          </div>
          <div className="flex flex-col md:flex-row md:items-end justify-between space-y-4 md:space-y-0">
            <div>
              <h1 className="font-serif text-3xl sm:text-5xl text-atelier-softblack font-light tracking-tight">
                Handmade <span className="italic font-normal text-atelier-agedgold">Rugs</span>
              </h1>
              <p className="text-xs sm:text-sm text-atelier-charcoal font-light mt-2 max-w-xl">
                Every piece is individually handcrafted in Bhadohi, India using pure and blended wools, traditional timber looms, and artisan hand-shearing.
              </p>
            </div>

            {/* Availability Tabs */}
            <div className="flex flex-wrap items-center gap-1.5 sm:gap-2 text-xs">
              <button
                onClick={() => setSelectedAvailability('all')}
                className={`px-3 py-1.5 border transition-colors ${
                  selectedAvailability === 'all'
                    ? 'bg-atelier-softblack text-atelier-parchment border-atelier-softblack'
                    : 'bg-atelier-cream border-atelier-parchment text-atelier-charcoal hover:border-atelier-taupe'
                }`}
              >
                All Works ({products.length})
              </button>
              <button
                onClick={() => setSelectedAvailability('ready-to-ship')}
                className={`px-3 py-1.5 border transition-colors ${
                  selectedAvailability === 'ready-to-ship'
                    ? 'bg-atelier-softblack text-atelier-parchment border-atelier-softblack'
                    : 'bg-atelier-cream border-atelier-parchment text-atelier-charcoal hover:border-atelier-taupe'
                }`}
              >
                Ready to Ship
              </button>
              <button
                onClick={() => setSelectedAvailability('made-to-order')}
                className={`px-3 py-1.5 border transition-colors ${
                  selectedAvailability === 'made-to-order'
                    ? 'bg-atelier-softblack text-atelier-parchment border-atelier-softblack'
                    : 'bg-atelier-cream border-atelier-parchment text-atelier-charcoal hover:border-atelier-taupe'
                }`}
              >
                Made to Order
              </button>
            </div>
          </div>
        </div>

        {/* Filter and Sort Control Bar */}
        <div className="flex flex-wrap items-center justify-between gap-4 py-4 border-b border-atelier-parchment/80 mb-8 text-xs">
          {/* Mobile Filter Trigger */}
          <button
            onClick={() => setMobileFilterOpen(true)}
            className="md:hidden flex items-center px-4 py-2 bg-atelier-cream border border-atelier-parchment text-atelier-charcoal"
          >
            <SlidersHorizontal size={14} className="mr-2" />
            <span>Filters ({hasActiveFilters ? 'Active' : 'All'})</span>
          </button>

          {/* Desktop Filter Dropdowns */}
          <div className="hidden md:flex flex-wrap items-center gap-3">
            {/* Collection Filter */}
            <select
              value={selectedCollection}
              onChange={(e) => setSelectedCollection(e.target.value)}
              className="bg-atelier-cream border border-atelier-parchment text-xs text-atelier-charcoal py-2 px-3 focus:outline-none rounded"
            >
              <option value="all">All Collections</option>
              {COLLECTIONS.map((c) => (
                <option key={c.slug} value={c.slug}>
                  {c.name}
                </option>
              ))}
            </select>

            {/* Technique Filter */}
            <select
              value={selectedTechnique}
              onChange={(e) => setSelectedTechnique(e.target.value)}
              className="bg-atelier-cream border border-atelier-parchment text-xs text-atelier-charcoal py-2 px-3 focus:outline-none rounded"
            >
              <option value="all">All Techniques</option>
              {techniques.filter((t) => t !== 'all').map((t) => (
                <option key={t} value={t}>
                  {t}
                </option>
              ))}
            </select>

            {/* Material Filter */}
            <select
              value={selectedMaterial}
              onChange={(e) => setSelectedMaterial(e.target.value)}
              className="bg-atelier-cream border border-atelier-parchment text-xs text-atelier-charcoal py-2 px-3 focus:outline-none rounded"
            >
              <option value="all">All Materials</option>
              {materials.filter((m) => m !== 'all').map((m) => (
                <option key={m} value={m}>
                  {m}
                </option>
              ))}
            </select>

            {/* Size Filter */}
            <select
              value={selectedSize}
              onChange={(e) => setSelectedSize(e.target.value)}
              className="bg-atelier-cream border border-atelier-parchment text-xs text-atelier-charcoal py-2 px-3 focus:outline-none rounded"
            >
              <option value="all">All Sizes</option>
              {sizes.filter((s) => s !== 'all').map((s) => (
                <option key={s} value={s}>
                  {s}
                </option>
              ))}
            </select>

            {/* Clear All */}
            {hasActiveFilters && (
              <button
                onClick={clearAllFilters}
                className="text-atelier-taupe hover:text-atelier-softblack underline px-2 transition-colors flex items-center"
              >
                <X size={12} className="mr-1" />
                <span>Reset Filters</span>
              </button>
            )}
          </div>

          {/* Sort Dropdown, View Toggle & Product Counter */}
          <div className="flex items-center space-x-2 sm:space-x-4 ml-auto">
            {/* Mobile View Toggle (1 col vs 2 col) */}
            <div className="flex sm:hidden items-center border border-atelier-parchment bg-atelier-cream p-0.5 rounded">
              <button
                type="button"
                onClick={() => setMobileColumns(1)}
                className={`p-1.5 transition-colors rounded-xs ${
                  mobileColumns === 1
                    ? 'bg-atelier-softblack text-atelier-parchment'
                    : 'text-atelier-taupe hover:text-atelier-softblack'
                }`}
                aria-label="Single column view"
              >
                <Square size={13} />
              </button>
              <button
                type="button"
                onClick={() => setMobileColumns(2)}
                className={`p-1.5 transition-colors rounded-xs ${
                  mobileColumns === 2
                    ? 'bg-atelier-softblack text-atelier-parchment'
                    : 'text-atelier-taupe hover:text-atelier-softblack'
                }`}
                aria-label="Two column view"
              >
                <LayoutGrid size={13} />
              </button>
            </div>

            <span className="text-atelier-taupe text-[11px] font-mono hidden xs:inline">
              {filteredProducts.length} {filteredProducts.length === 1 ? 'Design' : 'Designs'}
            </span>

            <div className="flex items-center space-x-1.5">
              <span className="text-atelier-taupe text-[11px] uppercase tracking-wider hidden sm:inline">
                Sort:
              </span>
              <select
                value={sortBy}
                onChange={(e) => setSortBy(e.target.value)}
                className="bg-atelier-cream border border-atelier-parchment text-xs text-atelier-charcoal py-2 px-2.5 sm:px-3 focus:outline-none rounded"
              >
                <option value="featured">Featured Atelier</option>
                <option value="newest">Newest Releases</option>
                <option value="best-selling">Best Selling</option>
                <option value="price-asc">Price: Low to High</option>
                <option value="price-desc">Price: High to Low</option>
              </select>
            </div>
          </div>
        </div>

        {/* Active Filter Chips */}
        {hasActiveFilters && (
          <div className="flex flex-wrap items-center gap-2 mb-8">
            <span className="text-[10px] tracking-wider uppercase text-atelier-taupe font-medium mr-1">
              Active:
            </span>
            {searchQuery && (
              <span className="inline-flex items-center bg-atelier-cream border border-atelier-parchment px-2.5 py-1 text-xs text-atelier-charcoal rounded">
                Search: "{searchQuery}"
                <button onClick={() => setSearchParams({})} className="ml-1.5 hover:text-black">
                  <X size={12} />
                </button>
              </span>
            )}
            {selectedCollection !== 'all' && (
              <span className="inline-flex items-center bg-atelier-cream border border-atelier-parchment px-2.5 py-1 text-xs text-atelier-charcoal rounded">
                Collection: {COLLECTIONS.find((c) => c.slug === selectedCollection)?.name}
                <button onClick={() => setSelectedCollection('all')} className="ml-1.5 hover:text-black">
                  <X size={12} />
                </button>
              </span>
            )}
            {selectedTechnique !== 'all' && (
              <span className="inline-flex items-center bg-atelier-cream border border-atelier-parchment px-2.5 py-1 text-xs text-atelier-charcoal rounded">
                Technique: {selectedTechnique}
                <button onClick={() => setSelectedTechnique('all')} className="ml-1.5 hover:text-black">
                  <X size={12} />
                </button>
              </span>
            )}
            {selectedMaterial !== 'all' && (
              <span className="inline-flex items-center bg-atelier-cream border border-atelier-parchment px-2.5 py-1 text-xs text-atelier-charcoal rounded">
                Material: {selectedMaterial}
                <button onClick={() => setSelectedMaterial('all')} className="ml-1.5 hover:text-black">
                  <X size={12} />
                </button>
              </span>
            )}
            {selectedSize !== 'all' && (
              <span className="inline-flex items-center bg-atelier-cream border border-atelier-parchment px-2.5 py-1 text-xs text-atelier-charcoal rounded">
                Size: {selectedSize}
                <button onClick={() => setSelectedSize('all')} className="ml-1.5 hover:text-black">
                  <X size={12} />
                </button>
              </span>
            )}
          </div>
        )}

        {/* Product Catalog Grid */}
        {filteredProducts.length === 0 ? (
          <div className="py-24 text-center space-y-4 bg-atelier-cream/50 border border-atelier-parchment">
            <h3 className="font-serif text-2xl text-atelier-softblack">No rugs match your selection</h3>
            <p className="text-xs text-atelier-charcoal max-w-sm mx-auto font-light">
              Try adjusting your filter criteria or request a bespoke rug tailored to your exact palette and dimensions.
            </p>
            <button
              onClick={clearAllFilters}
              className="px-6 py-2.5 bg-atelier-softblack text-atelier-parchment text-xs tracking-widest uppercase hover:bg-atelier-darkbrown transition-colors"
            >
              Reset All Filters
            </button>
          </div>
        ) : (
          <div className="space-y-12">
            <div className={`grid gap-x-4 sm:gap-x-8 gap-y-8 sm:gap-y-12 ${
              mobileColumns === 1
                ? 'grid-cols-1 sm:grid-cols-2 lg:grid-cols-3'
                : 'grid-cols-2 sm:grid-cols-2 lg:grid-cols-3'
            }`}>
              {paginatedProducts.map((product) => (
                <ProductCard
                  key={product.id}
                  product={product}
                  onQuickView={(p) => navigate(`/product/${p.slug}`)}
                />
              ))}
            </div>

            {/* Pagination Controls */}
            <div className="pt-8 border-t border-atelier-parchment flex flex-col sm:flex-row items-center justify-between gap-4">
              <div className="text-xs text-atelier-taupe font-mono">
                Showing{' '}
                <span className="font-semibold text-atelier-softblack">
                  {filteredProducts.length === 0 ? 0 : (currentPage - 1) * ITEMS_PER_PAGE + 1}
                </span>
                –
                <span className="font-semibold text-atelier-softblack">
                  {Math.min(currentPage * ITEMS_PER_PAGE, filteredProducts.length)}
                </span>{' '}
                of <span className="font-semibold text-atelier-softblack">{filteredProducts.length}</span> pieces
                {filteredProducts.length > ITEMS_PER_PAGE && ` · ${ITEMS_PER_PAGE} pieces per page`}
              </div>

              {totalPages > 1 && (
                <div className="flex items-center space-x-1.5">
                  <button
                    onClick={() => handlePageChange(currentPage - 1)}
                    disabled={currentPage === 1}
                    className="p-2 border border-atelier-parchment text-atelier-softblack hover:bg-atelier-parchment/60 disabled:opacity-30 disabled:pointer-events-none transition-colors"
                    aria-label="Previous page"
                  >
                    <ChevronLeft size={15} />
                  </button>

                  {Array.from({ length: totalPages }, (_, i) => i + 1).map((pageNum) => (
                    <button
                      key={pageNum}
                      onClick={() => handlePageChange(pageNum)}
                      className={`w-9 h-9 text-xs font-mono transition-colors ${
                        currentPage === pageNum
                          ? 'bg-atelier-softblack text-atelier-parchment font-medium'
                          : 'border border-atelier-parchment text-atelier-softblack hover:bg-atelier-parchment/60'
                      }`}
                    >
                      {pageNum}
                    </button>
                  ))}

                  <button
                    onClick={() => handlePageChange(currentPage + 1)}
                    disabled={currentPage === totalPages}
                    className="p-2 border border-atelier-parchment text-atelier-softblack hover:bg-atelier-parchment/60 disabled:opacity-30 disabled:pointer-events-none transition-colors"
                    aria-label="Next page"
                  >
                    <ChevronRight size={15} />
                  </button>
                </div>
              )}
            </div>
          </div>
        )}

        {/* Bespoke Size Callout Box */}
        <div className="mt-20 p-8 sm:p-12 bg-atelier-cream border border-atelier-parchment flex flex-col md:flex-row items-center justify-between space-y-6 md:space-y-0">
          <div className="space-y-2 max-w-xl text-center md:text-left">
            <div className="text-[10px] tracking-widest uppercase text-atelier-taupe font-medium">
              Architectural Bespoke Atelier
            </div>
            <h3 className="font-serif text-2xl sm:text-3xl text-atelier-softblack font-normal">
              Looking for a specific dimension or custom colorway?
            </h3>
            <p className="text-xs text-atelier-charcoal font-light leading-relaxed">
              Every rug in our catalog can be handcrafted to order in custom sizes, shapes, or materials with complimentary digital renderings before loom setup.
            </p>
          </div>

          <button
            onClick={() => setCustomSizeProduct(products[0] || null)}
            className="px-8 py-3.5 bg-atelier-softblack text-atelier-parchment text-xs tracking-widest uppercase hover:bg-atelier-darkbrown transition-colors font-medium whitespace-nowrap"
          >
            Request Custom Size
          </button>
        </div>
      </div>

      {/* Mobile & Tablet Filter Drawer */}
      {mobileFilterOpen && (
        <div className="fixed inset-0 z-50 md:hidden animate-fadeIn">
          {/* Backdrop */}
          <div
            onClick={() => setMobileFilterOpen(false)}
            className="fixed inset-0 bg-atelier-softblack/60 backdrop-blur-sm transition-opacity"
          />

          {/* Drawer Slide-in */}
          <div className="fixed inset-y-0 right-0 max-w-full flex pl-6 sm:pl-10">
            <div className="w-screen max-w-md bg-atelier-ivory border-l border-atelier-parchment shadow-drawer flex flex-col animate-slideRight">
              {/* Header */}
              <div className="p-5 border-b border-atelier-parchment bg-atelier-cream/60 flex items-center justify-between flex-shrink-0">
                <div className="space-y-0.5">
                  <div className="flex items-center space-x-2">
                    <SlidersHorizontal size={15} className="text-atelier-agedgold" />
                    <h3 className="font-serif text-lg tracking-wide text-atelier-softblack font-medium">
                      Filter Catalog
                    </h3>
                  </div>
                  <p className="text-[10px] text-atelier-taupe font-mono">
                    {filteredProducts.length} {filteredProducts.length === 1 ? 'rug matches' : 'rugs match'} criteria
                  </p>
                </div>
                <button
                  onClick={() => setMobileFilterOpen(false)}
                  className="p-1.5 text-atelier-charcoal hover:text-atelier-softblack rounded-full hover:bg-atelier-parchment/60 transition-colors"
                  aria-label="Close filters"
                >
                  <X size={18} strokeWidth={1.5} />
                </button>
              </div>

              {/* Scrollable Filter Options */}
              <div className="flex-1 overflow-y-auto p-5 space-y-6">
                {/* 1. Sort By */}
                <div className="space-y-2">
                  <label className="text-[10px] tracking-widest uppercase font-mono text-atelier-taupe font-semibold block">
                    Sort Order
                  </label>
                  <select
                    value={sortBy}
                    onChange={(e) => setSortBy(e.target.value)}
                    className="w-full bg-atelier-cream border border-atelier-parchment text-xs text-atelier-softblack py-2.5 px-3 focus:outline-none"
                  >
                    <option value="featured">Featured Atelier Pieces</option>
                    <option value="newest">Newest Releases</option>
                    <option value="best-selling">Best Selling</option>
                    <option value="price-asc">Price: Low to High</option>
                    <option value="price-desc">Price: High to Low</option>
                  </select>
                </div>

                {/* 2. Availability */}
                <div className="space-y-2 pt-2 border-t border-atelier-parchment/60">
                  <label className="text-[10px] tracking-widest uppercase font-mono text-atelier-taupe font-semibold block">
                    Availability
                  </label>
                  <div className="grid grid-cols-3 gap-2 text-xs">
                    {[
                      { id: 'all', label: 'All Works' },
                      { id: 'ready-to-ship', label: 'Ready to Ship' },
                      { id: 'made-to-order', label: 'Made to Order' },
                    ].map((opt) => (
                      <button
                        key={opt.id}
                        type="button"
                        onClick={() => setSelectedAvailability(opt.id)}
                        className={`py-2 px-2 text-center border text-[11px] transition-colors ${
                          selectedAvailability === opt.id
                            ? 'bg-atelier-softblack text-atelier-parchment border-atelier-softblack font-medium'
                            : 'bg-atelier-cream border-atelier-parchment text-atelier-charcoal hover:border-atelier-taupe'
                        }`}
                      >
                        {opt.label}
                      </button>
                    ))}
                  </div>
                </div>

                {/* 3. Collection */}
                <div className="space-y-2 pt-2 border-t border-atelier-parchment/60">
                  <div className="flex items-center justify-between">
                    <label className="text-[10px] tracking-widest uppercase font-mono text-atelier-taupe font-semibold">
                      Collection
                    </label>
                    {selectedCollection !== 'all' && (
                      <button
                        onClick={() => setSelectedCollection('all')}
                        className="text-[10px] text-atelier-taupe hover:text-black underline"
                      >
                        Reset
                      </button>
                    )}
                  </div>
                  <div className="flex flex-wrap gap-1.5">
                    <button
                      type="button"
                      onClick={() => setSelectedCollection('all')}
                      className={`px-3 py-1.5 text-xs border rounded-xs transition-colors ${
                        selectedCollection === 'all'
                          ? 'bg-atelier-softblack text-atelier-parchment border-atelier-softblack font-medium'
                          : 'bg-atelier-cream border-atelier-parchment text-atelier-charcoal hover:border-atelier-taupe'
                      }`}
                    >
                      All
                    </button>
                    {COLLECTIONS.map((c) => (
                      <button
                        key={c.slug}
                        type="button"
                        onClick={() => setSelectedCollection(c.slug)}
                        className={`px-3 py-1.5 text-xs border rounded-xs transition-colors ${
                          selectedCollection === c.slug
                            ? 'bg-atelier-softblack text-atelier-parchment border-atelier-softblack font-medium'
                            : 'bg-atelier-cream border-atelier-parchment text-atelier-charcoal hover:border-atelier-taupe'
                        }`}
                      >
                        {c.name}
                      </button>
                    ))}
                  </div>
                </div>

                {/* 4. Technique */}
                <div className="space-y-2 pt-2 border-t border-atelier-parchment/60">
                  <div className="flex items-center justify-between">
                    <label className="text-[10px] tracking-widest uppercase font-mono text-atelier-taupe font-semibold">
                      Loom Technique
                    </label>
                    {selectedTechnique !== 'all' && (
                      <button
                        onClick={() => setSelectedTechnique('all')}
                        className="text-[10px] text-atelier-taupe hover:text-black underline"
                      >
                        Reset
                      </button>
                    )}
                  </div>
                  <div className="flex flex-wrap gap-1.5">
                    {techniques.map((t) => (
                      <button
                        key={t}
                        type="button"
                        onClick={() => setSelectedTechnique(t)}
                        className={`px-3 py-1.5 text-xs border rounded-xs transition-colors ${
                          selectedTechnique === t
                            ? 'bg-atelier-softblack text-atelier-parchment border-atelier-softblack font-medium'
                            : 'bg-atelier-cream border-atelier-parchment text-atelier-charcoal hover:border-atelier-taupe'
                        }`}
                      >
                        {t === 'all' ? 'All Techniques' : t}
                      </button>
                    ))}
                  </div>
                </div>

                {/* 5. Material */}
                <div className="space-y-2 pt-2 border-t border-atelier-parchment/60">
                  <div className="flex items-center justify-between">
                    <label className="text-[10px] tracking-widest uppercase font-mono text-atelier-taupe font-semibold">
                      Material
                    </label>
                    {selectedMaterial !== 'all' && (
                      <button
                        onClick={() => setSelectedMaterial('all')}
                        className="text-[10px] text-atelier-taupe hover:text-black underline"
                      >
                        Reset
                      </button>
                    )}
                  </div>
                  <div className="flex flex-wrap gap-1.5">
                    {materials.map((m) => (
                      <button
                        key={m}
                        type="button"
                        onClick={() => setSelectedMaterial(m)}
                        className={`px-2.5 py-1.5 text-xs border rounded-xs transition-colors text-left ${
                          selectedMaterial === m
                            ? 'bg-atelier-softblack text-atelier-parchment border-atelier-softblack font-medium'
                            : 'bg-atelier-cream border-atelier-parchment text-atelier-charcoal hover:border-atelier-taupe'
                        }`}
                      >
                        {m === 'all' ? 'All Materials' : m}
                      </button>
                    ))}
                  </div>
                </div>

                {/* 6. Size */}
                <div className="space-y-2 pt-2 border-t border-atelier-parchment/60">
                  <div className="flex items-center justify-between">
                    <label className="text-[10px] tracking-widest uppercase font-mono text-atelier-taupe font-semibold">
                      Dimensions
                    </label>
                    {selectedSize !== 'all' && (
                      <button
                        onClick={() => setSelectedSize('all')}
                        className="text-[10px] text-atelier-taupe hover:text-black underline"
                      >
                        Reset
                      </button>
                    )}
                  </div>
                  <div className="grid grid-cols-3 gap-2">
                    {sizes.map((s) => (
                      <button
                        key={s}
                        type="button"
                        onClick={() => setSelectedSize(s)}
                        className={`py-2 px-1 text-center font-mono text-xs border rounded-xs transition-colors ${
                          selectedSize === s
                            ? 'bg-atelier-softblack text-atelier-parchment border-atelier-softblack font-medium'
                            : 'bg-atelier-cream border-atelier-parchment text-atelier-charcoal hover:border-atelier-taupe'
                        }`}
                      >
                        {s === 'all' ? 'All Sizes' : s}
                      </button>
                    ))}
                  </div>
                </div>
              </div>

              {/* Bottom Actions */}
              <div className="p-4 pb-[max(1.25rem,env(safe-area-inset-bottom))] bg-atelier-cream border-t border-atelier-parchment flex items-center gap-3 flex-shrink-0">
                {hasActiveFilters && (
                  <button
                    type="button"
                    onClick={clearAllFilters}
                    className="py-3 px-4 text-xs font-mono uppercase tracking-wider text-atelier-taupe hover:text-atelier-softblack border border-atelier-parchment bg-atelier-ivory transition-colors"
                  >
                    Reset
                  </button>
                )}
                <button
                  type="button"
                  onClick={() => setMobileFilterOpen(false)}
                  className="flex-1 py-3 px-6 bg-atelier-softblack text-atelier-parchment text-xs tracking-widest uppercase font-medium hover:bg-atelier-darkbrown transition-colors text-center"
                >
                  Show {filteredProducts.length} {filteredProducts.length === 1 ? 'Rug' : 'Rugs'}
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Quick View Modal */}
      <QuickViewModal
        product={quickViewProduct}
        isOpen={!!quickViewProduct}
        onClose={() => setQuickViewProduct(null)}
        onRequestCustomSize={(p) => {
          setQuickViewProduct(null);
          setCustomSizeProduct(p);
        }}
      />

      {/* Custom Size Modal */}
      <CustomSizeModal
        product={customSizeProduct || undefined}
        isOpen={!!customSizeProduct}
        onClose={() => setCustomSizeProduct(null)}
      />
    </div>
  );
};
