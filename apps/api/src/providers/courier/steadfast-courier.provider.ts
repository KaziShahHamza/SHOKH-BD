// Steadfast Courier REST API adapter implementing ICourierProvider.
// Authenticates via Api-Key and Secret-Key headers from backend environment variables.

import { env } from '../../config/env';
import { AppError, BadRequestError } from '../../utils/http-error';
import type {
  CourierBookingResult,
  CourierStatusQuery,
  CourierStatusResult,
  CreateCourierParcelInput,
  ICourierProvider,
} from './courier.provider.interface';

// --- Response Shapes ---

interface SteadfastCreateResponse {
  status?: number;
  message?: string;
  consignment?: {
    consignment_id?: number | string;
    tracking_code?: string;
    status?: string;
  };
}

interface SteadfastStatusResponse {
  status?: number;
  delivery_status?: string;
  message?: string;
}

// --- Provider ---

export class SteadfastCourierProvider implements ICourierProvider {
  readonly providerName = 'STEADFAST' as const;

  isConfigured(): boolean {
    return Boolean(env.STEADFAST_API_KEY && env.STEADFAST_SECRET_KEY);
  }

  private getHeaders(): Record<string, string> {
    if (!env.STEADFAST_API_KEY || !env.STEADFAST_SECRET_KEY) {
      throw new BadRequestError(
        'Steadfast Courier API keys are not configured on this server',
      );
    }
    return {
      'Api-Key': env.STEADFAST_API_KEY,
      'Secret-Key': env.STEADFAST_SECRET_KEY,
      'Content-Type': 'application/json',
      Accept: 'application/json',
    };
  }

  async createParcel(
    input: CreateCourierParcelInput,
  ): Promise<CourierBookingResult> {
    const baseUrl = env.STEADFAST_BASE_URL.replace(/\/$/, '');
    const res = await fetch(`${baseUrl}/create_order`, {
      method: 'POST',
      headers: this.getHeaders(),
      body: JSON.stringify({
        invoice: input.invoice,
        recipient_name: input.recipientName,
        recipient_phone: input.recipientPhone,
        recipient_address: input.recipientAddress,
        cod_amount: Math.max(0, Math.round(input.codAmount)),
        ...(input.note ? { note: input.note } : {}),
      }),
      signal: AbortSignal.timeout(12000),
    });

    const data = (await res
      .json()
      .catch(() => null)) as SteadfastCreateResponse | null;

    if (!res.ok || !data?.consignment?.consignment_id) {
      throw new AppError(
        502,
        data?.message || 'Steadfast parcel booking failed',
        'COURIER_BOOKING_FAILED',
      );
    }

    return {
      provider: this.providerName,
      consignmentId: String(data.consignment.consignment_id),
      trackingCode:
        data.consignment.tracking_code || String(data.consignment.consignment_id),
      deliveryStatus: data.consignment.status || 'in_review',
    };
  }

  async getDeliveryStatus(
    query: CourierStatusQuery,
  ): Promise<CourierStatusResult> {
    const baseUrl = env.STEADFAST_BASE_URL.replace(/\/$/, '');
    let endpoint = '';

    if (query.consignmentId) {
      endpoint = `${baseUrl}/status_by_cid/${encodeURIComponent(query.consignmentId)}`;
    } else if (query.trackingCode) {
      endpoint = `${baseUrl}/status_by_trackingcode/${encodeURIComponent(query.trackingCode)}`;
    } else if (query.invoice) {
      endpoint = `${baseUrl}/status_by_invoice/${encodeURIComponent(query.invoice)}`;
    } else {
      throw new BadRequestError('Courier lookup requires a consignment or invoice');
    }

    const res = await fetch(endpoint, {
      method: 'GET',
      headers: this.getHeaders(),
      signal: AbortSignal.timeout(12000),
    });

    const data = (await res
      .json()
      .catch(() => null)) as SteadfastStatusResponse | null;

    if (!res.ok || !data?.delivery_status) {
      throw new AppError(
        502,
        data?.message || 'Failed to fetch Steadfast delivery status',
        'COURIER_STATUS_FAILED',
      );
    }

    return {
      provider: this.providerName,
      deliveryStatus: data.delivery_status,
    };
  }
}
