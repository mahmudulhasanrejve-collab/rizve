import { FormEvent, useEffect, useState } from 'react';
import {
  ArrowLeft,
  CheckCircle2,
  Printer,
  ShieldCheck,
  Truck,
  X,
} from 'lucide-react';
import {
  CartItem,
  CheckoutFormData,
  CheckoutValidationErrors,
  OrderRecord,
  PaymentMethod,
} from '../types/store';
import {
  calculateCartSummary,
  createOrderConfirmation,
  formatBDT,
  SHIPPING_RATES,
  validateCheckoutForm,
} from '../utils/storeLogic';
import { ResilientImage } from './ResilientImage';

interface CheckoutModalProps {
  isOpen: boolean;
  items: CartItem[];
  confirmedOrder: OrderRecord | null;
  onClose: () => void;
  onOrderConfirmed: (order: OrderRecord) => void;
  onContinueShopping: () => void;
}

const INITIAL_FORM: CheckoutFormData = {
  fullName: '',
  phone: '',
  email: '',
  city: 'Dhaka',
  address: '',
  deliveryZone: 'inside-dhaka',
  paymentMethod: 'cod',
  walletNumber: '',
  transactionId: '',
  notes: '',
};

const PAYMENT_OPTIONS: Array<{
  id: PaymentMethod;
  title: string;
  subtitle: string;
  merchantAccount?: string;
}> = [
  {
    id: 'cod',
    title: 'Cash on Delivery (COD)',
    subtitle: 'Pay in cash when your sealed parcel arrives at your doorstep.',
  },
  {
    id: 'bkash',
    title: 'bKash Payment',
    subtitle: 'Send Money or Merchant Pay via bKash and submit your TrxID.',
    merchantAccount: '01700-000842',
  },
  {
    id: 'nagad',
    title: 'Nagad Payment',
    subtitle: 'Send Money or Merchant Pay via Nagad and submit your TrxID.',
    merchantAccount: '01800-000842',
  },
];

