export type Category =
  | 'Shop All'
  | 'Face Care'
  | 'Body Care'
  | 'Serum'
  | 'Moisturizer';

export type SkinTypeFilter =
  | 'All'
  | 'Dry & Sensitive'
  | 'Oily & Combination'
  | 'All Skin Types';

export type SortOption = 'featured' | 'price-asc' | 'price-desc' | 'name-asc';

export type PriceBracket = 'all' | 'under-1500' | '1500-2500' | 'over-2500';

export type DeliveryZone = 'inside-dhaka' | 'outside-dhaka';

export type PaymentMethod = 'cod' | 'bkash' | 'nagad';

export interface ProductVariant {
  size: string;
  price: number;
}

export interface Product {
  id: string;
  name: string;
  subtitle: string;
  category: Exclude<Category, 'Shop All'>;
  skinType: Exclude<SkinTypeFilter, 'All'>;
  image: string;
  imageAlt: string;
  tag?: string;
  description: string;
  keyIngredients: string[];
  howToUse: string;
  variants: ProductVariant[];
  featuredOrder: number;
}

export interface CartItem {
  productId: string;
  name: string;
  category: Exclude<Category, 'Shop All'>;
  image: string;
  size: string;
  unitPrice: number;
  quantity: number;
}

export interface CartSummary {
  itemCount: number;
  subtotal: number;
  shippingFee: number;
  total: number;
  freeShippingRemaining: number;
  qualifiesForFreeShipping: boolean;
}

export interface CheckoutFormData {
  fullName: string;
  phone: string;
  email: string;
  city: string;
  address: string;
  deliveryZone: DeliveryZone;
  paymentMethod: PaymentMethod;
  walletNumber: string;
  transactionId: string;
  notes: string;
}

export type CheckoutValidationErrors = Partial<Record<keyof CheckoutFormData, string>>;

export interface OrderRecord {
  orderId: string;
  createdAt: string;
  status: string;
  items: CartItem[];
  summary: CartSummary;
  customer: {
    fullName: string;
    phone: string;
    email: string;
    city: string;
    address: string;
    deliveryZone: DeliveryZone;
    notes: string;
  };
  payment: {
    method: PaymentMethod;
    walletNumber?: string;
    transactionId?: string;
  };
}
