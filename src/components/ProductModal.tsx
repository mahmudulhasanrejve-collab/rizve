import { useEffect, useState } from 'react';
import { Minus, Plus, X } from 'lucide-react';
import { Product } from '../types/store';
import { formatBDT } from '../utils/storeLogic';
import { ResilientImage } from './ResilientImage';

interface ProductModalProps {
  product: Product | null;
  initialSize: string;
  onClose: () => void;
  onAddToCart: (product: Product, size: string, quantity: number) => void;
}

export function ProductModal({
  product,
  initialSize,
  onClose,
  onAddToCart,
}: ProductModalProps) {
  const [selectedSize, setSelectedSize] = useState(initialSize);
  const [quantity, setQuantity] = useState(1);

  useEffect(() => {
    if (product) {
      setSelectedSize(initialSize || product.variants[0]?.size || '');
      setQuantity(1);
    }
  }, [product, initialSize]);

  useEffect(() => {
    if (!product) return;
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handleKey);
    return () => window.removeEventListener('keydown', handleKey);
  }, [product, onClose]);

  if (!product) return null;

  const activeVariant =
    product.variants.find((v) => v.size === selectedSize) ?? product.variants[0];

  const handleAdd = () => {
    onAddToCart(product, activeVariant.size, quantity);
    onClose();
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/45 backdrop-blur-[2px]"
      role="dialog"
      aria-modal="true"
      aria-labelledby="product-modal-title"
    >
      <div className="relative w-full max-w-3xl max-h-[90vh] overflow-y-auto bg-[#FAF9F6] border border-[#E4DFD5] rounded-lg shadow-xl grid grid-cols-1 md:grid-cols-2">
        <button
          type="button"
          onClick={onClose}
          aria-label="Close product details"
          className="absolute top-3 right-3 z-10 w-10 h-10 inline-flex items-center justify-center rounded-md bg-[#FAF9F6]/90 border border-[#E4DFD5] text-[#1C1B18] hover:bg-[#F2EFE9] focus-visible:outline-2 focus-visible:outline-[#2C3E35]"
        >
          <X className="w-5 h-5" />
        </button>

        {/* Left Image Column */}
        <div className="bg-[#F2EFE9] aspect-[4/3] md:aspect-auto md:h-full">
          <ResilientImage
            src={product.image}
            alt={product.imageAlt}
            fallbackTitle={product.name}
            className="w-full h-full object-cover"
          />
        </div>

        {/* Right Contiguous Purchase Module */}
        <div className="p-6 sm:p-8 flex flex-col gap-5">
          <div className="space-y-2">
            <div className="flex items-center gap-2 text-xs uppercase tracking-wide text-[#66635B]">
              <span>{product.category}</span>
              <span aria-hidden="true">·</span>
              <span>{product.skinType}</span>
            </div>
            <h2
              id="product-modal-title"
              className="font-editorial text-3xl font-medium text-[#1C1B18] leading-tight"
            >
              {product.name}
            </h2>
            <p className="text-sm text-[#66635B]">{product.subtitle}</p>
          </div>

          <div className="text-2xl font-semibold text-[#1C1B18] tabular-nums">
            {formatBDT(activeVariant.price * quantity)}
            {quantity > 1 && (
              <span className="ml-2 text-xs font-normal text-[#66635B]">
                ({formatBDT(activeVariant.price)} each)
              </span>
            )}
          </div>

          <p className="text-sm text-[#3A3832] leading-relaxed">
            {product.description}
          </p>

          {/* Size Variant Selection */}
          <div className="space-y-2">
            <span className="block text-xs font-medium uppercase tracking-wide text-[#66635B]">
              Select Size
            </span>
            <div className="flex flex-wrap gap-2">
              {product.variants.map((variant) => {
                const isSelected = variant.size === activeVariant.size;
                return (
                  <button
                    key={variant.size}
                    type="button"
                    onClick={() => setSelectedSize(variant.size)}
                    aria-pressed={isSelected}
                    className={`min-h-[40px] px-4 py-2 text-sm font-medium rounded-md border transition-colors ${
                      isSelected
                        ? 'bg-[#2C3E35] border-[#2C3E35] text-[#FAF9F6]'
                        : 'bg-[#FFFFFF] border-[#E4DFD5] text-[#1C1B18] hover:border-[#2C3E35]'
                    }`}
                  >
                    {variant.size} — {formatBDT(variant.price)}
                  </button>
                );
              })}
            </div>
          </div>

          {/* Quantity + Add to Bag */}
          <div className="flex items-center gap-3 pt-1">
            <div className="inline-flex items-center border border-[#E4DFD5] bg-[#FFFFFF] rounded-md">
              <button
                type="button"
                onClick={() => setQuantity((q) => Math.max(1, q - 1))}
                aria-label="Decrease quantity"
                className="w-11 h-11 inline-flex items-center justify-center text-[#1C1B18] hover:bg-[#F2EFE9] disabled:opacity-40"
                disabled={quantity <= 1}
              >
                <Minus className="w-4 h-4" />
              </button>
              <span className="w-9 text-center text-sm font-medium tabular-nums">
                {quantity}
              </span>
              <button
                type="button"
                onClick={() => setQuantity((q) => q + 1)}
                aria-label="Increase quantity"
                className="w-11 h-11 inline-flex items-center justify-center text-[#1C1B18] hover:bg-[#F2EFE9]"
              >
                <Plus className="w-4 h-4" />
              </button>
            </div>

            <button
              type="button"
              onClick={handleAdd}
              className="flex-1 min-h-[44px] px-6 py-2.5 bg-[#2C3E35] text-[#FAF9F6] text-sm font-medium rounded-md hover:bg-[#1E2C25] transition-colors whitespace-nowrap"
            >
              Add to Bag
            </button>
          </div>

          {/* Ingredients & Ritual */}
          <div className="pt-4 border-t border-[#E4DFD5] space-y-3 text-sm">
            <div>
              <h3 className="text-xs font-medium uppercase tracking-wide text-[#66635B] mb-1">
                Key Actives
              </h3>
              <p className="text-[#1C1B18]">{product.keyIngredients.join(' · ')}</p>
            </div>
            <div>
              <h3 className="text-xs font-medium uppercase tracking-wide text-[#66635B] mb-1">
                Application Ritual
              </h3>
              <p className="text-[#3A3832] leading-relaxed">{product.howToUse}</p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
