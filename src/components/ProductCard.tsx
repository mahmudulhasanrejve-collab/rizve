import { useState } from 'react';
import { Check, Plus } from 'lucide-react';
import { Product } from '../types/store';
import { formatBDT } from '../utils/storeLogic';
import { ResilientImage } from './ResilientImage';

interface ProductCardProps {
  product: Product;
  onAddToCart: (product: Product, size: string) => void;
  onOpenDetail: (product: Product, selectedSize: string) => void;
}

export function ProductCard({
  product,
  onAddToCart,
  onOpenDetail,
}: ProductCardProps) {
  const [selectedSize, setSelectedSize] = useState<string>(
    product.variants[0]?.size ?? ''
  );
  const [justAdded, setJustAdded] = useState(false);

  const activeVariant =
    product.variants.find((v) => v.size === selectedSize) ?? product.variants[0];

  const handleAdd = () => {
    onAddToCart(product, activeVariant.size);
    setJustAdded(true);
    window.setTimeout(() => setJustAdded(false), 1200);
  };

  return (
    <article
      className="group flex flex-col bg-[#FFFFFF] border border-[#E4DFD5] rounded-lg overflow-hidden transition-transform duration-200 hover:-translate-y-0.5"
      data-testid={`product-card-${product.id}`}
    >
      {/* Uniform 4:3 product image */}
      <button
        type="button"
        onClick={() => onOpenDetail(product, activeVariant.size)}
        aria-label={`View details for ${product.name}`}
        className="relative aspect-[4/3] w-full overflow-hidden bg-[#F2EFE9] text-left focus-visible:outline-2 focus-visible:outline-inset focus-visible:outline-[#2C3E35]"
      >
        <ResilientImage
          src={product.image}
          alt={product.imageAlt}
          fallbackTitle={product.name}
          className="w-full h-full object-cover transition-transform duration-300 group-hover:scale-[1.02]"
        />
      </button>

      {/* Identical field order across all cards */}
      <div className="flex flex-col flex-1 p-5 gap-3">
        {/* Clean unboxed metadata line */}
        <div className="flex items-center gap-2 text-xs text-[#66635B] tracking-wide uppercase">
          <span>{product.category}</span>
          <span aria-hidden="true">·</span>
          <span>{product.skinType}</span>
          {product.tag && (
            <>
              <span aria-hidden="true">·</span>
              <span className="text-[#2C3E35] font-medium">{product.tag}</span>
            </>
          )}
        </div>

        <div className="space-y-1">
          <h3 className="text-base font-semibold text-[#1C1B18] leading-snug">
            <button
              type="button"
              onClick={() => onOpenDetail(product, activeVariant.size)}
              className="text-left hover:text-[#2C3E35] transition-colors focus-visible:outline-2 focus-visible:outline-[#2C3E35] rounded-sm"
            >
              {product.name}
            </button>
          </h3>
          <p className="text-sm text-[#66635B] line-clamp-2 leading-relaxed">
            {product.subtitle}
          </p>
        </div>

        {/* Variant selector + Tabular Price */}
        <div className="mt-auto pt-3 border-t border-[#F2EFE9] flex items-center justify-between gap-3">
          <div className="flex items-center gap-1.5" role="group" aria-label={`Size options for ${product.name}`}>
            {product.variants.map((variant) => {
              const isSelected = variant.size === activeVariant.size;
              return (
                <button
                  key={variant.size}
                  type="button"
                  onClick={() => setSelectedSize(variant.size)}
                  aria-pressed={isSelected}
                  className={`px-2.5 py-1.5 text-xs font-medium rounded-md border transition-colors whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-[#2C3E35] ${
                    isSelected
                      ? 'bg-[#F2EFE9] border-[#2C3E35] text-[#1C1B18]'
                      : 'bg-transparent border-[#E4DFD5] text-[#66635B] hover:border-[#B8B0A2] hover:text-[#1C1B18]'
                  }`}
                >
                  {variant.size}
                </button>
              );
            })}
          </div>

          <span className="text-base font-semibold text-[#1C1B18] tabular-nums whitespace-nowrap shrink-0">
            {formatBDT(activeVariant.price)}
          </span>
        </div>

        {/* Primary Action Row */}
        <div className="flex items-center gap-2 pt-1">
          <button
            type="button"
            onClick={handleAdd}
            aria-label={`Add ${product.name} (${activeVariant.size}) to bag`}
            className={`flex-1 min-h-[42px] px-4 py-2 rounded-md text-sm font-medium inline-flex items-center justify-center gap-2 transition-colors duration-150 whitespace-nowrap focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#2C3E35] ${
              justAdded
                ? 'bg-[#1E2C25] text-[#FAF9F6]'
                : 'bg-[#2C3E35] text-[#FAF9F6] hover:bg-[#1E2C25]'
            }`}
          >
            {justAdded ? (
              <>
                <Check className="w-4 h-4" aria-hidden="true" />
                <span>Added to Bag</span>
              </>
            ) : (
              <>
                <Plus className="w-4 h-4" aria-hidden="true" />
                <span>Add to Bag</span>
              </>
            )}
          </button>

          <button
            type="button"
            onClick={() => onOpenDetail(product, activeVariant.size)}
            className="min-h-[42px] px-3.5 py-2 rounded-md border border-[#E4DFD5] text-sm font-medium text-[#1C1B18] hover:bg-[#F2EFE9] transition-colors whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-[#2C3E35]"
          >
            Details
          </button>
        </div>
      </div>
    </article>
  );
}
