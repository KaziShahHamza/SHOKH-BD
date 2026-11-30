// Guest and logged-in Cash on Delivery (COD) checkout view.
// Features cascading BD Division -> District dropdowns, saved addresses, and live fee calculation.

'use client';

import {
  BD_DISTRICTS_BY_DIVISION,
  BD_DIVISIONS,
  BD_PHONE_REGEX,
  createOrderSchema,
  getDeliveryZoneForDistrict,
  type Address,
  type BdDivision,
  type Order,
} from '@shokh/shared';
import { Check, Lock, ShoppingBag } from 'lucide-react';
import Image from 'next/image';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useEffect, useState, type FormEvent } from 'react';
import { useAuth } from '@/context/AuthContext';
import { useCart } from '@/context/CartContext';
import { useStoreSettings } from '@/context/StoreSettingsContext';
import { api, ApiError } from '@/lib/api';
import { formatAttributes, formatBdt } from '@/lib/format';

// --- Component ---

export function CheckoutView() {
  const router = useRouter();
  const { user, isAuthenticated } = useAuth();
  const { items, itemCount, subtotal, clearCart } = useCart();
  const { insideDhakaFee, outsideDhakaFee, freeShippingThreshold } =
    useStoreSettings();

  const [savedAddresses, setSavedAddresses] = useState<Address[]>([]);
  const [name, setName] = useState('');
  const [phone, setPhone] = useState('');
  const [email, setEmail] = useState('');
  const [division, setDivision] = useState<BdDivision>('Dhaka');
  const [district, setDistrict] = useState<string>('Dhaka');
  const [addressLine, setAddressLine] = useState('');
  const [note, setNote] = useState('');

  const [errorMessage, setErrorMessage] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);

  useEffect(() => {
    if (user) {
      setName((prev) => prev || user.name || '');
      setPhone((prev) => prev || user.phone || '');
      setEmail((prev) => prev || user.email || '');
    }
  }, [user]);

  useEffect(() => {
    if (!isAuthenticated) {
      setSavedAddresses([]);
      return;
    }
    let active = true;
    api
      .get<{ addresses: Address[] }>('/auth/addresses')
      .then((data) => {
        if (!active) {
          return;
        }
        const list = data.addresses ?? [];
        setSavedAddresses(list);
        const def = list.find((a) => a.isDefault) ?? list[0];
        if (def) {
          setName((prev) => prev || def.recipientName);
          setPhone((prev) => prev || def.phone);
          setDivision(def.division);
          setDistrict(def.district);
          setAddressLine((prev) => prev || def.addressLine);
        }
      })
      .catch(() => {
        if (active) {
          setSavedAddresses([]);
        }
      });

    return () => {
      active = false;
    };
  }, [isAuthenticated]);

  const districts = BD_DISTRICTS_BY_DIVISION[division];
  const zone = getDeliveryZoneForDistrict(district);
  const qualifiesForFreeShipping =
    typeof freeShippingThreshold === 'number' &&
    freeShippingThreshold > 0 &&
    subtotal >= freeShippingThreshold;
  const deliveryFee = qualifiesForFreeShipping
    ? 0
    : zone === 'INSIDE_DHAKA'
      ? insideDhakaFee
      : outsideDhakaFee;
  const totalPayable = subtotal + deliveryFee;

  const handleDivisionChange = (nextDivision: BdDivision) => {
    setDivision(nextDivision);
    const firstDistrict = BD_DISTRICTS_BY_DIVISION[nextDivision][0] ?? '';
    setDistrict(firstDistrict);
  };

  const applySavedAddress = (addr: Address) => {
    setName(addr.recipientName);
    setPhone(addr.phone);
    setDivision(addr.division);
    setDistrict(addr.district);
    setAddressLine(addr.addressLine);
  };

  const handleSubmit = async (event: FormEvent) => {
    event.preventDefault();
    setErrorMessage('');

    if (items.length === 0) {
      setErrorMessage('Your bag is empty.');
      return;
    }

    if (!BD_PHONE_REGEX.test(phone.trim())) {
      setErrorMessage(
        'Please enter a valid 11-digit Bangladesh phone number (e.g. 01712345678).',
      );
      return;
    }

    const payload = {
      customer: {
        name: name.trim(),
        phone: phone.trim(),
        email: email.trim() || undefined,
      },
      shippingAddress: {
        division,
        district,
        addressLine: addressLine.trim(),
        note: note.trim() || undefined,
      },
      items: items.map((item) => ({
        productId: item.productId,
        variantId: item.variantId,
        quantity: item.quantity,
      })),
      paymentMethod: 'COD' as const,
    };

    const parsed = createOrderSchema.safeParse(payload);
    if (!parsed.success) {
      setErrorMessage(
        parsed.error.issues[0]?.message ??
          'Please check your checkout details.',
      );
      return;
    }

    setIsSubmitting(true);
    try {
      const response = await api.post<{ order: Order }>('/orders', parsed.data);
      const created = response.order;
      try {
        window.sessionStorage.setItem(
          `shokh_last_order_${created.orderNumber}`,
          JSON.stringify(created),
        );
      } catch {
        // Ignore sessionStorage errors.
      }
      clearCart();
      router.push(
        `/order/${encodeURIComponent(created.orderNumber)}?phone=${encodeURIComponent(created.customer.phone)}`,
      );
    } catch (error) {
      if (error instanceof ApiError) {
        setErrorMessage(error.message);
      } else {
        setErrorMessage('Unable to place order. Please try again.');
      }
    } finally {
      setIsSubmitting(false);
    }
  };

  if (items.length === 0) {
    return (
      <div className="mx-auto max-w-container px-4 py-20 text-center sm:px-6 lg:px-8">
        <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-full bg-bg-surface text-text-secondary">
          <ShoppingBag className="h-6 w-6" strokeWidth={1.5} />
        </div>
        <h1 className="mt-4 text-2xl font-medium text-text-primary">
          Your bag is empty
        </h1>
        <p className="mt-2 text-sm text-text-secondary">
          Add items to your bag before proceeding to Cash on Delivery checkout.
        </p>
        <Link
          href="/shop"
          className="mt-6 inline-flex h-11 items-center justify-center rounded-xs bg-accent-primary px-7 text-xs font-medium text-text-inverse hover:bg-accent-primaryHover"
        >
          Browse Collection
        </Link>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-container px-4 py-8 sm:px-6 lg:px-8 lg:py-10">
      {/* Header */}
      <div className="mb-8 flex flex-wrap items-center justify-between gap-4 border-b border-border-subtle pb-5">
        <div>
          <nav aria-label="Breadcrumb" className="text-xs text-text-secondary">
            <Link href="/" className="hover:text-text-primary">
              Home
            </Link>
            <span className="mx-2">/</span>
            <span className="text-text-primary">Checkout</span>
          </nav>
          <h1 className="mt-2 text-2xl font-medium tracking-[-0.6px] text-text-primary sm:text-[30px]">
            Cash on Delivery Checkout
          </h1>
        </div>

        <div className="inline-flex items-center gap-2 font-mono text-[11px] uppercase tracking-wider text-text-secondary">
          <Lock className="h-3.5 w-3.5 text-accent-gold" />
          <span>SECURE BD CHECKOUT</span>
        </div>
      </div>

      <form
        onSubmit={handleSubmit}
        className="grid grid-cols-1 gap-8 lg:grid-cols-12 lg:gap-10"
      >
        {/* Left Form Column */}
        <div className="space-y-8 lg:col-span-7">
          {savedAddresses.length > 0 && (
            <div className="rounded-xs border border-border-subtle bg-bg-card p-5">
              <p className="mb-3 text-xs font-medium uppercase tracking-wider text-text-secondary">
                Use Saved Address
              </p>
              <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2">
                {savedAddresses.map((addr) => (
                  <button
                    key={addr.id}
                    type="button"
                    onClick={() => applySavedAddress(addr)}
                    className="rounded-xs border border-border-strong bg-bg-primary p-3 text-left transition-colors hover:border-accent-gold"
                  >
                    <p className="text-xs font-semibold text-text-primary">
                      {addr.label} · {addr.district}
                    </p>
                    <p className="mt-0.5 truncate text-xs text-text-secondary">
                      {addr.addressLine}
                    </p>
                  </button>
                ))}
              </div>
            </div>
          )}

          {/* 1. Contact Details */}
          <section className="rounded-xs border border-border-subtle bg-bg-card p-5 sm:p-6">
            <h2 className="text-base font-medium text-text-primary">
              1. Contact Details
            </h2>
            <div className="mt-4 grid grid-cols-1 gap-4 sm:grid-cols-2">
              <div>
                <label
                  htmlFor="checkout-name"
                  className="mb-1.5 block text-xs font-medium text-text-secondary"
                >
                  Full Name *
                </label>
                <input
                  id="checkout-name"
                  type="text"
                  required
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="Tanvir Ahmed"
                  className="h-11 w-full rounded-xs border border-border-strong bg-bg-card px-3.5 text-sm text-text-primary placeholder:text-text-muted focus:border-border-focus focus:outline-none"
                />
              </div>

              <div>
                <label
                  htmlFor="checkout-phone"
                  className="mb-1.5 block text-xs font-medium text-text-secondary"
                >
                  Bangladesh Phone *
                </label>
                <input
                  id="checkout-phone"
                  type="tel"
                  required
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  placeholder="01712345678"
                  className="h-11 w-full rounded-xs border border-border-strong bg-bg-card px-3.5 font-mono text-sm text-text-primary placeholder:text-text-muted focus:border-border-focus focus:outline-none"
                />
              </div>

              <div className="sm:col-span-2">
                <label
                  htmlFor="checkout-email"
                  className="mb-1.5 block text-xs font-medium text-text-secondary"
                >
                  Email (Optional — for order confirmation)
                </label>
                <input
                  id="checkout-email"
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="tanvir@example.com"
                  className="h-11 w-full rounded-xs border border-border-strong bg-bg-card px-3.5 text-sm text-text-primary placeholder:text-text-muted focus:border-border-focus focus:outline-none"
                />
              </div>
            </div>
          </section>

          {/* 2. Bangladesh Delivery Address */}
          <section className="rounded-xs border border-border-subtle bg-bg-card p-5 sm:p-6">
            <h2 className="text-base font-medium text-text-primary">
              2. Bangladesh Delivery Address
            </h2>
            <div className="mt-4 grid grid-cols-1 gap-4 sm:grid-cols-2">
              <div>
                <label
                  htmlFor="checkout-division"
                  className="mb-1.5 block text-xs font-medium text-text-secondary"
                >
                  Division *
                </label>
                <select
                  id="checkout-division"
                  value={division}
                  onChange={(e) =>
                    handleDivisionChange(e.target.value as BdDivision)
                  }
                  className="h-11 w-full rounded-xs border border-border-strong bg-bg-card px-3.5 text-sm text-text-primary focus:border-border-focus focus:outline-none"
                >
                  {BD_DIVISIONS.map((div) => (
                    <option key={div} value={div}>
                      {div}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label
                  htmlFor="checkout-district"
                  className="mb-1.5 block text-xs font-medium text-text-secondary"
                >
                  District *
                </label>
                <select
                  id="checkout-district"
                  value={district}
                  onChange={(e) => setDistrict(e.target.value)}
                  className="h-11 w-full rounded-xs border border-border-strong bg-bg-card px-3.5 text-sm text-text-primary focus:border-border-focus focus:outline-none"
                >
                  {districts.map((dist) => (
                    <option key={dist} value={dist}>
                      {dist}
                      {dist === 'Dhaka'
                        ? ` (Inside Dhaka · ${formatBdt(insideDhakaFee)})`
                        : ''}
                    </option>
                  ))}
                </select>
              </div>

              <div className="sm:col-span-2">
                <label
                  htmlFor="checkout-address"
                  className="mb-1.5 block text-xs font-medium text-text-secondary"
                >
                  Full Delivery Address (House, Road, Area / Thana) *
                </label>
                <input
                  id="checkout-address"
                  type="text"
                  required
                  value={addressLine}
                  onChange={(e) => setAddressLine(e.target.value)}
                  placeholder="House 14, Road 6, Dhanmondi, Dhaka 1205"
                  className="h-11 w-full rounded-xs border border-border-strong bg-bg-card px-3.5 text-sm text-text-primary placeholder:text-text-muted focus:border-border-focus focus:outline-none"
                />
              </div>

              <div className="sm:col-span-2">
                <label
                  htmlFor="checkout-note"
                  className="mb-1.5 block text-xs font-medium text-text-secondary"
                >
                  Delivery Note (Optional)
                </label>
                <input
                  id="checkout-note"
                  type="text"
                  value={note}
                  onChange={(e) => setNote(e.target.value)}
                  placeholder="Call before arriving at the gate"
                  className="h-11 w-full rounded-xs border border-border-strong bg-bg-card px-3.5 text-sm text-text-primary placeholder:text-text-muted focus:border-border-focus focus:outline-none"
                />
              </div>
            </div>
          </section>

          {/* 3. Payment Method */}
          <section className="rounded-xs border border-border-subtle bg-bg-card p-5 sm:p-6">
            <h2 className="text-base font-medium text-text-primary">
              3. Payment Method
            </h2>
            <div className="mt-4 space-y-3">
              <div className="flex items-start gap-3.5 rounded-xs border-[1.5px] border-accent-gold bg-bg-card p-4">
                <span className="mt-0.5 flex h-4 w-4 shrink-0 items-center justify-center rounded-full bg-bg-inverse text-accent-gold">
                  <Check className="h-2.5 w-2.5" strokeWidth={3} />
                </span>
                <div>
                  <p className="text-sm font-medium text-text-primary">
                    Cash on Delivery (COD)
                  </p>
                  <p className="mt-0.5 text-xs text-text-secondary">
                    Pay in cash when your parcel is delivered anywhere in
                    Bangladesh.
                  </p>
                </div>
              </div>

              <div className="rounded-xs border border-border-subtle bg-bg-surface px-4 py-3 text-xs text-text-muted">
                bKash / Nagad / Card — Coming in Phase 2
              </div>
            </div>
          </section>
        </div>

        {/* Right Summary Column */}
        <div className="lg:col-span-5">
          <div className="sticky top-24 rounded-xs border border-border-subtle bg-bg-card p-6">
            <h2 className="text-lg font-medium text-text-primary">
              Order Summary ({itemCount} {itemCount === 1 ? 'item' : 'items'})
            </h2>

            <ul className="mt-5 divide-y divide-border-subtle">
              {items.map((item) => (
                <li key={item.variantId} className="flex gap-3.5 py-3.5">
                  <div className="relative h-20 w-16 shrink-0 overflow-hidden rounded-xs border border-border-subtle bg-bg-surface">
                    {item.imageUrl ? (
                      <Image
                        src={item.imageUrl}
                        alt={item.title}
                        fill
                        sizes="64px"
                        className="object-cover"
                      />
                    ) : (
                      <div className="flex h-full w-full items-center justify-center text-[9px] text-text-muted">
                        SHOKH
                      </div>
                    )}
                  </div>
                  <div className="flex flex-1 items-start justify-between gap-2">
                    <div>
                      <p className="text-sm font-medium text-text-primary">
                        {item.title}
                      </p>
                      <p className="mt-0.5 text-xs text-text-secondary">
                        {formatAttributes(item.attributes)}
                        {formatAttributes(item.attributes)
                          ? ' · '
                          : ''}Qty: {item.quantity}
                      </p>
                    </div>
                    <p className="shrink-0 text-sm font-medium text-text-primary">
                      {formatBdt(item.unitPrice * item.quantity)}
                    </p>
                  </div>
                </li>
              ))}
            </ul>

            <div className="mt-4 space-y-2.5 border-t border-border-subtle pt-4 text-sm">
              <div className="flex items-center justify-between">
                <span className="text-text-secondary">Subtotal</span>
                <span className="font-medium text-text-primary">
                  {formatBdt(subtotal)}
                </span>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-text-secondary">
                  Delivery (
                  {zone === 'INSIDE_DHAKA' ? 'Inside Dhaka' : 'Outside Dhaka'})
                </span>
                {qualifiesForFreeShipping ? (
                  <span className="font-medium text-semantic-success">
                    FREE (Over {formatBdt(freeShippingThreshold!)})
                  </span>
                ) : (
                  <span className="font-medium text-text-primary">
                    {formatBdt(deliveryFee)}
                  </span>
                )}
              </div>
            </div>

            <div className="mt-4 flex items-center justify-between border-t border-border-strong pt-4">
              <span className="text-base font-medium text-text-primary">
                Total Payable (COD)
              </span>
              <span className="text-2xl font-semibold text-text-primary">
                {formatBdt(totalPayable)}
              </span>
            </div>

            {errorMessage && (
              <div
                role="alert"
                className="mt-4 rounded-xs border border-semantic-danger/30 bg-semantic-dangerBg px-3.5 py-2.5 text-xs font-medium text-semantic-danger"
              >
                {errorMessage}
              </div>
            )}

            <button
              type="submit"
              disabled={isSubmitting}
              className="mt-5 flex h-12 w-full items-center justify-center rounded-xs bg-accent-primary text-sm font-medium text-text-inverse transition-colors hover:bg-accent-primaryHover disabled:cursor-not-allowed disabled:opacity-60"
            >
              {isSubmitting
                ? 'Placing Order...'
                : 'Place Order — Cash on Delivery'}
            </button>

            <p className="mt-3 text-center text-xs text-text-muted">
              Estimated delivery:{' '}
              {zone === 'INSIDE_DHAKA'
                ? '1–2 business days inside Dhaka.'
                : '2–4 business days outside Dhaka.'}
            </p>
          </div>
        </div>
      </form>
    </div>
  );
}
