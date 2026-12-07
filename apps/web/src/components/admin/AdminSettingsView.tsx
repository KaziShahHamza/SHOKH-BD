// Admin Store & Delivery Settings form (/admin/settings).
// Manages BD shipping fees, free-shipping threshold, announcement text, and alert email.

'use client';

import { updateStoreSettingsSchema, type StoreSettings } from '@shokh/shared';
import { useEffect, useState, type FormEvent } from 'react';
import { api, ApiError } from '@/lib/api';

// --- Component ---

export function AdminSettingsView() {
  const [isLoading, setIsLoading] = useState(true);
  const [insideDhakaFee, setInsideDhakaFee] = useState('70');
  const [outsideDhakaFee, setOutsideDhakaFee] = useState('130');
  const [freeShippingThreshold, setFreeShippingThreshold] = useState('3000');
  const [announcementText, setAnnouncementText] = useState('');
  const [adminOrderEmail, setAdminOrderEmail] = useState('');

  const [errorMessage, setErrorMessage] = useState('');
  const [successMessage, setSuccessMessage] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);

  useEffect(() => {
    let active = true;
    api
      .get<{ settings: StoreSettings }>('/admin/settings')
      .then((data) => {
        if (!active || !data.settings) {
          return;
        }
        const s = data.settings;
        setInsideDhakaFee(String(s.insideDhakaFee));
        setOutsideDhakaFee(String(s.outsideDhakaFee));
        setFreeShippingThreshold(
          s.freeShippingThreshold !== null
            ? String(s.freeShippingThreshold)
            : '',
        );
        setAnnouncementText(s.announcementText ?? '');
        setAdminOrderEmail(s.adminOrderEmail ?? '');
      })
      .catch(() => {
        if (active) {
          setErrorMessage('Failed to load store settings.');
        }
      })
      .finally(() => {
        if (active) {
          setIsLoading(false);
        }
      });

    return () => {
      active = false;
    };
  }, []);

  const handleSubmit = async (event: FormEvent) => {
    event.preventDefault();
    setErrorMessage('');
    setSuccessMessage('');

    const parsed = updateStoreSettingsSchema.safeParse({
      insideDhakaFee: Number(insideDhakaFee),
      outsideDhakaFee: Number(outsideDhakaFee),
      freeShippingThreshold: freeShippingThreshold.trim()
        ? Number(freeShippingThreshold)
        : null,
      announcementText: announcementText.trim(),
      adminOrderEmail: adminOrderEmail.trim() || undefined,
    });

    if (!parsed.success) {
      setErrorMessage(
        parsed.error.issues[0]?.message ?? 'Please check settings values.',
      );
      return;
    }

    setIsSubmitting(true);
    try {
      await api.patch('/admin/settings', parsed.data);
      setSuccessMessage('Store & delivery settings saved.');
    } catch (error) {
      if (error instanceof ApiError) {
        setErrorMessage(error.message);
      } else {
        setErrorMessage('Failed to save settings.');
      }
    } finally {
      setIsSubmitting(false);
    }
  };

  if (isLoading) {
    return <div className="h-64 animate-pulse rounded-xs bg-bg-surface" />;
  }

  return (
    <div className="max-w-2xl space-y-6">
      <div>
        <h1 className="text-2xl font-medium tracking-[-0.4px] text-text-primary">
          Store &amp; Delivery Settings
        </h1>
        <p className="mt-0.5 text-xs text-text-secondary">
          Configure Bangladesh COD delivery fees, free-shipping threshold, and
          order alerts.
        </p>
      </div>

      <form
        onSubmit={handleSubmit}
        className="space-y-4 rounded-xs border border-border-subtle bg-bg-card p-6"
      >
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
          <div>
            <label className="mb-1.5 block text-xs font-medium text-text-secondary">
              Inside Dhaka Fee (৳) *
            </label>
            <input
              type="number"
              required
              min={0}
              value={insideDhakaFee}
              onChange={(e) => setInsideDhakaFee(e.target.value)}
              className="h-10 w-full rounded-xs border border-border-strong px-3 text-sm"
            />
          </div>

          <div>
            <label className="mb-1.5 block text-xs font-medium text-text-secondary">
              Outside Dhaka Fee (৳) *
            </label>
            <input
              type="number"
              required
              min={0}
              value={outsideDhakaFee}
              onChange={(e) => setOutsideDhakaFee(e.target.value)}
              className="h-10 w-full rounded-xs border border-border-strong px-3 text-sm"
            />
          </div>

          <div>
            <label className="mb-1.5 block text-xs font-medium text-text-secondary">
              Free Shipping Over (৳)
            </label>
            <input
              type="number"
              min={0}
              value={freeShippingThreshold}
              onChange={(e) => setFreeShippingThreshold(e.target.value)}
              placeholder="3000 (blank = off)"
              className="h-10 w-full rounded-xs border border-border-strong px-3 text-sm"
            />
          </div>
        </div>

        <div>
          <label className="mb-1.5 block text-xs font-medium text-text-secondary">
            Top Announcement Bar Text *
          </label>
          <input
            type="text"
            required
            value={announcementText}
            onChange={(e) => setAnnouncementText(e.target.value)}
            className="h-10 w-full rounded-xs border border-border-strong px-3 text-sm"
          />
        </div>

        <div>
          <label className="mb-1.5 block text-xs font-medium text-text-secondary">
            Admin Order Alert Email (Optional Override)
          </label>
          <input
            type="text"
            value={adminOrderEmail}
            onChange={(e) => setAdminOrderEmail(e.target.value)}
            placeholder="orders@sevenwear.live, partner@gmail.com"
            className="h-10 w-full rounded-xs border border-border-strong px-3 text-sm"
          />
        </div>

        {errorMessage && (
          <p className="text-xs font-medium text-semantic-danger">
            {errorMessage}
          </p>
        )}
        {successMessage && (
          <p className="text-xs font-medium text-semantic-success">
            {successMessage}
          </p>
        )}

        <button
          type="submit"
          disabled={isSubmitting}
          className="h-10 rounded-xs bg-accent-primary px-6 text-xs font-medium text-text-inverse hover:bg-accent-primaryHover disabled:opacity-60"
        >
          {isSubmitting ? 'Saving...' : 'Save Store Settings'}
        </button>
      </form>
    </div>
  );
}
