// Left-column Checkout form sections: Saved Addresses, Contact, BD Address, and COD Payment.
// Extracted from CheckoutView to keep components modular and under 350 lines.

import {
  BD_DISTRICTS_BY_DIVISION,
  BD_DIVISIONS,
  type Address,
  type BdDivision,
} from '@shokh/shared';
import { Check } from 'lucide-react';
import { formatBdt } from '@/lib/format';

// --- Props ---

interface CheckoutAddressSectionProps {
  savedAddresses: Address[];
  onApplySavedAddress: (addr: Address) => void;
  name: string;
  onNameChange: (val: string) => void;
  phone: string;
  onPhoneChange: (val: string) => void;
  email: string;
  onEmailChange: (val: string) => void;
  division: BdDivision;
  onDivisionChange: (val: BdDivision) => void;
  district: string;
  onDistrictChange: (val: string) => void;
  addressLine: string;
  onAddressLineChange: (val: string) => void;
  note: string;
  onNoteChange: (val: string) => void;
  insideDhakaFee: number;
}

// --- Component ---

export function CheckoutAddressSection({
  savedAddresses,
  onApplySavedAddress,
  name,
  onNameChange,
  phone,
  onPhoneChange,
  email,
  onEmailChange,
  division,
  onDivisionChange,
  district,
  onDistrictChange,
  addressLine,
  onAddressLineChange,
  note,
  onNoteChange,
  insideDhakaFee,
}: CheckoutAddressSectionProps) {
  const districts = BD_DISTRICTS_BY_DIVISION[division];

  return (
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
                onClick={() => onApplySavedAddress(addr)}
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
              onChange={(e) => onNameChange(e.target.value)}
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
              onChange={(e) => onPhoneChange(e.target.value)}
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
              onChange={(e) => onEmailChange(e.target.value)}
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
              onChange={(e) => onDivisionChange(e.target.value as BdDivision)}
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
              onChange={(e) => onDistrictChange(e.target.value)}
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
              onChange={(e) => onAddressLineChange(e.target.value)}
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
              onChange={(e) => onNoteChange(e.target.value)}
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
  );
}
