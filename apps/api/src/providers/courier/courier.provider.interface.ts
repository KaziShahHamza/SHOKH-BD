// Courier provider abstraction for Bangladesh logistics integrations.
// Allows plugging in Steadfast, Pathao, or RedX without coupling order services.

import type { CourierProviderName } from '@shokh/shared';

// --- Types ---

export interface CreateCourierParcelInput {
  invoice: string;
  recipientName: string;
  recipientPhone: string;
  recipientAddress: string;
  codAmount: number;
  note?: string;
}

export interface CourierBookingResult {
  provider: CourierProviderName;
  consignmentId: string;
  trackingCode: string;
  deliveryStatus: string;
}

export interface CourierStatusQuery {
  consignmentId?: string;
  invoice?: string;
  trackingCode?: string;
}

export interface CourierStatusResult {
  provider: CourierProviderName;
  deliveryStatus: string;
}

// --- Provider Interface ---

export interface ICourierProvider {
  readonly providerName: CourierProviderName;
  isConfigured(): boolean;
  createParcel(input: CreateCourierParcelInput): Promise<CourierBookingResult>;
  getDeliveryStatus(query: CourierStatusQuery): Promise<CourierStatusResult>;
}
