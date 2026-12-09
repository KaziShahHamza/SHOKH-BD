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
import { Lock, ShoppingBag } from 'lucide-react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useEffect, useState, type FormEvent } from 'react';
import { useAuth } from '@/context/AuthContext';
import { useCart } from '@/context/CartContext';
import { useStoreSettings } from '@/context/StoreSettingsContext';
import { trackBeginCheckout, trackPurchase } from '@/lib/analytics';
import { api, ApiError } from '@/lib/api';
import { CheckoutAddressSection } from './CheckoutAddressSection';
import { CheckoutSummaryCard } from './CheckoutSummaryCard';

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
    if (items.length === 0) {
      return;
    }
    trackBeginCheckout({
      value: subtotal,
      items: items.map((item) => ({
        item_id: item.productId,
        item_name: item.title,
        item_variant: item.sku,
        price: item.unitPrice,
        quantity: item.quantity,
      })),
    });
    // Track checkout start once per visit.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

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
      trackPurchase({
        transactionId: created.orderNumber,
        value: created.total,
        shipping: created.deliveryFee,
        items: created.items.map((item) => ({
          item_id: item.productId,
          item_name: item.title,
          item_variant: item.sku,
          price: item.unitPrice,
          quantity: item.quantity,
        })),
      });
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
        <CheckoutAddressSection
          savedAddresses={savedAddresses}
          onApplySavedAddress={applySavedAddress}
          name={name}
          onNameChange={setName}
          phone={phone}
          onPhoneChange={setPhone}
          email={email}
          onEmailChange={setEmail}
          division={division}
          onDivisionChange={handleDivisionChange}
          district={district}
          onDistrictChange={setDistrict}
          addressLine={addressLine}
          onAddressLineChange={setAddressLine}
          note={note}
          onNoteChange={setNote}
          insideDhakaFee={insideDhakaFee}
        />

        {/* Right Summary Column */}
        <CheckoutSummaryCard
          items={items}
          itemCount={itemCount}
          subtotal={subtotal}
          zone={zone}
          deliveryFee={deliveryFee}
          qualifiesForFreeShipping={qualifiesForFreeShipping}
          freeShippingThreshold={freeShippingThreshold}
          totalPayable={totalPayable}
          errorMessage={errorMessage}
          isSubmitting={isSubmitting}
        />
      </form>
    </div>
  );
}
