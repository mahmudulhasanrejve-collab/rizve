import { useEffect } from 'react';
import { Minus, Plus, ShoppingBag, Trash2, X } from 'lucide-react';
import { CartItem } from '../types/store';
import {
  calculateCartSummary,
  formatBDT,
  FREE_SHIPPING_THRESHOLD,
} from '../utils/storeLogic';
import { ResilientImage } from './ResilientImage';

interface CartDrawerProps {
  isOpen: boolean;
  items: CartItem[];
  onClose: () => void;
  onUpdateQuantity: (productId: string, size: string, delta: number) => void;
  onRemoveItem: (productId: string, size: string) => void;
  onProceedToCheckout: () => void;
}

export function CartDrawer({
  isOpen,
  items,
  onClose,
  onUpdateQuantity,
  onRemoveItem,
  onProceedToCheckout,
}: CartDrawerProps) {
  useEffect(() => {
    if (!isOpen) return;
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handleKey);
    return () => window.removeEventListener('keydown', handleKey);
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  const summary = calculateCartSummary(items, 'inside-dhaka');
  const progressPercent = Math.min(
    100,
    Math.round((summary.subtotal / FREE_SHIPPING_THRESHOLD) * 100)
  );

  return (
    <div
      className="fixed inset-0 z-50 flex justify-end bg-black/40 backdrop-blur-[2px]"
      role="dialog"
      aria-modal="true"
      aria-label="Shopping bag"
    >
      {/* Backdrop click closes */}
      <div className="flex-1" onClick={onClose} aria-hidden="true" />

      <aside className="w-full max-w-md bg-[#FAF9F6] h-full flex flex-col border-l border-[#E4DFD5] shadow-2xl">
        {/* Header */}
        <div className="px-6 py-4 border-b border-[#E4DFD5] flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <h2 className="font-editorial text-2xl font-medium text-[#1C1B18]">
              Your Bag
            </h2>
            <span className="text-sm text-[#66635B] tabular-nums">
              ({summary.itemCount} {summary.itemCount === 1 ? 'item' : 'items'})
            </span>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close shopping bag"
            className="w-10 h-10 inline-flex items-center justify-center rounded-md text-[#1C1B18] hover:bg-[#F2EFE9] focus-visible:outline-2 focus-visible:outline-[#2C3E35]"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Free Delivery Progress */}
        {items.length > 0 && (
          <div className="px-6 py-3 bg-[#F2EFE9] border-b border-[#E4DFD5]">
            <p className="text-xs text-[#1C1B18] mb-2">
              {summary.qualifiesForFreeShipping ? (
                <span>Complimentary nationwide delivery unlocked.</span>
              ) : (
                <span>
                  Add{' '}
                  <strong className="font-semibold tabular-nums">
                    {formatBDT(summary.freeShippingRemaining)}
                  </strong>{' '}
                  more for complimentary nationwide delivery.
                </span>
              )}
            </p>
            <div className="w-full h-1.5 bg-[#E4DFD5] rounded-full overflow-hidden">
              <div
                className="h-full bg-[#2C3E35] transition-all duration-300"
                style={{ width: `${progressPercent}%` }}
              />
            </div>
          </div>
        )}

        {/* Cart Items */}
        <div className="flex-1 overflow-y-auto px-6 py-5">
          {items.length === 0 ? (
            <div className="h-full flex flex-col items-center justify-center text-center py-12 gap-4">
              <div className="w-12 h-12 rounded-full bg-[#F2EFE9] flex items-center justify-center text-[#66635B]">
                <ShoppingBag className="w-5 h-5" aria-hidden="true" />
              </div>
              <div className="space-y-1">
                <p className="font-editorial text-2xl text-[#1C1B18]">
                  Your bag is empty
                </p>
                <p className="text-sm text-[#66635B] max-w-xs">
                  Explore our botanical serums, barrier creams, and daily cleansers to build your ritual.
                </p>
              </div>
              <button
                type="button"
                onClick={onClose}
                className="min-h-[42px] px-5 py-2 bg-[#2C3E35] text-[#FAF9F6] text-sm font-medium rounded-md hover:bg-[#1E2C25] transition-colors"
              >
                Browse Formulations
              </button>
            </div>
          ) : (
            <ul className="divide-y divide-[#E4DFD5]">
              {items.map((item) => (
                <li
                  key={`${item.productId}-${item.size}`}
                  className="py-4 first:pt-0 flex gap-4"
                  data-testid={`cart-item-${item.productId}`}
                >
                  <div className="w-20 h-20 rounded-md overflow-hidden bg-[#F2EFE9] shrink-0 border border-[#E4DFD5]">
                    <ResilientImage
                      src={item.image}
                      alt={item.name}
                      fallbackTitle={item.name}
                      className="w-full h-full object-cover"
                    />
                  </div>

                  <div className="flex-1 min-w-0 flex flex-col justify-between gap-2">
                    <div className="flex items-start justify-between gap-2">
                      <div className="min-w-0">
                        <h3 className="text-sm font-semibold text-[#1C1B18] leading-snug truncate">
                          {item.name}
                        </h3>
                        <p className="text-xs text-[#66635B] mt-0.5">
                          {item.size} · {formatBDT(item.unitPrice)} each
                        </p>
                      </div>
                      <button
                        type="button"
                        onClick={() => onRemoveItem(item.productId, item.size)}
                        aria-label={`Remove ${item.name} ${item.size}`}
                        className="p-1.5 text-[#66635B] hover:text-[#991B1B] rounded transition-colors shrink-0"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>

                    <div className="flex items-center justify-between gap-3">
                      <div className="inline-flex items-center border border-[#E4DFD5] bg-[#FFFFFF] rounded-md">
                        <button
                          type="button"
                          onClick={() =>
                            onUpdateQuantity(item.productId, item.size, -1)
                          }
                          aria-label={`Decrease quantity of ${item.name} ${item.size}`}
                          className="w-9 h-9 inline-flex items-center justify-center text-[#1C1B18] hover:bg-[#F2EFE9]"
                        >
                          <Minus className="w-3.5 h-3.5" />
                        </button>
                        <span
                          className="w-8 text-center text-xs font-semibold tabular-nums"
                          data-testid={`cart-qty-${item.productId}`}
                        >
                          {item.quantity}
                        </span>
                        <button
                          type="button"
                          onClick={() =>
                            onUpdateQuantity(item.productId, item.size, 1)
                          }
                          aria-label={`Increase quantity of ${item.name} ${item.size}`}
                          className="w-9 h-9 inline-flex items-center justify-center text-[#1C1B18] hover:bg-[#F2EFE9]"
                        >
                          <Plus className="w-3.5 h-3.5" />
                        </button>
                      </div>

                      <span className="text-sm font-semibold text-[#1C1B18] tabular-nums">
                        {formatBDT(item.unitPrice * item.quantity)}
                      </span>
                    </div>
                  </div>
                </li>
              ))}
            </ul>
          )}
        </div>

        {/* Footer */}
        {items.length > 0 && (
          <div className="px-6 py-5 border-t border-[#E4DFD5] bg-[#FFFFFF] space-y-4">
            <div className="space-y-1.5 text-sm">
              <div className="flex items-center justify-between text-[#1C1B18]">
                <span>Subtotal</span>
                <span
                  className="font-semibold text-base tabular-nums"
                  data-testid="cart-subtotal"
                >
                  {formatBDT(summary.subtotal)}
                </span>
              </div>
              <div className="flex items-center justify-between text-xs text-[#66635B]">
                <span>Delivery</span>
                <span>
                  {summary.qualifiesForFreeShipping
                    ? 'Complimentary'
                    : 'From ৳80 (calculated at checkout)'}
                </span>
              </div>
            </div>

            <button
              type="button"
              onClick={onProceedToCheckout}
              className="w-full min-h-[46px] px-6 py-3 bg-[#2C3E35] text-[#FAF9F6] text-sm font-medium rounded-md hover:bg-[#1E2C25] transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#2C3E35]"
            >
              Proceed to Checkout
            </button>
          </div>
        )}
      </aside>
    </div>
  );
}
