// Saved Bangladesh Delivery Addresses page (/account/addresses).
// Supports listing, creating (cascading Division -> District), setting default, and deleting.

'use client';

import {
  addressSchema,
  BD_DISTRICTS_BY_DIVISION,
  BD_DIVISIONS,
  type Address,
  type BdDivision,
} from '@shokh/shared';
import { Plus, Trash2 } from 'lucide-react';
import { useEffect, useState, type FormEvent } from 'react';
import { AccountShell } from '@/components/account/AccountShell';
import { api, ApiError } from '@/lib/api';

// --- Page ---

export default function AccountAddressesPage() {
  const [addresses, setAddresses] = useState<Address[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [showForm, setShowForm] = useState(false);

  const [label, setLabel] = useState('Home');
  const [recipientName, setRecipientName] = useState('');
  const [phone, setPhone] = useState('');
  const [division, setDivision] = useState<BdDivision>('Dhaka');
  const [district, setDistrict] = useState('Dhaka');
  const [addressLine, setAddressLine] = useState('');
  const [isDefault, setIsDefault] = useState(false);
  const [errorMessage, setErrorMessage] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);

  const loadAddresses = () => {
    api
      .get<{ addresses: Address[] }>('/auth/addresses')
      .then((data) => setAddresses(data.addresses ?? []))
      .catch(() => setAddresses([]))
      .finally(() => setIsLoading(false));
  };

  useEffect(() => {
    loadAddresses();
  }, []);

  const handleDivisionChange = (nextDiv: BdDivision) => {
    setDivision(nextDiv);
    setDistrict(BD_DISTRICTS_BY_DIVISION[nextDiv][0] ?? '');
  };

  const handleCreate = async (event: FormEvent) => {
    event.preventDefault();
    setErrorMessage('');

    const parsed = addressSchema.safeParse({
      label,
      recipientName,
      phone,
      division,
      district,
      addressLine,
      isDefault,
    });
    if (!parsed.success) {
      setErrorMessage(
        parsed.error.issues[0]?.message ?? 'Please check address fields.',
      );
      return;
    }

    setIsSubmitting(true);
    try {
      await api.post('/auth/addresses', parsed.data);
      setShowForm(false);
      setRecipientName('');
      setPhone('');
      setAddressLine('');
      setIsDefault(false);
      loadAddresses();
    } catch (error) {
      if (error instanceof ApiError) {
        setErrorMessage(error.message);
      } else {
        setErrorMessage('Unable to save address.');
      }
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleSetDefault = async (id: string) => {
    try {
      await api.patch(`/auth/addresses/${id}`, { isDefault: true });
      loadAddresses();
    } catch {
      // Ignore transient errors.
    }
  };

  const handleDelete = async (id: string) => {
    try {
      await api.delete(`/auth/addresses/${id}`);
      setAddresses((prev) => prev.filter((a) => a.id !== id));
    } catch {
      // Ignore transient errors.
    }
  };

  return (
    <AccountShell title="Saved BD Addresses">
      <div className="mb-5 flex items-center justify-between">
        <p className="text-xs text-text-secondary">
          Manage your Bangladesh delivery addresses for faster COD checkout.
        </p>
        <button
          type="button"
          onClick={() => setShowForm((prev) => !prev)}
          className="inline-flex h-9 items-center gap-1.5 rounded-xs bg-accent-primary px-4 text-xs font-medium text-text-inverse hover:bg-accent-primaryHover"
        >
          <Plus className="h-3.5 w-3.5" />
          <span>{showForm ? 'Cancel' : 'Add Address'}</span>
        </button>
      </div>

      {showForm && (
        <form
          onSubmit={handleCreate}
          className="mb-6 rounded-xs border border-border-subtle bg-bg-card p-5 sm:p-6"
        >
          <h2 className="text-sm font-semibold text-text-primary">
            New Delivery Address
          </h2>
          <div className="mt-4 grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div>
              <label className="mb-1 block text-xs font-medium text-text-secondary">
                Label *
              </label>
              <input
                type="text"
                required
                value={label}
                onChange={(e) => setLabel(e.target.value)}
                placeholder="Home / Office"
                className="h-10 w-full rounded-xs border border-border-strong bg-bg-card px-3 text-sm focus:border-border-focus focus:outline-none"
              />
            </div>
            <div>
              <label className="mb-1 block text-xs font-medium text-text-secondary">
                Recipient Name *
              </label>
              <input
                type="text"
                required
                value={recipientName}
                onChange={(e) => setRecipientName(e.target.value)}
                placeholder="Tanvir Ahmed"
                className="h-10 w-full rounded-xs border border-border-strong bg-bg-card px-3 text-sm focus:border-border-focus focus:outline-none"
              />
            </div>
            <div>
              <label className="mb-1 block text-xs font-medium text-text-secondary">
                BD Phone *
              </label>
              <input
                type="tel"
                required
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                placeholder="01712345678"
                className="h-10 w-full rounded-xs border border-border-strong bg-bg-card px-3 font-mono text-sm focus:border-border-focus focus:outline-none"
              />
            </div>
            <div>
              <label className="mb-1 block text-xs font-medium text-text-secondary">
                Division *
              </label>
              <select
                value={division}
                onChange={(e) =>
                  handleDivisionChange(e.target.value as BdDivision)
                }
                className="h-10 w-full rounded-xs border border-border-strong bg-bg-card px-3 text-sm focus:border-border-focus focus:outline-none"
              >
                {BD_DIVISIONS.map((div) => (
                  <option key={div} value={div}>
                    {div}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className="mb-1 block text-xs font-medium text-text-secondary">
                District *
              </label>
              <select
                value={district}
                onChange={(e) => setDistrict(e.target.value)}
                className="h-10 w-full rounded-xs border border-border-strong bg-bg-card px-3 text-sm focus:border-border-focus focus:outline-none"
              >
                {BD_DISTRICTS_BY_DIVISION[division].map((dist) => (
                  <option key={dist} value={dist}>
                    {dist}
                  </option>
                ))}
              </select>
            </div>
            <div className="sm:col-span-2">
              <label className="mb-1 block text-xs font-medium text-text-secondary">
                Full Address *
              </label>
              <input
                type="text"
                required
                value={addressLine}
                onChange={(e) => setAddressLine(e.target.value)}
                placeholder="House 14, Road 6, Dhanmondi, Dhaka 1205"
                className="h-10 w-full rounded-xs border border-border-strong bg-bg-card px-3 text-sm focus:border-border-focus focus:outline-none"
              />
            </div>
          </div>

          <label className="mt-4 flex cursor-pointer items-center gap-2 text-xs text-text-primary">
            <input
              type="checkbox"
              checked={isDefault}
              onChange={(e) => setIsDefault(e.target.checked)}
              className="h-4 w-4 accent-bg-inverse"
            />
            <span>Set as default delivery address</span>
          </label>

          {errorMessage && (
            <p className="mt-3 text-xs font-medium text-semantic-danger">
              {errorMessage}
            </p>
          )}

          <button
            type="submit"
            disabled={isSubmitting}
            className="mt-4 h-10 rounded-xs bg-accent-primary px-6 text-xs font-medium text-text-inverse hover:bg-accent-primaryHover"
          >
            {isSubmitting ? 'Saving...' : 'Save Address'}
          </button>
        </form>
      )}

      {isLoading ? (
        <div className="h-36 animate-pulse rounded-xs bg-bg-surface" />
      ) : addresses.length === 0 ? (
        <div className="rounded-xs border border-border-subtle bg-bg-card p-8 text-center text-xs text-text-secondary">
          No saved Bangladesh addresses yet. Click &ldquo;Add Address&rdquo; to
          save one.
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          {addresses.map((addr) => (
            <div
              key={addr.id}
              className={`rounded-xs border bg-bg-card p-5 ${
                addr.isDefault ? 'border-accent-gold' : 'border-border-subtle'
              }`}
            >
              <div className="flex items-center justify-between gap-2">
                <span className="text-sm font-semibold text-text-primary">
                  {addr.label}
                </span>
                {addr.isDefault && (
                  <span className="rounded-xs bg-accent-gold px-2 py-0.5 text-[10px] font-bold text-text-primary">
                    DEFAULT
                  </span>
                )}
              </div>
              <p className="mt-2 text-xs font-medium text-text-primary">
                {addr.recipientName} ·{' '}
                <span className="font-mono">{addr.phone}</span>
              </p>
              <p className="mt-1 text-xs text-text-secondary">
                {addr.addressLine}, {addr.district}, {addr.division}
              </p>
              <div className="mt-4 flex items-center justify-between border-t border-border-subtle pt-3">
                {!addr.isDefault ? (
                  <button
                    type="button"
                    onClick={() => handleSetDefault(addr.id)}
                    className="text-xs font-medium text-text-primary underline hover:text-accent-gold"
                  >
                    Set Default
                  </button>
                ) : (
                  <span />
                )}
                <button
                  type="button"
                  onClick={() => handleDelete(addr.id)}
                  aria-label={`Delete ${addr.label} address`}
                  className="inline-flex items-center gap-1 text-xs text-text-muted hover:text-semantic-danger"
                >
                  <Trash2 className="h-3.5 w-3.5" />
                  <span>Delete</span>
                </button>
              </div>
            </div>
          ))}
        </div>
      )}
    </AccountShell>
  );
}
