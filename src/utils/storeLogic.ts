import {
  CartItem,
  CartSummary,
  Category,
  CheckoutFormData,
  CheckoutValidationErrors,
  DeliveryZone,
  OrderRecord,
  PriceBracket,
  Product,
  SkinTypeFilter,
  SortOption,
} from '../types/store';

export const FREE_SHIPPING_THRESHOLD = 2500;
export const SHIPPING_RATES: Record<DeliveryZone, number> = {
  'inside-dhaka': 80,
  'outside-dhaka': 150,
};

export function formatBDT(amount: number): string {
  return `৳${Math.round(amount).toLocaleString('en-US')}`;
}

export function getStartingPrice(product: Product): number {
  if (product.variants.length === 0) return 0;
  return Math.min(...product.variants.map((v) => v.price));
}

export interface FilterCriteria {
  category: Category;
  searchQuery: string;
  skinType: SkinTypeFilter;
  priceBracket: PriceBracket;
  sortBy: SortOption;
}

export function filterAndSortProducts(
  products: Product[],
  criteria: FilterCriteria
): Product[] {
  const query = criteria.searchQuery.trim().toLowerCase();

  const filtered = products.filter((product) => {
    if (criteria.category !== 'Shop All' && product.category !== criteria.category) {
      return false;
    }

    if (criteria.skinType !== 'All' && product.skinType !== criteria.skinType) {
      return false;
    }

    const basePrice = getStartingPrice(product);
    if (criteria.priceBracket === 'under-1500' && basePrice >= 1500) {
      return false;
    }
    if (
      criteria.priceBracket === '1500-2500' &&
      (basePrice < 1500 || basePrice > 2500)
    ) {
      return false;
    }
    if (criteria.priceBracket === 'over-2500' && basePrice <= 2500) {
      return false;
    }

    if (query.length > 0) {
      const searchable = [
        product.name,
        product.subtitle,
        product.category,
        product.skinType,
        product.description,
        ...product.keyIngredients,
      ]
        .join(' ')
        .toLowerCase();

      if (!searchable.includes(query)) {
        return false;
      }
    }

    return true;
  });

  const sorted = [...filtered];
  sorted.sort((a, b) => {
    switch (criteria.sortBy) {
      case 'price-asc':
        return getStartingPrice(a) - getStartingPrice(b);
      case 'price-desc':
        return getStartingPrice(b) - getStartingPrice(a);
      case 'name-asc':
        return a.name.localeCompare(b.name);
      case 'featured':
      default:
        return a.featuredOrder - b.featuredOrder;
    }
  });

  return sorted;
}

export function addToCart(
  cart: CartItem[],
  product: Product,
  size: string,
  quantity = 1
): CartItem[] {
  const variant =
    product.variants.find((v) => v.size === size) ?? product.variants[0];
  if (!variant || quantity <= 0) return cart;

  const existingIndex = cart.findIndex(
    (item) => item.productId === product.id && item.size === variant.size
  );

  if (existingIndex >= 0) {
    return cart.map((item, idx) =>
      idx === existingIndex
        ? { ...item, quantity: item.quantity + quantity }
        : item
    );
  }

  return [
    ...cart,
    {
      productId: product.id,
      name: product.name,
      category: product.category,
      image: product.image,
      size: variant.size,
      unitPrice: variant.price,
      quantity,
    },
  ];
}

export function updateCartQuantity(
  cart: CartItem[],
  productId: string,
  size: string,
  delta: number
): CartItem[] {
  return cart
    .map((item) => {
      if (item.productId === productId && item.size === size) {
        return { ...item, quantity: item.quantity + delta };
      }
      return item;
    })
    .filter((item) => item.quantity > 0);
}

export function removeFromCart(
  cart: CartItem[],
  productId: string,
  size: string
): CartItem[] {
  return cart.filter(
    (item) => !(item.productId === productId && item.size === size)
  );
}