export function CheckoutModal({
  isOpen,
  items,
  confirmedOrder,
  onClose,
  onOrderConfirmed,
  onContinueShopping,
}: CheckoutModalProps) {
  const [form, setForm] = useState<CheckoutFormData>(INITIAL_FORM);
  const [errors, setErrors] = useState<CheckoutValidationErrors>({});

  useEffect(() => {
    if (!isOpen) return;
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handleKey);
    return () => window.removeEventListener('keydown', handleKey);
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  const summary = calculateCartSummary(items, form.deliveryZone);
  const selectedPaymentMeta = PAYMENT_OPTIONS.find(
    (p) => p.id === form.paymentMethod
  );

  const updateField = <K extends keyof CheckoutFormData>(
    key: K,
    value: CheckoutFormData[K]
  ) => {
    setForm((prev) => ({ ...prev, [key]: value }));
    if (errors[key]) {
      setErrors((prev) => {
        const next = { ...prev };
        delete next[key];
        return next;
      });
    }
  };

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    if (items.length === 0) return;

    const validationErrors = validateCheckoutForm(form);
    if (Object.keys(validationErrors).length > 0) {
      setErrors(validationErrors);
      return;
    }

    const order = createOrderConfirmation(items, form);
    setErrors({});
    setForm(INITIAL_FORM);
    onOrderConfirmed(order);
  };

  const formatPaymentLabel = (method: PaymentMethod) => {
    if (method === 'bkash') return 'bKash';
    if (method === 'nagad') return 'Nagad';
    return 'Cash on Delivery (COD)';
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-6 bg-black/50 backdrop-blur-[2px]"
      role="dialog"
      aria-modal="true"
      aria-labelledby="checkout-heading"
    >
      <div className="relative w-full max-w-5xl max-h-[92vh] overflow-y-auto bg-[#FAF9F6] border border-[#E4DFD5] rounded-lg shadow-2xl">
        {/* Top Modal Bar */}
        <div className="sticky top-0 z-10 bg-[#FAF9F6]/95 backdrop-blur-sm px-6 py-4 border-b border-[#E4DFD5] flex items-center justify-between gap-4">
          <div className="flex items-center gap-4">
            {!confirmedOrder && (
              <button
                type="button"
                onClick={onClose}
                aria-label="Back to shopping bag"
                className="inline-flex items-center gap-1.5 pr-4 border-r border-[#E4DFD5] text-sm text-[#66635B] hover:text-[#1C1B18] focus-visible:outline-2 focus-visible:outline-[#2C3E35] rounded-sm"
              >
                <ArrowLeft className="w-4 h-4" />
                <span className="hidden sm:inline">Back</span>
              </button>
            )}
            <h2
              id="checkout-heading"
              className="font-editorial text-2xl sm:text-3xl font-medium text-[#1C1B18]"
            >
              {confirmedOrder ? 'Order Confirmation' : 'Checkout'}
            </h2>
          </div>

          <button
            type="button"
            onClick={confirmedOrder ? onContinueShopping : onClose}
            aria-label="Close checkout"
            className="w-10 h-10 inline-flex items-center justify-center rounded-md text-[#1C1B18] hover:bg-[#F2EFE9]"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Confirmed Order Receipt View */}
        {confirmedOrder ? (
          <div
            className="p-6 sm:p-10 max-w-3xl mx-auto space-y-8"
            data-testid="order-confirmation-view"
          >
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-6 border-b border-[#E4DFD5]">
              <div className="flex items-start gap-3.5">
                <CheckCircle2
                  className="w-7 h-7 text-[#2C3E35] shrink-0 mt-0.5"
                  aria-hidden="true"
                />
                <div className="space-y-1">
                  <p className="text-xs font-medium uppercase tracking-wider text-[#2C3E35]">
                    {confirmedOrder.status}
                  </p>
                  <h3 className="font-editorial text-3xl text-[#1C1B18]">
                    Thank you, {confirmedOrder.customer.fullName}
                  </h3>
                  <p className="text-sm text-[#66635B]">
                    Your order has been received and logged for dispatch.
                  </p>
                </div>
              </div>

              <div className="sm:text-right">
                <span className="block text-xs uppercase tracking-wide text-[#66635B]">
                  Order Reference
                </span>
                <span
                  className="text-lg font-semibold text-[#1C1B18] tabular-nums"
                  data-testid="confirmed-order-id"
                >
                  {confirmedOrder.orderId}
                </span>
              </div>
            </div>

            {/* Customer & Payment Details */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
              <div className="p-5 bg-[#FFFFFF] border border-[#E4DFD5] rounded-lg space-y-2">
                <h4 className="text-xs font-medium uppercase tracking-wide text-[#66635B]">
                  Delivery Destination
                </h4>
                <p className="text-sm font-semibold text-[#1C1B18]">
                  {confirmedOrder.customer.fullName}
                </p>
                <p className="text-sm text-[#3A3832]">
                  {confirmedOrder.customer.phone}
                </p>
                <p className="text-sm text-[#3A3832]">
                  {confirmedOrder.customer.address
                    .toLowerCase()
                    .includes(confirmedOrder.customer.city.toLowerCase())
                    ? confirmedOrder.customer.address
                    : `${confirmedOrder.customer.address}, ${confirmedOrder.customer.city}`}
                </p>
                <p className="text-xs text-[#66635B]">
                  Zone:{' '}
                  {confirmedOrder.customer.deliveryZone === 'inside-dhaka'
                    ? 'Inside Dhaka (24–48 hrs)'
                    : 'Outside Dhaka (2–4 days)'}
                </p>
                {confirmedOrder.customer.notes && (
                  <p className="text-xs text-[#66635B] pt-1 border-t border-[#F2EFE9]">
                    Note: {confirmedOrder.customer.notes}
                  </p>
                )}
              </div>

              <div className="p-5 bg-[#FFFFFF] border border-[#E4DFD5] rounded-lg space-y-2">
                <h4 className="text-xs font-medium uppercase tracking-wide text-[#66635B]">
                  Payment Summary
                </h4>
                <p
                  className="text-sm font-semibold text-[#1C1B18]"
                  data-testid="confirmed-payment-method"
                >
                  {formatPaymentLabel(confirmedOrder.payment.method)}
                </p>
                {confirmedOrder.payment.method === 'cod' ? (
                  <p className="text-sm text-[#3A3832]">
                    Pay{' '}
                    <strong className="tabular-nums">
                      {formatBDT(confirmedOrder.summary.total)}
                    </strong>{' '}
                    in cash upon delivery.
                  </p>
                ) : (
                  <div className="space-y-1 text-sm text-[#3A3832]">
                    <p>
                      Sender Wallet:{' '}
                      <span className="font-medium tabular-nums">
                        {confirmedOrder.payment.walletNumber}
                      </span>
                    </p>
                    <p>
                      Transaction ID:{' '}
                      <span
                        className="font-semibold tabular-nums"
                        data-testid="confirmed-trx-id"
                      >
                        {confirmedOrder.payment.transactionId}
                      </span>
                    </p>
                  </div>
                )}
              </div>
            </div>

            {/* Itemized Receipt */}
            <div className="bg-[#FFFFFF] border border-[#E4DFD5] rounded-lg overflow-hidden">
              <div className="px-5 py-3.5 bg-[#F2EFE9] border-b border-[#E4DFD5]">
                <h4 className="text-xs font-medium uppercase tracking-wide text-[#1C1B18]">
                  Order Receipt
                </h4>
              </div>
              <ul className="divide-y divide-[#E4DFD5] px-5">
                {confirmedOrder.items.map((item) => (
                  <li
                    key={`${item.productId}-${item.size}`}
                    className="py-3.5 flex items-center justify-between gap-4 text-sm"
                  >
                    <div>
                      <p className="font-medium text-[#1C1B18]">{item.name}</p>
                      <p className="text-xs text-[#66635B]">
                        {item.size} × {item.quantity}
                      </p>
                    </div>
                    <span className="font-medium text-[#1C1B18] tabular-nums">
                      {formatBDT(item.unitPrice * item.quantity)}
                    </span>
                  </li>
                ))}
              </ul>
              <div className="px-5 py-4 bg-[#FAF9F6] border-t border-[#E4DFD5] space-y-2 text-sm">
                <div className="flex justify-between text-[#66635B]">
                  <span>Subtotal</span>
                  <span className="tabular-nums">
                    {formatBDT(confirmedOrder.summary.subtotal)}
                  </span>
                </div>
                <div className="flex justify-between text-[#66635B]">
                  <span>Delivery Fee</span>
                  <span className="tabular-nums">
                    {confirmedOrder.summary.shippingFee === 0
                      ? 'Free'
                      : formatBDT(confirmedOrder.summary.shippingFee)}
                  </span>
                </div>
                <div className="flex justify-between text-base font-semibold text-[#1C1B18] pt-2 border-t border-[#E4DFD5]">
                  <span>Total</span>
                  <span className="tabular-nums" data-testid="confirmed-total">
                    {formatBDT(confirmedOrder.summary.total)}
                  </span>
                </div>
              </div>
            </div>

            <div className="flex flex-col sm:flex-row items-center justify-end gap-3 pt-2">
              <button
                type="button"
                onClick={() => window.print()}
                className="w-full sm:w-auto min-h-[44px] px-5 py-2.5 border border-[#E4DFD5] bg-[#FFFFFF] text-[#1C1B18] text-sm font-medium rounded-md hover:bg-[#F2EFE9] inline-flex items-center justify-center gap-2 transition-colors"
              >
                <Printer className="w-4 h-4" aria-hidden="true" />
                <span>Print Receipt</span>
              </button>
              <button
                type="button"
                onClick={onContinueShopping}
                className="w-full sm:w-auto min-h-[44px] px-7 py-2.5 bg-[#2C3E35] text-[#FAF9F6] text-sm font-medium rounded-md hover:bg-[#1E2C25] transition-colors"
              >
                Continue Shopping
              </button>
            </div>
          </div>
        ) : (
          /* Checkout Form + Summary */
          <form
            onSubmit={handleSubmit}
            noValidate
            className="p-6 sm:p-8 grid grid-cols-1 lg:grid-cols-12 gap-8"
          >
            {/* Left Column: Customer Info & Payment */}
            <div className="lg:col-span-7 space-y-8">
              {/* Step 1: Customer Information */}
              <section className="space-y-4">
                <h3 className="font-editorial text-2xl text-[#1C1B18] pb-2 border-b border-[#E4DFD5]">
                  1. Customer &amp; Delivery Information
                </h3>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div className="space-y-1.5">
                    <label
                      htmlFor="checkout-fullName"
                      className="block text-sm font-medium text-[#1C1B18]"
                    >
                      Full Name <span className="text-[#991B1B]">*</span>
                    </label>
                    <input
                      id="checkout-fullName"
                      type="text"
                      value={form.fullName}
                      onChange={(e) => updateField('fullName', e.target.value)}
                      placeholder="e.g. Tasnim Tabassum"
                      aria-invalid={Boolean(errors.fullName)}
                      className="w-full min-h-[42px] px-3.5 py-2 bg-[#FFFFFF] border border-[#D8D2C6] rounded-md text-sm text-[#1C1B18] focus:outline-none focus:border-[#2C3E35]"
                    />
                    {errors.fullName && (
                      <p role="alert" className="text-xs text-[#991B1B]">
                        {errors.fullName}
                      </p>
                    )}
                  </div>

                  <div className="space-y-1.5">
                    <label
                      htmlFor="checkout-phone"
                      className="block text-sm font-medium text-[#1C1B18]"
                    >
                      Mobile Number <span className="text-[#991B1B]">*</span>
                    </label>
                    <input
                      id="checkout-phone"
                      type="tel"
                      value={form.phone}
                      onChange={(e) => updateField('phone', e.target.value)}
                      placeholder="017XXXXXXXX"
                      aria-invalid={Boolean(errors.phone)}
                      className="w-full min-h-[42px] px-3.5 py-2 bg-[#FFFFFF] border border-[#D8D2C6] rounded-md text-sm text-[#1C1B18] focus:outline-none focus:border-[#2C3E35]"
                    />
                    {errors.phone && (
                      <p role="alert" className="text-xs text-[#991B1B]">
                        {errors.phone}
                      </p>
                    )}
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div className="space-y-1.5">
                    <label
                      htmlFor="checkout-city"
                      className="block text-sm font-medium text-[#1C1B18]"
                    >
                      City / District <span className="text-[#991B1B]">*</span>
                    </label>
                    <input
                      id="checkout-city"
                      type="text"
                      value={form.city}
                      onChange={(e) => updateField('city', e.target.value)}
                      placeholder="e.g. Dhaka, Chattogram, Sylhet"
                      aria-invalid={Boolean(errors.city)}
                      className="w-full min-h-[42px] px-3.5 py-2 bg-[#FFFFFF] border border-[#D8D2C6] rounded-md text-sm text-[#1C1B18] focus:outline-none focus:border-[#2C3E35]"
                    />
                    {errors.city && (
                      <p role="alert" className="text-xs text-[#991B1B]">
                        {errors.city}
                      </p>
                    )}
                  </div>

                  <div className="space-y-1.5">
                    <label
                      htmlFor="checkout-email"
                      className="block text-sm font-medium text-[#1C1B18]"
                    >
                      Email Address (Optional)
                    </label>
                    <input
                      id="checkout-email"
                      type="email"
                      value={form.email}
                      onChange={(e) => updateField('email', e.target.value)}
                      placeholder="you@example.com"
                      aria-invalid={Boolean(errors.email)}
                      className="w-full min-h-[42px] px-3.5 py-2 bg-[#FFFFFF] border border-[#D8D2C6] rounded-md text-sm text-[#1C1B18] focus:outline-none focus:border-[#2C3E35]"
                    />
                    {errors.email && (
                      <p role="alert" className="text-xs text-[#991B1B]">
                        {errors.email}
                      </p>
                    )}
                  </div>
                </div>

                {/* Delivery Zone */}
                <fieldset className="space-y-2">
                  <legend className="block text-sm font-medium text-[#1C1B18]">
                    Delivery Zone
                  </legend>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    {(
                      [
                        {
                          id: 'inside-dhaka',
                          label: 'Inside Dhaka',
                          eta: '24–48 hours',
                          fee: SHIPPING_RATES['inside-dhaka'],
                        },
                        {
                          id: 'outside-dhaka',
                          label: 'Outside Dhaka',
                          eta: '2–4 business days',
                          fee: SHIPPING_RATES['outside-dhaka'],
                        },
                      ] as const
                    ).map((zone) => {
                      const checked = form.deliveryZone === zone.id;
                      const displayFee = summary.qualifiesForFreeShipping
                        ? 'Free'
                        : formatBDT(zone.fee);
                      return (
                        <label
                          key={zone.id}
                          className={`flex items-center justify-between p-3.5 rounded-md border cursor-pointer transition-colors ${
                            checked
                              ? 'bg-[#FFFFFF] border-[#2C3E35]'
                              : 'bg-[#FAF9F6] border-[#D8D2C6] hover:border-[#9E978B]'
                          }`}
                        >
                          <span className="flex items-center gap-2.5">
                            <input
                              type="radio"
                              name="deliveryZone"
                              value={zone.id}
                              checked={checked}
                              onChange={() => updateField('deliveryZone', zone.id)}
                              className="accent-[#2C3E35] w-4 h-4"
                            />
                            <span>
                              <span className="block text-sm font-medium text-[#1C1B18]">
                                {zone.label}
                              </span>
                              <span className="block text-xs text-[#66635B]">
                                {zone.eta}
                              </span>
                            </span>
                          </span>
                          <span className="text-sm font-semibold text-[#1C1B18] tabular-nums">
                            {displayFee}
                          </span>
                        </label>
                      );
                    })}
                  </div>
                </fieldset>

                <div className="space-y-1.5">
                  <label
                    htmlFor="checkout-address"
                    className="block text-sm font-medium text-[#1C1B18]"
                  >
                    Street Address &amp; Area <span className="text-[#991B1B]">*</span>
                  </label>
                  <textarea
                    id="checkout-address"
                    rows={2}
                    value={form.address}
                    onChange={(e) => updateField('address', e.target.value)}
                    placeholder="House / Flat number, Road, Block / Sector, Area"
                    aria-invalid={Boolean(errors.address)}
                    className="w-full px-3.5 py-2.5 bg-[#FFFFFF] border border-[#D8D2C6] rounded-md text-sm text-[#1C1B18] focus:outline-none focus:border-[#2C3E35]"
                  />
                  {errors.address && (
                    <p role="alert" className="text-xs text-[#991B1B]">
                      {errors.address}
                    </p>
                  )}
                </div>

                <div className="space-y-1.5">
                  <label
                    htmlFor="checkout-notes"
                    className="block text-sm font-medium text-[#1C1B18]"
                  >
                    Delivery Instructions (Optional)
                  </label>
                  <input
                    id="checkout-notes"
                    type="text"
                    value={form.notes}
                    onChange={(e) => updateField('notes', e.target.value)}
                    placeholder="Preferred delivery window or landmark"
                    className="w-full min-h-[42px] px-3.5 py-2 bg-[#FFFFFF] border border-[#D8D2C6] rounded-md text-sm text-[#1C1B18] focus:outline-none focus:border-[#2C3E35]"
                  />
                </div>
              </section>

              {/* Step 2: Payment Method (COD, bKash, Nagad) */}
              <section className="space-y-4">
                <h3 className="font-editorial text-2xl text-[#1C1B18] pb-2 border-b border-[#E4DFD5]">
                  2. Payment Method
                </h3>

                <div className="space-y-3" role="radiogroup" aria-label="Payment method">
                  {PAYMENT_OPTIONS.map((option) => {
                    const isSelected = form.paymentMethod === option.id;
                    return (
                      <label
                        key={option.id}
                        className={`block p-4 rounded-md border cursor-pointer transition-colors ${
                          isSelected
                            ? 'bg-[#FFFFFF] border-[#2C3E35]'
                            : 'bg-[#FAF9F6] border-[#D8D2C6] hover:border-[#9E978B]'
                        }`}
                      >
                        <div className="flex items-start gap-3">
                          <input
                            type="radio"
                            name="paymentMethod"
                            value={option.id}
                            checked={isSelected}
                            onChange={() => updateField('paymentMethod', option.id)}
                            className="mt-1 accent-[#2C3E35] w-4 h-4 shrink-0"
                          />
                          <div className="flex-1 space-y-1">
                            <span className="block text-sm font-semibold text-[#1C1B18]">
                              {option.title}
                            </span>
                            <span className="block text-xs text-[#66635B]">
                              {option.subtitle}
                            </span>
                          </div>
                        </div>
                      </label>
                    );
                  })}
                </div>

                {/* Mobile Wallet Verification Fields for bKash or Nagad */}
                {(form.paymentMethod === 'bkash' ||
                  form.paymentMethod === 'nagad') && (
                  <div
                    className="p-5 bg-[#F2EFE9] border border-[#E4DFD5] rounded-md space-y-4"
                    data-testid="mobile-wallet-panel"
                  >
                    <div className="text-sm text-[#1C1B18] space-y-1">
                      <p className="font-medium">
                        {form.paymentMethod === 'bkash' ? 'bKash' : 'Nagad'} Send Money / Payment Instructions
                      </p>
                      <p className="text-xs text-[#3A3832] leading-relaxed">
                        Send{' '}
                        <strong className="tabular-nums font-semibold">
                          {formatBDT(summary.total)}
                        </strong>{' '}
                        to our official{' '}
                        {form.paymentMethod === 'bkash' ? 'bKash' : 'Nagad'} number{' '}
                        <strong className="tabular-nums">
                          {selectedPaymentMeta?.merchantAccount}
                        </strong>
                        , then enter your sender number and Transaction ID below.
                      </p>
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                      <div className="space-y-1.5">
                        <label
                          htmlFor="checkout-walletNumber"
                          className="block text-sm font-medium text-[#1C1B18]"
                        >
                          Sender {form.paymentMethod === 'bkash' ? 'bKash' : 'Nagad'} Number <span className="text-[#991B1B]">*</span>
                        </label>
                        <input
                          id="checkout-walletNumber"
                          type="tel"
                          value={form.walletNumber}
                          onChange={(e) =>
                            updateField('walletNumber', e.target.value)
                          }
                          placeholder="01XXXXXXXXX"
                          aria-invalid={Boolean(errors.walletNumber)}
                          className="w-full min-h-[42px] px-3.5 py-2 bg-[#FFFFFF] border border-[#D8D2C6] rounded-md text-sm text-[#1C1B18] focus:outline-none focus:border-[#2C3E35]"
                        />
                        {errors.walletNumber && (
                          <p role="alert" className="text-xs text-[#991B1B]">
                            {errors.walletNumber}
                          </p>
                        )}
                      </div>

                      <div className="space-y-1.5">
                        <label
                          htmlFor="checkout-transactionId"
                          className="block text-sm font-medium text-[#1C1B18]"
                        >
                          Transaction ID (TrxID) <span className="text-[#991B1B]">*</span>
                        </label>
                        <input
                          id="checkout-transactionId"
                          type="text"
                          value={form.transactionId}
                          onChange={(e) =>
                            updateField('transactionId', e.target.value)
                          }
                          placeholder="e.g. 9K7A2M4P1X"
                          aria-invalid={Boolean(errors.transactionId)}
                          className="w-full min-h-[42px] px-3.5 py-2 bg-[#FFFFFF] border border-[#D8D2C6] rounded-md text-sm text-[#1C1B18] uppercase focus:outline-none focus:border-[#2C3E35]"
                        />
                        {errors.transactionId && (
                          <p role="alert" className="text-xs text-[#991B1B]">
                            {errors.transactionId}
                          </p>
                        )}
                      </div>
                    </div>
                  </div>
                )}
              </section>
            </div>

            {/* Right Column: Order Summary */}
            <aside className="lg:col-span-5">
              <div className="lg:sticky lg:top-24 bg-[#FFFFFF] border border-[#E4DFD5] rounded-lg p-6 space-y-5">
                <h3 className="font-editorial text-2xl text-[#1C1B18] pb-3 border-b border-[#E4DFD5]">
                  Order Summary
                </h3>

                <ul className="divide-y divide-[#F2EFE9] max-h-64 overflow-y-auto pr-1">
                  {items.map((item) => (
                    <li
                      key={`${item.productId}-${item.size}`}
                      className="py-3 first:pt-0 flex items-center gap-3"
                    >
                      <div className="w-14 h-14 rounded-md overflow-hidden bg-[#F2EFE9] border border-[#E4DFD5] shrink-0">
                        <ResilientImage
                          src={item.image}
                          alt={item.name}
                          fallbackTitle={item.name}
                          className="w-full h-full object-cover"
                        />
                      </div>
                      <div className="flex-1 min-w-0">
                        <p className="text-sm font-medium text-[#1C1B18] truncate">
                          {item.name}
                        </p>
                        <p className="text-xs text-[#66635B]">
                          {item.size} × {item.quantity}
                        </p>
                      </div>
                      <span className="text-sm font-semibold text-[#1C1B18] tabular-nums shrink-0">
                        {formatBDT(item.unitPrice * item.quantity)}
                      </span>
                    </li>
                  ))}
                </ul>

                <div className="pt-3 border-t border-[#E4DFD5] space-y-2 text-sm">
                  <div className="flex justify-between text-[#66635B]">
                    <span>Subtotal ({summary.itemCount} items)</span>
                    <span className="tabular-nums">{formatBDT(summary.subtotal)}</span>
                  </div>
                  <div className="flex justify-between text-[#66635B]">
                    <span>
                      Delivery (
                      {form.deliveryZone === 'inside-dhaka'
                        ? 'Inside Dhaka'
                        : 'Outside Dhaka'}
                      )
                    </span>
                    <span className="tabular-nums">
                      {summary.shippingFee === 0
                        ? 'Free'
                        : formatBDT(summary.shippingFee)}
                    </span>
                  </div>
                  <div className="flex justify-between items-baseline pt-3 border-t border-[#E4DFD5] text-base font-semibold text-[#1C1B18]">
                    <span>Total Payable</span>
                    <span
                      className="text-xl tabular-nums"
                      data-testid="checkout-total"
                    >
                      {formatBDT(summary.total)}
                    </span>
                  </div>
                </div>

                <button
                  type="submit"
                  className="w-full min-h-[48px] px-6 py-3 bg-[#2C3E35] text-[#FAF9F6] text-sm font-medium rounded-md hover:bg-[#1E2C25] transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#2C3E35]"
                >
                  Confirm Order · {formatBDT(summary.total)}
                </button>

                <div className="pt-2 flex items-center justify-between text-xs text-[#66635B] gap-3">
                  <span className="inline-flex items-center gap-1.5">
                    <ShieldCheck className="w-4 h-4 text-[#2C3E35]" aria-hidden="true" />
                    Authentic Small-Batch
                  </span>
                  <span className="inline-flex items-center gap-1.5">
                    <Truck className="w-4 h-4 text-[#2C3E35]" aria-hidden="true" />
                    Sealed Courier Dispatch
                  </span>
                </div>
              </div>
            </aside>
          </form>
        )}
      </div>
    </div>
  );
}
