import { useState } from 'react';
import { Menu, ShoppingBag, X } from 'lucide-react';
import { CATEGORIES } from '../data/products';
import { Category } from '../types/store';

interface NavbarProps {
  activeCategory: Category;
  onSelectCategory: (category: Category) => void;
  cartCount: number;
  onOpenCart: () => void;
}

export function Navbar({
  activeCategory,
  onSelectCategory,
  cartCount,
  onOpenCart,
}: NavbarProps) {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const handleCategoryClick = (category: Category) => {
    onSelectCategory(category);
    setMobileMenuOpen(false);
    const catalogEl = document.getElementById('catalog');
    if (catalogEl) {
      catalogEl.scrollIntoView({ behavior: 'smooth' });
    }
  };

  return (
    <header className="sticky top-0 z-40 bg-[#FAF9F6]/95 backdrop-blur-sm border-b border-[#E4DFD5]">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between gap-8">
        {/* Zone 1: Single-line brand wordmark */}
        <div className="flex items-center gap-3 shrink-0">
          <button
            type="button"
            onClick={() => setMobileMenuOpen((prev) => !prev)}
            aria-label={mobileMenuOpen ? 'Close navigation menu' : 'Open navigation menu'}
            aria-expanded={mobileMenuOpen}
            className="md:hidden inline-flex items-center justify-center w-11 h-11 -ml-2 text-[#1C1B18] hover:text-[#2C3E35] focus-visible:outline-2 focus-visible:outline-[#2C3E35] rounded-md"
          >
            {mobileMenuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
          </button>
          <a
            href="#top"
            className="font-editorial text-2xl font-semibold tracking-tight text-[#1C1B18] whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-[#2C3E35] rounded-sm"
          >
            AURA Botanics
          </a>
        </div>

        {/* Zone 2: 5 concise single-line text links */}
        <nav aria-label="Product categories" className="hidden md:flex items-center gap-7">
          {CATEGORIES.map((category) => {
            const isActive = activeCategory === category;
            return (
              <button
                key={category}
                type="button"
                onClick={() => handleCategoryClick(category)}
                className={`text-sm font-medium whitespace-nowrap shrink-0 py-1 border-b transition-colors duration-150 focus-visible:outline-2 focus-visible:outline-[#2C3E35] ${
                  isActive
                    ? 'text-[#1C1B18] border-[#2C3E35]'
                    : 'text-[#66635B] border-transparent hover:text-[#1C1B18] hover:border-[#C9C2B6]'
                }`}
              >
                {category}
              </button>
            );
          })}
        </nav>

        {/* Zone 3: Primary bag action */}
        <div className="flex items-center shrink-0">
          <button
            type="button"
            onClick={onOpenCart}
            aria-label={`Open shopping bag, ${cartCount} ${cartCount === 1 ? 'item' : 'items'}`}
            className="inline-flex items-center gap-2.5 min-h-[42px] px-4 py-2 bg-[#2C3E35] text-[#FAF9F6] text-sm font-medium rounded-md hover:bg-[#1E2C25] transition-colors duration-150 whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#2C3E35]"
          >
            <ShoppingBag className="w-4 h-4" aria-hidden="true" />
            <span>Bag</span>
            <span className="tabular-nums font-semibold" data-testid="cart-count">
              ({cartCount})
            </span>
          </button>
        </div>
      </div>

      {/* Mobile Drawer Menu */}
      {mobileMenuOpen && (
        <nav
          aria-label="Mobile product categories"
          className="md:hidden bg-[#FAF9F6] border-t border-[#E4DFD5] px-4 py-3 flex flex-col gap-1"
        >
          {CATEGORIES.map((category) => {
            const isActive = activeCategory === category;
            return (
              <button
                key={category}
                type="button"
                onClick={() => handleCategoryClick(category)}
                className={`text-left px-3 py-3 text-sm font-medium rounded-md transition-colors ${
                  isActive
                    ? 'bg-[#2C3E35] text-[#FAF9F6]'
                    : 'text-[#1C1B18] hover:bg-[#F2EFE9]'
                }`}
              >
                {category}
              </button>
            );
          })}
        </nav>
      )}
    </header>
  );
}
