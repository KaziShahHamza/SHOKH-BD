// Admin Customers & COD Phone Risk Flag manager (/admin/customers).
// Connects to GET /api/admin/phone-flags and PUT /api/admin/phone-flags.

'use client';

import { bdPhoneSchema, type PhoneFlag } from '@shokh/shared';
import { ShieldAlert, ShieldCheck } from 'lucide-react';
import { useCallback, useEffect, useState, type FormEvent } from 'react';
import { api, ApiError } from '@/lib/api';

// --- Component ---

export function AdminCustomersView() {
  const [flags, setFlags] = useState<PhoneFlag[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  const [phone, setPhone] = useState('');
  const [reason, setReason] = useState('');
  const [isFlagged, setIsFlagged] = useState(true);
  const [errorMessage, setErrorMessage] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);

  const loadFlags = useCallback(async () => {
    setIsLoading(true);
    try {
      const data = await api.get<{ flags: PhoneFlag[] }>('/admin/phone-flags');
      setFlags(data.flags ?? []);
    } catch {
      setFlags([]);
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    void loadFlags();
  }, [loadFlags]);

  const handleSubmit = async (event: FormEvent) => {
    event.preventDefault();
    setErrorMessage('');

    const parsedPhone = bdPhoneSchema.safeParse(phone.trim());
    if (!parsedPhone.success) {
      setErrorMessage(
        parsedPhone.error.issues[0]?.message ?? 'Invalid BD phone number.',
      );
      return;
    }

    setIsSubmitting(true);
    try {
      await api.put('/admin/phone-flags', {
        phone: parsedPhone.data,
        isFlagged,
        reason: reason.trim() || undefined,
      });
      setPhone('');
      setReason('');
      await loadFlags();
    } catch (error) {
      if (error instanceof ApiError) {
        setErrorMessage(error.message);
      } else {
        setErrorMessage('Failed to save phone flag.');
      }
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleToggleFlag = async (entry: PhoneFlag) => {
    try {
      await api.put('/admin/phone-flags', {
        phone: entry.phone,
        isFlagged: !entry.isFlagged,
        reason: entry.reason,
      });
      await loadFlags();
    } catch {
      // Ignore transient toggle errors.
    }
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-medium tracking-[-0.4px] text-text-primary">
          Customers &amp; COD Risk Flags
        </h1>
        <p className="mt-0.5 text-xs text-text-secondary">
          Flag Bangladesh phone numbers with repeated COD cancellations or
          delivery issues.
        </p>
      </div>

      {/* Flag Form */}
      <form
        onSubmit={handleSubmit}
        className="grid grid-cols-1 gap-3 rounded-xs border border-border-subtle bg-bg-card p-5 sm:grid-cols-12 sm:items-end"
      >
        <div className="sm:col-span-3">
          <label className="mb-1 block text-xs font-medium text-text-secondary">
            BD Phone Number *
          </label>
          <input
            type="tel"
            required
            value={phone}
            onChange={(e) => setPhone(e.target.value)}
            placeholder="01712345678"
            className="h-10 w-full rounded-xs border border-border-strong bg-bg-card px-3 font-mono text-xs"
          />
        </div>

        <div className="sm:col-span-5">
          <label className="mb-1 block text-xs font-medium text-text-secondary">
            Risk Note / Reason
          </label>
          <input
            type="text"
            value={reason}
            onChange={(e) => setReason(e.target.value)}
            placeholder="2 consecutive COD parcel refusals"
            className="h-10 w-full rounded-xs border border-border-strong bg-bg-card px-3 text-xs"
          />
        </div>

        <div className="sm:col-span-2">
          <label className="mb-1 block text-xs font-medium text-text-secondary">
            Action
          </label>
          <select
            value={isFlagged ? 'flag' : 'clear'}
            onChange={(e) => setIsFlagged(e.target.value === 'flag')}
            className="h-10 w-full rounded-xs border border-border-strong bg-bg-card px-3 text-xs"
          >
            <option value="flag">Flag Risk</option>
            <option value="clear">Clear Flag</option>
          </select>
        </div>

        <div className="sm:col-span-2">
          <button
            type="submit"
            disabled={isSubmitting}
            className="h-10 w-full rounded-xs bg-accent-primary text-xs font-medium text-text-inverse hover:bg-accent-primaryHover disabled:opacity-60"
          >
            {isSubmitting ? 'Saving...' : 'Save Flag'}
          </button>
        </div>

        {errorMessage && (
          <p className="text-xs font-medium text-semantic-danger sm:col-span-12">
            {errorMessage}
          </p>
        )}
      </form>

      {/* Flagged Phones List */}
      <div className="overflow-x-auto rounded-xs border border-border-subtle bg-bg-card">
        {isLoading ? (
          <div className="p-8 text-center text-xs text-text-muted">
            Loading phone flags...
          </div>
        ) : flags.length === 0 ? (
          <div className="p-10 text-center text-xs text-text-secondary">
            No COD phone flags recorded yet.
          </div>
        ) : (
          <table className="w-full border-collapse text-left text-xs">
            <thead>
              <tr className="border-b border-border-subtle bg-bg-surface text-[10px] font-medium uppercase tracking-wider text-text-secondary">
                <th className="px-4 py-3">BD Phone</th>
                <th className="px-4 py-3">Status</th>
                <th className="px-4 py-3">Reason</th>
                <th className="px-4 py-3 text-right">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border-subtle">
              {flags.map((entry) => (
                <tr key={entry.id}>
                  <td className="px-4 py-3 font-mono font-semibold text-text-primary">
                    {entry.phone}
                  </td>
                  <td className="px-4 py-3">
                    {entry.isFlagged ? (
                      <span className="inline-flex items-center gap-1 rounded-xs bg-semantic-dangerBg px-2 py-0.5 text-[10px] font-semibold text-semantic-danger">
                        <ShieldAlert className="h-3 w-3" />
                        <span>FLAGGED</span>
                      </span>
                    ) : (
                      <span className="inline-flex items-center gap-1 rounded-xs bg-semantic-successBg px-2 py-0.5 text-[10px] font-semibold text-semantic-success">
                        <ShieldCheck className="h-3 w-3" />
                        <span>CLEARED</span>
                      </span>
                    )}
                  </td>
                  <td className="px-4 py-3 text-text-secondary">
                    {entry.reason || '—'}
                  </td>
                  <td className="px-4 py-3 text-right">
                    <button
                      type="button"
                      onClick={() => void handleToggleFlag(entry)}
                      className="rounded-xs border border-border-strong px-3 py-1 text-[11px] font-medium hover:bg-bg-surface"
                    >
                      {entry.isFlagged ? 'Clear Flag' : 'Re-Flag'}
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>
    </div>
  );
}
