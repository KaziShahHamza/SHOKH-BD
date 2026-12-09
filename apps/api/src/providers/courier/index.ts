// Barrel export and singleton instance for courier providers.
// Defaults to SteadfastCourierProvider for Bangladesh COD fulfillment.

import { SteadfastCourierProvider } from './steadfast-courier.provider';

export * from './courier.provider.interface';
export { SteadfastCourierProvider } from './steadfast-courier.provider';

export const steadfastCourierProvider = new SteadfastCourierProvider();
