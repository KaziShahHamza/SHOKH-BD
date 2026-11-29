export const PRODUCT_CATEGORIES = ['watches', 'glasses', 'tshirts', 'gift'] as const;
export type ProductCategory = (typeof PRODUCT_CATEGORIES)[number];

export const CATEGORY_LABELS: Record<ProductCategory, string> = {
  watches: 'Watches',
  glasses: 'Glasses',
  tshirts: 'T-Shirts',
  gift: 'Gifts',
};

export const PRODUCT_STATUSES = ['DRAFT', 'ACTIVE', 'ARCHIVED'] as const;
export type ProductStatus = (typeof PRODUCT_STATUSES)[number];

export const ORDER_STATUSES = [
  'PENDING',
  'CONFIRMED',
  'SHIPPED',
  'DELIVERED',
  'CANCELLED',
  'RETURNED',
] as const;
export type OrderStatus = (typeof ORDER_STATUSES)[number];

export const PAYMENT_METHODS = ['COD', 'BKASH', 'NAGAD', 'CARD'] as const;
export type PaymentMethod = (typeof PAYMENT_METHODS)[number];

export const PAYMENT_STATUSES = ['UNPAID', 'PAID', 'REFUNDED'] as const;
export type PaymentStatus = (typeof PAYMENT_STATUSES)[number];

export const USER_ROLES = ['CUSTOMER', 'ADMIN'] as const;
export type UserRole = (typeof USER_ROLES)[number];

export const STOCK_MOVEMENT_REASONS = [
  'ORDER_PLACED',
  'ORDER_CANCELLED',
  'ORDER_RETURNED',
  'ADMIN_RESTOCK',
  'ADMIN_ADJUSTMENT',
] as const;
export type StockMovementReason = (typeof STOCK_MOVEMENT_REASONS)[number];

export const DEFAULT_STORE_SETTINGS = {
  insideDhakaFee: 70,
  outsideDhakaFee: 130,
  freeShippingThreshold: 3000 as number | null,
  announcementText: 'Free delivery across Bangladesh on orders over ৳3,000 • Cash on Delivery available',
  adminOrderEmail: '',
} as const;
