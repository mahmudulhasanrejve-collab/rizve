import test from 'node:test';
import assert from 'node:assert/strict';
import { PRODUCTS } from '../data/products';
import {
  addToCart,
  calculateCartSummary,
  createOrderConfirmation,
  filterAndSortProducts,
  formatBDT,
  removeFromCart,
  updateCartQuantity,
  validateCheckoutForm,
} from './storeLogic';
import { CheckoutFormData } from '../types/store';

test('formatBDT renders Taka symbol and thousand separators', () => {
  assert.equal(formatBDT(1450), '৳1,450');
  assert.equal(formatBDT(80), '৳80');
});

test('filterAndSortProducts filters by category, search query, and price sort', () => {
  const serums = filterAndSortProducts(PRODUCTS, {
    category: 'Serum',
    searchQuery: '',
    skinType: 'All',
    priceBracket: 'all',
    sortBy: 'price-desc',
  });
  assert.equal(serums.length, 2);
  assert.equal(serums[0].id, 'rosehip-night-elixir');

  const ceramideMatches = filterAndSortProducts(PRODUCTS, {
    category: 'Shop All',
    searchQuery: 'ceramide',
    skinType: 'All',
    priceBracket: 'all',
    sortBy: 'featured',
  });
  assert.equal(ceramideMatches.length, 2);

  const exactCreamMatches = filterAndSortProducts(PRODUCTS, {
    category: 'Shop All',
    searchQuery: 'ceramide cloud',
    skinType: 'All',
    priceBracket: 'all',
    sortBy: 'featured',
  });
  assert.equal(exactCreamMatches.length, 1);
  assert.equal(exactCreamMatches[0].id, 'ceramide-cloud-cream');

  const emptySearch = filterAndSortProducts(PRODUCTS, {
    category: 'Body Care',
    searchQuery: 'nonexistent-elixir',
    skinType: 'All',
    priceBracket: 'all',
    sortBy: 'featured',
  });
  assert.equal(emptySearch.length, 0);
});

test('cart add, quantity increment/decrement, and removal calculate shipping threshold accurately', () => {
  const cleanser = PRODUCTS.find((p) => p.id === 'smoked-sage-cleanser')!;
  const serum = PRODUCTS.find((p) => p.id === 'luminous-c-serum')!;

  let cart = addToCart([], cleanser, '150 ml', 1);
  let summary = calculateCartSummary(cart, 'inside-dhaka');
  assert.equal(summary.itemCount, 1);
  assert.equal(summary.subtotal, 980);
  assert.equal(summary.shippingFee, 80);
  assert.equal(summary.total, 1060);
  assert.equal(summary.qualifiesForFreeShipping, false);

  cart = addToCart(cart, serum, '50 ml', 1);
  summary = calculateCartSummary(cart, 'outside-dhaka');
  assert.equal(summary.itemCount, 2);
  assert.equal(summary.subtotal, 3130);
  assert.equal(summary.shippingFee, 0);
  assert.equal(summary.qualifiesForFreeShipping, true);
  assert.equal(summary.total, 3130);

  cart = updateCartQuantity(cart, cleanser.id, '150 ml', -1);
  assert.equal(cart.length, 1);

  cart = removeFromCart(cart, serum.id, '50 ml');
  summary = calculateCartSummary(cart, 'inside-dhaka');
  assert.equal(summary.itemCount, 0);
  assert.equal(summary.total, 0);
});

test('validateCheckoutForm enforces required fields and bKash/Nagad transaction details', () => {
  const baseForm: CheckoutFormData = {
    fullName: '',
    phone: '123',
    email: 'invalid-email',
    city: '',
    address: 'Short',
    deliveryZone: 'inside-dhaka',
    paymentMethod: 'bkash',
    walletNumber: '01111',
    transactionId: '12',
    notes: '',
  };

  const invalidErrors = validateCheckoutForm(baseForm);
  assert.ok(invalidErrors.fullName);
  assert.ok(invalidErrors.phone);
  assert.ok(invalidErrors.email);
  assert.ok(invalidErrors.city);
  assert.ok(invalidErrors.address);
  assert.ok(invalidErrors.walletNumber);
  assert.ok(invalidErrors.transactionId);

  const codValidForm: CheckoutFormData = {
    fullName: 'Nadia Rahman',
    phone: '01712345678',
    email: 'nadia@example.com',
    city: 'Dhaka',
    address: 'House 14, Road 6, Banani',
    deliveryZone: 'inside-dhaka',
    paymentMethod: 'cod',
    walletNumber: '',
    transactionId: '',
    notes: 'Call before delivery',
  };
  assert.deepEqual(validateCheckoutForm(codValidForm), {});

  const nagadValidForm: CheckoutFormData = {
    ...codValidForm,
    paymentMethod: 'nagad',
    walletNumber: '+8801812345678',
    transactionId: 'NGD94821X',
  };
  assert.deepEqual(validateCheckoutForm(nagadValidForm), {});

  const order = createOrderConfirmation(
    addToCart([], PRODUCTS[0], '30 ml', 2),
    nagadValidForm,
    40421
  );
  assert.equal(order.orderId, 'AUR-40421');
  assert.equal(order.payment.method, 'nagad');
  assert.equal(order.payment.transactionId, 'NGD94821X');
  assert.equal(order.summary.total, 2900);
});