export function calculateCartSummary(
  cart: CartItem[],
  deliveryZone: DeliveryZone = 'inside-dhaka'
): CartSummary {
  const itemCount = cart.reduce((sum, item) => sum + item.quantity, 0);
  const subtotal = cart.reduce(
    (sum, item) => sum + item.unitPrice * item.quantity,
    0
  );

  if (itemCount === 0) {
    return {
      itemCount: 0,
      subtotal: 0,
      shippingFee: 0,
      total: 0,
      freeShippingRemaining: FREE_SHIPPING_THRESHOLD,
      qualifiesForFreeShipping: false,
    };
  }

  const qualifiesForFreeShipping = subtotal >= FREE_SHIPPING_THRESHOLD;
  const shippingFee = qualifiesForFreeShipping ? 0 : SHIPPING_RATES[deliveryZone];
  const freeShippingRemaining = Math.max(0, FREE_SHIPPING_THRESHOLD - subtotal);

  return {
    itemCount,
    subtotal,
    shippingFee,
    total: subtotal + shippingFee,
    freeShippingRemaining,
    qualifiesForFreeShipping,
  };
}

export function isValidBDPhone(raw: string): boolean {
  const cleaned = raw.replace(/[\s-]/g, '');
  return /^(\+?88)?01[3-9]\d{8}$/.test(cleaned);
}

export function validateCheckoutForm(
  form: CheckoutFormData
): CheckoutValidationErrors {
  const errors: CheckoutValidationErrors = {};

  if (form.fullName.trim().length < 2) {
    errors.fullName = 'Please enter your full name.';
  }

  if (!isValidBDPhone(form.phone.trim())) {
    errors.phone = 'Enter a valid 11-digit mobile number (e.g. 01712345678).';
  }

  if (
    form.email.trim().length > 0 &&
    !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email.trim())
  ) {
    errors.email = 'Please enter a valid email address.';
  }

  if (form.city.trim().length < 2) {
    errors.city = 'Please enter your city or district.';
  }

  if (form.address.trim().length < 8) {
    errors.address = 'Please enter your full street and area address.';
  }

  if (form.paymentMethod === 'bkash' || form.paymentMethod === 'nagad') {
    if (!isValidBDPhone(form.walletNumber.trim())) {
      errors.walletNumber = `Enter the 11-digit ${
        form.paymentMethod === 'bkash' ? 'bKash' : 'Nagad'
      } account number used for payment.`;
    }
    if (!/^[A-Za-z0-9]{6,18}$/.test(form.transactionId.trim())) {
      errors.transactionId = 'Enter a valid 6–18 character Transaction ID (TrxID).';
    }
  }

  return errors;
}

export function createOrderConfirmation(
  items: CartItem[],
  form: CheckoutFormData,
  orderNumberSuffix?: number
): OrderRecord {
  const summary = calculateCartSummary(items, form.deliveryZone);
  const code =
    orderNumberSuffix ?? Math.floor(10000 + Math.random() * 89999);

  return {
    orderId: `AUR-${code}`,
    createdAt: new Date().toISOString(),
    status:
      form.paymentMethod === 'cod'
        ? 'Confirmed — Preparing Shipment'
        : `Confirmed — ${form.paymentMethod === 'bkash' ? 'bKash' : 'Nagad'} Payment Recorded`,
    items: items.map((item) => ({ ...item })),
    summary,
    customer: {
      fullName: form.fullName.trim(),
      phone: form.phone.trim(),
      email: form.email.trim(),
      city: form.city.trim(),
      address: form.address.trim(),
      deliveryZone: form.deliveryZone,
      notes: form.notes.trim(),
    },
    payment: {
      method: form.paymentMethod,
      ...(form.paymentMethod !== 'cod'
        ? {
            walletNumber: form.walletNumber.trim(),
            transactionId: form.transactionId.trim().toUpperCase(),
          }
        : {}),
    },
  };
}
