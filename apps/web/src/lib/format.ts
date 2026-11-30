// Currency and variant attribute formatting helpers for SHOKH storefront.
// Formats Bangladeshi Taka (BDT / ৳) and product variant attributes consistently.

// --- Currency Formatting ---

export function formatBdt(amount: number): string {
  const rounded = Math.round(amount);
  return `৳ ${rounded.toLocaleString('en-US')}`;
}

// --- Variant Attribute Formatting ---

export function formatAttributes(attributes: Record<string, string>): string {
  const entries = Object.entries(attributes).filter(([, value]) =>
    Boolean(value),
  );
  if (entries.length === 0) {
    return '';
  }
  return entries.map(([, value]) => value).join(' · ');
}
