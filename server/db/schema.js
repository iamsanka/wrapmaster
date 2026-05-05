import {
  pgTable, serial, text, integer, boolean,
  numeric, timestamp, date, json,
} from 'drizzle-orm/pg-core';

export const menuCategories = pgTable('menu_categories', {
  id: serial('id').primaryKey(),
  name: text('name').notNull(),
  slug: text('slug').notNull().unique(),
  description: text('description'),
  displayOrder: integer('display_order').default(0),
  isActive: boolean('is_active').default(true),
  createdAt: timestamp('created_at').defaultNow(),
  updatedAt: timestamp('updated_at').defaultNow(),
});

export const menuItems = pgTable('menu_items', {
  id: serial('id').primaryKey(),
  categoryId: integer('category_id').references(() => menuCategories.id),
  name: text('name').notNull(),
  description: text('description'),
  price: numeric('price', { precision: 10, scale: 2 }).notNull(),
  imageUrl: text('image_url'),
  ingredients: json('ingredients').$type(),
  allergens: json('allergens').$type(),
  isAvailable: boolean('is_available').default(true),
  isFeatured: boolean('is_featured').default(false),
  displayOrder: integer('display_order').default(0),
  createdAt: timestamp('created_at').defaultNow(),
  updatedAt: timestamp('updated_at').defaultNow(),
});

export const orders = pgTable('orders', {
  id: serial('id').primaryKey(),
  orderReference: text('order_reference').notNull().unique(),
  customerName: text('customer_name').notNull(),
  customerEmail: text('customer_email').notNull(),
  customerPhone: text('customer_phone'),
  status: text('status').notNull().default('received'),
  paymentMethod: text('payment_method').notNull(),
  paymentStatus: text('payment_status').default('pending'),
  stripePaymentId: text('stripe_payment_id'),
  totalAmount: numeric('total_amount', { precision: 10, scale: 2 }).notNull(),
  specialInstructions: text('special_instructions'),
  acceptedAt: timestamp('accepted_at'),
  completedAt: timestamp('completed_at'),
  collectedAt: timestamp('collected_at'),
  completionTimeSeconds: integer('completion_time_seconds'),
  createdAt: timestamp('created_at').defaultNow(),
  updatedAt: timestamp('updated_at').defaultNow(),
});

export const orderItems = pgTable('order_items', {
  id: serial('id').primaryKey(),
  orderId: integer('order_id').references(() => orders.id),
  menuItemId: integer('menu_item_id').references(() => menuItems.id),
  menuItemName: text('menu_item_name').notNull(),
  quantity: integer('quantity').notNull().default(1),
  unitPrice: numeric('unit_price', { precision: 10, scale: 2 }).notNull(),
  removedIngredients: json('removed_ingredients').$type(),
  itemTotal: numeric('item_total', { precision: 10, scale: 2 }).notNull(),
});

export const staffAccounts = pgTable('staff_accounts', {
  id: serial('id').primaryKey(),
  name: text('name').notNull(),
  email: text('email').notNull().unique(),
  passwordHash: text('password_hash').notNull(),
  role: text('role').notNull().default('staff'),
  isActive: boolean('is_active').default(true),
  lastLoginAt: timestamp('last_login_at'),
  createdAt: timestamp('created_at').defaultNow(),
  updatedAt: timestamp('updated_at').defaultNow(),
});

export const notificationPanels = pgTable('notification_panels', {
  id: serial('id').primaryKey(),
  panelKey: text('panel_key').notNull().unique(),
  title: text('title').notNull(),
  content: text('content').notNull(),
  isActive: boolean('is_active').default(true),
  updatedAt: timestamp('updated_at').defaultNow(),
});

export const openingHours = pgTable('opening_hours', {
  id: serial('id').primaryKey(),
  dayOfWeek: integer('day_of_week').notNull(),
  openTime: text('open_time'),
  closeTime: text('close_time'),
  isClosed: boolean('is_closed').default(false),
  updatedAt: timestamp('updated_at').defaultNow(),
});

export const specialOpeningHours = pgTable('special_opening_hours', {
  id: serial('id').primaryKey(),
  specialDate: date('special_date').notNull(),
  label: text('label').notNull(),
  openTime: text('open_time'),
  closeTime: text('close_time'),
  isClosed: boolean('is_closed').default(false),
  createdAt: timestamp('created_at').defaultNow(),
});

export const galleryImages = pgTable('gallery_images', {
  id: serial('id').primaryKey(),
  imageUrl: text('image_url').notNull(),
  altText: text('alt_text'),
  displayOrder: integer('display_order').default(0),
  isActive: boolean('is_active').default(true),
  createdAt: timestamp('created_at').defaultNow(),
});

export const dailyReports = pgTable('daily_reports', {
  id: serial('id').primaryKey(),
  reportDate: date('report_date').notNull().unique(),
  totalOrders: integer('total_orders').notNull().default(0),
  cardOrders: integer('card_orders').notNull().default(0),
  counterOrders: integer('counter_orders').notNull().default(0),
  cancelledOrders: integer('cancelled_orders').notNull().default(0),
  cardRevenue: numeric('card_revenue', { precision: 10, scale: 2 }).notNull().default('0'),
  counterRevenue: numeric('counter_revenue', { precision: 10, scale: 2 }).notNull().default('0'),
  totalRevenue: numeric('total_revenue', { precision: 10, scale: 2 }).notNull().default('0'),
  avgCompletionSeconds: integer('avg_completion_seconds'),
  closedBy: integer('closed_by').references(() => staffAccounts.id),
  closedAt: timestamp('closed_at').defaultNow(),
  notes: text('notes'),
});