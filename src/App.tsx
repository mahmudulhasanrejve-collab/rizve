import { useEffect, useMemo, useState } from 'react';
import { ArrowRight, Receipt, Search, X } from 'lucide-react';
import { CATEGORIES, HERO_IMAGE, PRODUCTS } from './data/products';
import {
  CartItem,
  Category,
  OrderRecord,
  PriceBracket,
  Product,
  SkinTypeFilter,
  SortOption,
} from './types/store';
import {
  addToCart,
  filterAndSortProducts,
  removeFromCart,
  updateCartQuantity,
} from './utils/storeLogic';
import { Navbar } from './components/Navbar';
import { ResilientImage } from './components/ResilientImage';
import { ProductCard } from './components/ProductCard';
import { ProductModal } from './components/ProductModal';
import { CartDrawer } from './components/CartDrawer';
import { CheckoutModal } from './components/CheckoutModal';

const CART_STORAGE_KEY = 'aura_botanics_cart_v1';
const ORDER_STORAGE_KEY = 'aura_botanics_last_order_v1';

function loadInitialCart(): CartItem[] {
  try {
    const raw = localStorage.getItem(CART_STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

function loadLastOrder(): OrderRecord | null {
  try {
    const raw = localStorage.getItem(ORDER_STORAGE_KEY);
    if (!raw) return null;
    return JSON.parse(raw) as OrderRecord;
  } catch {
    return null;
  }
}

export default function App() {
  const [activeCategory, setActiveCategory] = useState<Category>('Shop All');
  const [searchQuery, setSearchQuery] = useState('');
  const [skinType, setSkinType] = useState<SkinTypeFilter>('All');
  const [priceBracket, setPriceBracket] = useState<PriceBracket>('all');
  const [sortBy, setSortBy] = useState<SortOption>('featured');

  const [cart, setCart] = useState<CartItem[]>(loadInitialCart);
  const [lastOrder, setLastOrder] = useState<OrderRecord | null>(loadLastOrder);

  const [isCartOpen, setIsCartOpen] = useState(false);
  const [isCheckoutOpen, setIsCheckoutOpen] = useState(false);
  const [confirmedOrder, setConfirmedOrder] = useState<OrderRecord | null>(null);

  const [detailState, setDetailState] = useState<{
    product: Product;
    size: string;
  } | null>(null);

  useEffect(() => {
    try {
      localStorage.setItem(CART_STORAGE_KEY, JSON.stringify(cart));
    } catch {
      // Ignore storage quota errors
    }
  }, [cart]);

  const filteredProducts = useMemo(
    () =>
      filterAndSortProducts(PRODUCTS, {
        category: activeCategory,
        searchQuery,
        skinType,
        priceBracket,
        sortBy,
      }),
    [activeCategory, searchQuery, skinType, priceBracket, sortBy]
  );

  const totalBagCount = useMemo(
    () => cart.reduce((sum, item) => sum + item.quantity, 0),
    [cart]
  );

  const hasActiveFilters =
    activeCategory !== 'Shop All' ||
    searchQuery.trim().length > 0 ||
    skinType !== 'All' ||
    priceBracket !== 'all' ||
    sortBy !== 'featured';

  const handleResetFilters = () => {
    setActiveCategory('Shop All');
    setSearchQuery('');
    setSkinType('All');
    setPriceBracket('all');
    setSortBy('featured');
  };

  const handleAddToCart = (product: Product, size: string, quantity = 1) => {
    setCart((prev) => addToCart(prev, product, size, quantity));
    setIsCartOpen(true);
  };

  const handleUpdateQuantity = (
    productId: string,
    size: string,
    delta: number
  ) => {
    setCart((prev) => updateCartQuantity(prev, productId, size, delta));
  };

  const handleRemoveItem = (productId: string, size: string) => {
    setCart((prev) => removeFromCart(prev, productId, size));
  };

  const handleProceedToCheckout = () => {
    setIsCartOpen(false);
    setConfirmedOrder(null);
    setIsCheckoutOpen(true);
  };

  const handleOrderConfirmed = (order: OrderRecord) => {
    setConfirmedOrder(order);
    setLastOrder(order);
    setCart([]);
    try {
      localStorage.setItem(ORDER_STORAGE_KEY, JSON.stringify(order));
    } catch {
      // Ignore storage quota errors
    }
  };

  const handleContinueShopping = () => {
    setIsCheckoutOpen(false);
    setConfirmedOrder(null);
  };

  const handleViewLastOrder = () => {
    if (!lastOrder) return;
    setConfirmedOrder(lastOrder);
    setIsCheckoutOpen(true);
  };

  const scrollToCatalog = (category?: Category) => {
    if (category) {
      setActiveCategory(category);
    }
    const el = document.getElementById('catalog');
    if (el) {
      el.scrollIntoView({ behavior: 'smooth' });
    }
  };

  return (
    <div id="top" className="min-h-screen flex flex-col bg-[#FAF9F6] text-[#1C1B18]">
      <Navbar
        activeCategory={activeCategory}
        onSelectCategory={setActiveCategory}
        cartCount={totalBagCount}
        onOpenCart={() => setIsCartOpen(true)}
      />

      <main className="flex-1">
        {/* Section 1: Editorial Split Hero */}
        <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-6 pb-12 sm:pt-10 sm:pb-16">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-10 items-stretch bg-[#F2EFE9] border border-[#E4DFD5] rounded-lg overflow-hidden">
            <div className="lg:col-span-5 p-7 sm:p-10 lg:p-12 flex flex-col justify-between gap-8">
              <div className="space-y-5">
                <p className="text-xs font-medium tracking-wide text-[#66635B]">
                  Botanical Atelier · Small-Batch Formulations
                </p>
                <h1
                  className="font-editorial text-[clamp(2.35rem,4vw,3.65rem)] font-medium text-[#1C1B18] leading-[1.06] tracking-tight"
                  style={{ textWrap: 'balance' }}
                >
                  Quiet Rituals for Resilient Skin
                </h1>
                <p className="text-base text-[#3A3832] leading-relaxed max-w-md">
                  Cold-pressed botanical actives, five-ceramide barrier creams, and pH-balanced cleansers crafted for humid and dry climates alike.
                </p>
              </div>

              <div className="space-y-6">
                <div className="flex flex-wrap items-center gap-4">
                  <button
                    type="button"
                    onClick={() => scrollToCatalog('Shop All')}
                    className="min-h-[46px] px-6 py-3 bg-[#2C3E35] text-[#FAF9F6] text-sm font-medium rounded-md hover:bg-[#1E2C25] transition-colors inline-flex items-center gap-2 whitespace-nowrap focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#2C3E35]"
                  >
                    <span>Explore Collection</span>
                    <ArrowRight className="w-4 h-4" aria-hidden="true" />
                  </button>

                  <button
                    type="button"
                    onClick={() => scrollToCatalog('Serum')}
                    className="min-h-[46px] px-1 sm:px-3 py-3 text-sm font-medium text-[#1C1B18] hover:text-[#2C3E35] underline underline-offset-4 decoration-[#C9C2B6] hover:decoration-[#2C3E35] transition-colors whitespace-nowrap"
                  >
                    Shop Serums
                  </button>
                </div>

                <p className="text-xs text-[#66635B] pt-4 border-t border-[#E4DFD5]">
                  Complimentary delivery over ৳2,500 · COD, bKash &amp; Nagad
                </p>
              </div>
            </div>

            <div className="lg:col-span-7 min-h-[280px] sm:min-h-[380px] lg:min-h-[480px] bg-[#E6E1D6]">
              <ResilientImage
                src={HERO_IMAGE}
                alt="AURA Botanics skincare collection arranged on a travertine stone plinth in warm morning sunlight"
                fallbackTitle="AURA Botanics Collection"
                className="w-full h-full object-cover"
              />
            </div>
          </div>
        </section>

        {/* Section 2: Curated Catalog, Search & Filter */}
        <section
          id="catalog"
          className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-12 space-y-7"
        >
          {/* Header & Result Count */}
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 pb-4 border-b border-[#E4DFD5]">
            <div className="space-y-1">
              <h2 className="font-editorial text-3xl sm:text-4xl font-medium text-[#1C1B18]">
                Curated Formulations
              </h2>
              <p className="text-sm text-[#66635B]" data-testid="catalog-count">
                Showing {filteredProducts.length}{' '}
                {filteredProducts.length === 1 ? 'formulation' : 'formulations'}
                {activeCategory !== 'Shop All' ? ` in ${activeCategory}` : ''}
              </p>
            </div>

            {lastOrder && (
              <button
                type="button"
                onClick={handleViewLastOrder}
                className="self-start sm:self-auto inline-flex items-center gap-2 text-xs font-medium text-[#2C3E35] hover:underline underline-offset-4 whitespace-nowrap"
              >
                <Receipt className="w-3.5 h-3.5" aria-hidden="true" />
                <span>View Recent Order ({lastOrder.orderId})</span>
              </button>
            )}
          </div>

          {/* Filter & Search Toolbar */}
          <div className="space-y-4">
            {/* Category Tabs */}
            <div
              className="flex flex-wrap items-center gap-2"
              role="tablist"
              aria-label="Filter by product category"
            >
              {CATEGORIES.map((category) => {
                const isSelected = activeCategory === category;
                return (
                  <button
                    key={category}
                    type="button"
                    role="tab"
                    aria-selected={isSelected}
                    onClick={() => setActiveCategory(category)}
                    className={`min-h-[40px] px-4 py-2 text-sm font-medium rounded-md border transition-colors whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-[#2C3E35] ${
                      isSelected
                        ? 'bg-[#2C3E35] border-[#2C3E35] text-[#FAF9F6]'
                        : 'bg-[#FFFFFF] border-[#E4DFD5] text-[#1C1B18] hover:bg-[#F2EFE9]'
                    }`}
                  >
                    {category}
                  </button>
                );
              })}
            </div>

            {/* Search Input & Secondary Filters */}
            <div className="grid grid-cols-1 md:grid-cols-12 gap-3">
              <div className="md:col-span-5 relative">
                <label htmlFor="product-search" className="sr-only">
                  Search products
                </label>
                <Search
                  className="w-4 h-4 text-[#66635B] absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none"
                  aria-hidden="true"
                />
                <input
                  id="product-search"
                  type="search"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="Search by product, ingredient, or concern..."
                  className="w-full min-h-[42px] pl-10 pr-9 py-2 bg-[#FFFFFF] border border-[#E4DFD5] rounded-md text-sm text-[#1C1B18] placeholder:text-[#8A857B] focus:outline-none focus:border-[#2C3E35]"
                />
                {searchQuery && (
                  <button
                    type="button"
                    onClick={() => setSearchQuery('')}
                    aria-label="Clear search query"
                    className="absolute right-2 top-1/2 -translate-y-1/2 p-1.5 text-[#66635B] hover:text-[#1C1B18]"
                  >
                    <X className="w-4 h-4" />
                  </button>
                )}
              </div>

              <div className="md:col-span-3">
                <label htmlFor="filter-skin-type" className="sr-only">
                  Filter by skin type
                </label>
                <select
                  id="filter-skin-type"
                  value={skinType}
                  onChange={(e) => setSkinType(e.target.value as SkinTypeFilter)}
                  className="w-full min-h-[42px] px-3.5 py-2 bg-[#FFFFFF] border border-[#E4DFD5] rounded-md text-sm text-[#1C1B18] focus:outline-none focus:border-[#2C3E35]"
                >
                  <option value="All">All Skin Concerns</option>
                  <option value="All Skin Types">All Skin Types</option>
                  <option value="Dry & Sensitive">Dry &amp; Sensitive</option>
                  <option value="Oily & Combination">Oily &amp; Combination</option>
                </select>
              </div>

              <div className="md:col-span-2">
                <label htmlFor="filter-price" className="sr-only">
                  Filter by price range
                </label>
                <select
                  id="filter-price"
                  value={priceBracket}
                  onChange={(e) => setPriceBracket(e.target.value as PriceBracket)}
                  className="w-full min-h-[42px] px-3.5 py-2 bg-[#FFFFFF] border border-[#E4DFD5] rounded-md text-sm text-[#1C1B18] focus:outline-none focus:border-[#2C3E35]"
                >
                  <option value="all">All Prices</option>
                  <option value="under-1500">Under ৳1,500</option>
                  <option value="1500-2500">৳1,500 – ৳2,500</option>
                  <option value="over-2500">Above ৳2,500</option>
                </select>
              </div>

              <div className="md:col-span-2">
                <label htmlFor="sort-products" className="sr-only">
                  Sort formulations
                </label>
                <select
                  id="sort-products"
                  value={sortBy}
                  onChange={(e) => setSortBy(e.target.value as SortOption)}
                  className="w-full min-h-[42px] px-3.5 py-2 bg-[#FFFFFF] border border-[#E4DFD5] rounded-md text-sm text-[#1C1B18] focus:outline-none focus:border-[#2C3E35]"
                >
                  <option value="featured">Sort: Featured</option>
                  <option value="price-asc">Price: Low to High</option>
                  <option value="price-desc">Price: High to Low</option>
                  <option value="name-asc">Name: A to Z</option>
                </select>
              </div>
            </div>
          </div>

          {/* Product Grid or Empty State */}
          {filteredProducts.length === 0 ? (
            <div
              className="py-16 px-6 text-center bg-[#FFFFFF] border border-[#E4DFD5] rounded-lg space-y-4"
              data-testid="empty-catalog-state"
            >
              <p className="font-editorial text-3xl text-[#1C1B18]">
                No formulations match your filters
              </p>
              <p className="text-sm text-[#66635B] max-w-md mx-auto">
                Try adjusting your search term or clearing active category and price filters to explore the full range.
              </p>
              {hasActiveFilters && (
                <button
                  type="button"
                  onClick={handleResetFilters}
                  className="min-h-[42px] px-5 py-2 bg-[#2C3E35] text-[#FAF9F6] text-sm font-medium rounded-md hover:bg-[#1E2C25] transition-colors"
                >
                  Reset All Filters
                </button>
              )}
            </div>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-7">
              {filteredProducts.map((product) => (
                <ProductCard
                  key={product.id}
                  product={product}
                  onAddToCart={(prod, size) => handleAddToCart(prod, size, 1)}
                  onOpenDetail={(prod, size) =>
                    setDetailState({ product: prod, size })
                  }
                />
              ))}
            </div>
          )}
        </section>

        {/* Section 3: Craftsmanship & Delivery Standards */}
        <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 sm:py-16">
          <div className="border-t border-b border-[#E4DFD5] py-10 grid grid-cols-1 md:grid-cols-3 gap-8 md:gap-10">
            <div className="space-y-2">
              <p className="text-xs font-medium uppercase tracking-wider text-[#66635B]">
                01. Formulation Discipline
              </p>
              <h3 className="font-editorial text-2xl text-[#1C1B18]">
                Dermatologically Mindful Actives
              </h3>
              <p className="text-sm text-[#66635B] leading-relaxed">
                Every serum, cleanser, and moisturizer is compounded without synthetic dyes or drying alcohols to respect your natural moisture barrier.
              </p>
            </div>

            <div className="space-y-2">
              <p className="text-xs font-medium uppercase tracking-wider text-[#66635B]">
                02. Transparent Checkout
              </p>
              <h3 className="font-editorial text-2xl text-[#1C1B18]">
                COD, bKash &amp; Nagad Supported
              </h3>
              <p className="text-sm text-[#66635B] leading-relaxed">
                Check out seamlessly with Cash on Delivery anywhere in Bangladesh, or confirm instant mobile payments via bKash and Nagad.
              </p>
            </div>

            <div className="space-y-2">
              <p className="text-xs font-medium uppercase tracking-wider text-[#66635B]">
                03. Dispatched Fresh
              </p>
              <h3 className="font-editorial text-2xl text-[#1C1B18]">
                Protected Doorstep Delivery
              </h3>
              <p className="text-sm text-[#66635B] leading-relaxed">
                Orders over ৳2,500 ship complimentary nationwide. Inside Dhaka parcels arrive in 24–48 hours; nationwide courier in 2–4 days.
              </p>
            </div>
          </div>
        </section>
      </main>

      {/* Clean Minimal Footer */}
      <footer className="bg-[#F2EFE9] border-t border-[#E4DFD5]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 flex flex-col md:flex-row items-start md:items-center justify-between gap-6">
          <div className="space-y-1">
            <p className="font-editorial text-2xl font-semibold text-[#1C1B18]">
              AURA Botanics
            </p>
            <p className="text-xs text-[#66635B]">
              Banani Studio, Dhaka · Customer Care: 01700-000842 (10 AM – 8 PM)
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-6 text-xs text-[#66635B]">
            {CATEGORIES.map((category) => (
              <button
                key={category}
                type="button"
                onClick={() => scrollToCatalog(category)}
                className="hover:text-[#1C1B18] transition-colors whitespace-nowrap"
              >
                {category}
              </button>
            ))}
          </div>

          <p className="text-xs text-[#66635B]">
            © {new Date().getFullYear()} AURA Botanics. All rights reserved.
          </p>
        </div>
      </footer>

      {/* Product Detail Modal */}
      <ProductModal
        product={detailState?.product ?? null}
        initialSize={detailState?.size ?? ''}
        onClose={() => setDetailState(null)}
        onAddToCart={handleAddToCart}
      />

      {/* Slide-Over Shopping Bag */}
      <CartDrawer
        isOpen={isCartOpen}
        items={cart}
        onClose={() => setIsCartOpen(false)}
        onUpdateQuantity={handleUpdateQuantity}
        onRemoveItem={handleRemoveItem}
        onProceedToCheckout={handleProceedToCheckout}
      />

      {/* Checkout & Order Confirmation Modal */}
      <CheckoutModal
        isOpen={isCheckoutOpen}
        items={cart}
        confirmedOrder={confirmedOrder}
        onClose={() => setIsCheckoutOpen(false)}
        onOrderConfirmed={handleOrderConfirmed}
        onContinueShopping={handleContinueShopping}
      />
    </div>
  );
}
