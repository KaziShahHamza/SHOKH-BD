// Mongoose schema and model for the `orders` collection.
// Captures guest and logged-in COD orders, item snapshots, and status audit history.

import mongoose, { Schema, type InferSchemaType, type Model } from 'mongoose';
import {
  BD_DIVISIONS,
  ORDER_STATUSES,
  PAYMENT_METHODS,
  PAYMENT_STATUSES,
  type DeliveryZone,
} from '@shokh/shared';

const DELIVERY_ZONES = [
  'INSIDE_DHAKA',
  'OUTSIDE_DHAKA',
] as const satisfies readonly DeliveryZone[];

const orderCustomerSchema = new Schema(
  {
    name: { type: String, required: true, trim: true },
    email: { type: String, trim: true, lowercase: true },
    phone: { type: String, required: true, trim: true },
  },
  { _id: false },
);

const orderShippingAddressSchema = new Schema(
  {
    division: { type: String, enum: BD_DIVISIONS, required: true },
    district: { type: String, required: true, trim: true },
    addressLine: { type: String, required: true, trim: true },
    deliveryZone: { type: String, enum: DELIVERY_ZONES, required: true },
    note: { type: String, trim: true },
  },
  { _id: false },
);

const orderItemSchema = new Schema(
  {
    productId: { type: Schema.Types.ObjectId, ref: 'Product', required: true },
    variantId: {
      type: Schema.Types.ObjectId,
      ref: 'ProductVariant',
      required: true,
    },
    sku: { type: String, required: true },
    title: { type: String, required: true },
    attributes: { type: Map, of: String, default: {} },
    unitPrice: { type: Number, required: true, min: 0 },
    quantity: { type: Number, required: true, min: 1 },
    imageUrl: { type: String },
  },
  { _id: false },
);

const orderStatusHistorySchema = new Schema(
  {
    status: { type: String, enum: ORDER_STATUSES, required: true },
    note: { type: String },
    updatedBy: { type: Schema.Types.ObjectId, ref: 'User' },
    at: { type: Date, required: true, default: Date.now },
  },
  { _id: false },
);

const orderCourierSchema = new Schema(
  {
    provider: { type: String, enum: ['STEADFAST'], required: true },
    consignmentId: { type: String, trim: true },
    trackingCode: { type: String, trim: true },
    deliveryStatus: { type: String, trim: true },
    lastSyncedAt: { type: Date },
  },
  { _id: false },
);

const orderSchema = new Schema(
  {
    orderNumber: { type: String, required: true, unique: true, trim: true },
    userId: { type: Schema.Types.ObjectId, ref: 'User', index: true },
    customer: { type: orderCustomerSchema, required: true },
    shippingAddress: { type: orderShippingAddressSchema, required: true },
    items: { type: [orderItemSchema], required: true },
    subtotal: { type: Number, required: true, min: 0 },
    deliveryFee: { type: Number, required: true, min: 0 },
    discount: { type: Number, required: true, min: 0, default: 0 },
    total: { type: Number, required: true, min: 0 },
    paymentMethod: {
      type: String,
      enum: PAYMENT_METHODS,
      default: 'COD',
      required: true,
    },
    paymentStatus: {
      type: String,
      enum: PAYMENT_STATUSES,
      default: 'UNPAID',
      required: true,
    },
    orderStatus: {
      type: String,
      enum: ORDER_STATUSES,
      default: 'PENDING',
      required: true,
      index: true,
    },
    trackingCode: { type: String, trim: true },
    courier: { type: orderCourierSchema },
    statusHistory: { type: [orderStatusHistorySchema], default: [] },
  },
  {
    collection: 'orders',
    timestamps: true,
  },
);

orderSchema.index({ createdAt: -1 });
orderSchema.index({ 'customer.phone': 1 });

export type OrderDocument = InferSchemaType<typeof orderSchema> & {
  _id: mongoose.Types.ObjectId;
};

export const OrderModel: Model<OrderDocument> =
  (mongoose.models.Order as Model<OrderDocument> | undefined) ??
  mongoose.model<OrderDocument>('Order', orderSchema);
