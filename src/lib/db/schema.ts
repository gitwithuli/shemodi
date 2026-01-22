import {
  pgTable,
  uuid,
  varchar,
  text,
  integer,
  boolean,
  timestamp,
  pgEnum,
  jsonb,
  decimal,
  serial,
  index,
  uniqueIndex,
  primaryKey,
} from 'drizzle-orm/pg-core';
import { relations } from 'drizzle-orm';
import type { AdapterAccountType } from 'next-auth/adapters';

export const userTypeEnum = pgEnum('user_type', ['individual', 'dealer']);
export const listingStatusEnum = pgEnum('listing_status', ['active', 'pending', 'sold', 'hidden']);
export const currencyEnum = pgEnum('currency', ['GEL', 'TRY', 'AZN', 'AMD', 'USD', 'EUR']);
export const locationKindEnum = pgEnum('location_kind', ['country', 'region', 'city', 'district']);
export const kycStatusEnum = pgEnum('kyc_status', ['pending', 'in_progress', 'approved', 'rejected', 'expired']);
export const promotionTierEnum = pgEnum('promotion_tier', ['standard', 'featured', 'vip', 'premium']);

export const users = pgTable('users', {
  id: uuid('id').defaultRandom().primaryKey(),
  email: varchar('email', { length: 255 }).unique(),
  emailVerified: timestamp('email_verified', { mode: 'date' }),
  phone: varchar('phone', { length: 20 }),
  name: varchar('name', { length: 255 }),
  image: text('image'),
  avatarUrl: text('avatar_url'),
  type: userTypeEnum('type').default('individual'),
  verified: boolean('verified').default(false),
  kycApprovedAt: timestamp('kyc_approved_at', { mode: 'date' }),
  lastLoginAt: timestamp('last_login_at', { mode: 'date' }),
  createdAt: timestamp('created_at').defaultNow(),
  updatedAt: timestamp('updated_at').defaultNow(),
});

export const accounts = pgTable(
  'accounts',
  {
    userId: uuid('user_id')
      .notNull()
      .references(() => users.id, { onDelete: 'cascade' }),
    type: varchar('type', { length: 255 }).$type<AdapterAccountType>().notNull(),
    provider: varchar('provider', { length: 255 }).notNull(),
    providerAccountId: varchar('provider_account_id', { length: 255 }).notNull(),
    refresh_token: text('refresh_token'),
    access_token: text('access_token'),
    expires_at: integer('expires_at'),
    token_type: varchar('token_type', { length: 255 }),
    scope: varchar('scope', { length: 255 }),
    id_token: text('id_token'),
    session_state: varchar('session_state', { length: 255 }),
  },
  (account) => ({
    compoundKey: primaryKey({
      columns: [account.provider, account.providerAccountId],
    }),
  })
);

export const sessions = pgTable('sessions', {
  sessionToken: varchar('session_token', { length: 255 }).primaryKey(),
  userId: uuid('user_id')
    .notNull()
    .references(() => users.id, { onDelete: 'cascade' }),
  expires: timestamp('expires', { mode: 'date' }).notNull(),
});

export const verificationTokens = pgTable(
  'verification_tokens',
  {
    identifier: varchar('identifier', { length: 255 }).notNull(),
    token: varchar('token', { length: 255 }).notNull(),
    expires: timestamp('expires', { mode: 'date' }).notNull(),
  },
  (vt) => ({
    compoundKey: primaryKey({ columns: [vt.identifier, vt.token] }),
  })
);

export const kycVerifications = pgTable('kyc_verifications', {
  id: uuid('id').defaultRandom().primaryKey(),
  userId: uuid('user_id')
    .notNull()
    .references(() => users.id, { onDelete: 'cascade' }),
  provider: varchar('provider', { length: 50 }).notNull().default('sumsub'),
  externalId: varchar('external_id', { length: 255 }),
  applicantId: varchar('applicant_id', { length: 255 }),
  status: kycStatusEnum('status').notNull().default('pending'),
  documentType: varchar('document_type', { length: 50 }),
  documentCountry: varchar('document_country', { length: 3 }),
  verifiedAt: timestamp('verified_at', { mode: 'date' }),
  rejectionReason: text('rejection_reason'),
  rawResponse: jsonb('raw_response'),
  createdAt: timestamp('created_at').defaultNow(),
  updatedAt: timestamp('updated_at').defaultNow(),
  expiresAt: timestamp('expires_at', { mode: 'date' }),
}, (table) => ({
  userIdIdx: index('kyc_user_id_idx').on(table.userId),
  statusIdx: index('kyc_status_idx').on(table.status),
}));

export const categories = pgTable('categories', {
  id: serial('id').primaryKey(),
  slug: varchar('slug', { length: 100 }).unique().notNull(),
  nameKa: varchar('name_ka', { length: 255 }).notNull(),
  nameTr: varchar('name_tr', { length: 255 }),
  nameRu: varchar('name_ru', { length: 255 }),
  nameAz: varchar('name_az', { length: 255 }),
  nameEn: varchar('name_en', { length: 255 }),
  nameHy: varchar('name_hy', { length: 255 }),
  parentId: integer('parent_id'),
  icon: varchar('icon', { length: 50 }),
  sortOrder: integer('sort_order').default(0),
  metadataSchema: jsonb('metadata_schema'),
}, (table) => ({
  slugIdx: uniqueIndex('categories_slug_idx').on(table.slug),
}));

export const locations = pgTable('locations', {
  id: serial('id').primaryKey(),
  slug: varchar('slug', { length: 100 }).unique().notNull(),
  nameKa: varchar('name_ka', { length: 255 }).notNull(),
  nameTr: varchar('name_tr', { length: 255 }),
  nameRu: varchar('name_ru', { length: 255 }),
  nameAz: varchar('name_az', { length: 255 }),
  nameEn: varchar('name_en', { length: 255 }),
  nameHy: varchar('name_hy', { length: 255 }),
  parentId: integer('parent_id'),
  kind: locationKindEnum('kind').notNull(),
  lat: decimal('lat', { precision: 10, scale: 8 }),
  lng: decimal('lng', { precision: 11, scale: 8 }),
}, (table) => ({
  slugIdx: uniqueIndex('locations_slug_idx').on(table.slug),
  kindIdx: index('locations_kind_idx').on(table.kind),
}));

export const listings = pgTable('listings', {
  id: uuid('id').defaultRandom().primaryKey(),
  slug: varchar('slug', { length: 255 }).unique().notNull(),
  userId: uuid('user_id').references(() => users.id),
  categoryId: integer('category_id').references(() => categories.id),
  locationId: integer('location_id').references(() => locations.id),

  titleKa: varchar('title_ka', { length: 255 }).notNull(),
  titleTr: varchar('title_tr', { length: 255 }),
  titleRu: varchar('title_ru', { length: 255 }),
  titleAz: varchar('title_az', { length: 255 }),
  titleEn: varchar('title_en', { length: 255 }),
  titleHy: varchar('title_hy', { length: 255 }),
  descriptionKa: text('description_ka'),
  descriptionTr: text('description_tr'),
  descriptionRu: text('description_ru'),
  descriptionAz: text('description_az'),
  descriptionEn: text('description_en'),
  descriptionHy: text('description_hy'),

  price: integer('price').notNull(),
  currency: currencyEnum('currency').default('GEL'),
  status: listingStatusEnum('status').default('active'),

  metadata: jsonb('metadata'),

  make: varchar('make', { length: 50 }),
  model: varchar('model', { length: 50 }),
  year: integer('year'),
  mileage: integer('mileage'),
  fuelType: varchar('fuel_type', { length: 20 }),
  transmission: varchar('transmission', { length: 20 }),

  propertyType: varchar('property_type', { length: 50 }),
  rooms: integer('rooms'),
  areaSqm: integer('area_sqm'),
  floor: integer('floor'),
  totalFloors: integer('total_floors'),

  images: jsonb('images').$type<string[]>().default([]),
  thumbnail: text('thumbnail'),

  viewsCount: integer('views_count').default(0),
  favoritesCount: integer('favorites_count').default(0),

  promotedUntil: timestamp('promoted_until'),
  promotionTier: promotionTierEnum('promotion_tier').default('standard'),
  createdAt: timestamp('created_at').defaultNow(),
  updatedAt: timestamp('updated_at').defaultNow(),
}, (table) => ({
  categoryIdx: index('listings_category_idx').on(table.categoryId),
  locationIdx: index('listings_location_idx').on(table.locationId),
  statusIdx: index('listings_status_idx').on(table.status),
  priceIdx: index('listings_price_idx').on(table.price),
  createdIdx: index('listings_created_idx').on(table.createdAt),
  makeModelIdx: index('listings_make_model_idx').on(table.make, table.model),
  yearIdx: index('listings_year_idx').on(table.year),
}));

export const favorites = pgTable('favorites', {
  id: serial('id').primaryKey(),
  userId: uuid('user_id').references(() => users.id).notNull(),
  listingId: uuid('listing_id').references(() => listings.id).notNull(),
  createdAt: timestamp('created_at').defaultNow(),
}, (table) => ({
  userListingIdx: uniqueIndex('favorites_user_listing_idx').on(table.userId, table.listingId),
}));

export const conversations = pgTable('conversations', {
  id: uuid('id').defaultRandom().primaryKey(),
  listingId: uuid('listing_id').references(() => listings.id, { onDelete: 'set null' }),
  buyerId: uuid('buyer_id').notNull().references(() => users.id, { onDelete: 'cascade' }),
  sellerId: uuid('seller_id').notNull().references(() => users.id, { onDelete: 'cascade' }),
  lastMessageAt: timestamp('last_message_at', { mode: 'date' }),
  buyerLastReadAt: timestamp('buyer_last_read_at', { mode: 'date' }),
  sellerLastReadAt: timestamp('seller_last_read_at', { mode: 'date' }),
  buyerDeletedAt: timestamp('buyer_deleted_at', { mode: 'date' }),
  sellerDeletedAt: timestamp('seller_deleted_at', { mode: 'date' }),
  createdAt: timestamp('created_at').defaultNow(),
}, (table) => ({
  buyerIdx: index('conversations_buyer_idx').on(table.buyerId),
  sellerIdx: index('conversations_seller_idx').on(table.sellerId),
  listingIdx: index('conversations_listing_idx').on(table.listingId),
  lastMessageIdx: index('conversations_last_message_idx').on(table.lastMessageAt),
}));

export const messages = pgTable('messages', {
  id: uuid('id').defaultRandom().primaryKey(),
  conversationId: uuid('conversation_id').notNull().references(() => conversations.id, { onDelete: 'cascade' }),
  senderId: uuid('sender_id').notNull().references(() => users.id, { onDelete: 'cascade' }),
  content: text('content').notNull(),
  readAt: timestamp('read_at', { mode: 'date' }),
  deletedAt: timestamp('deleted_at', { mode: 'date' }),
  createdAt: timestamp('created_at').defaultNow(),
}, (table) => ({
  conversationIdx: index('messages_conversation_idx').on(table.conversationId),
  senderIdx: index('messages_sender_idx').on(table.senderId),
  createdIdx: index('messages_created_idx').on(table.createdAt),
}));

export const usersRelations = relations(users, ({ many }) => ({
  listings: many(listings),
  favorites: many(favorites),
  accounts: many(accounts),
  sessions: many(sessions),
  kycVerifications: many(kycVerifications),
  buyerConversations: many(conversations, { relationName: 'buyer' }),
  sellerConversations: many(conversations, { relationName: 'seller' }),
  sentMessages: many(messages),
}));

export const accountsRelations = relations(accounts, ({ one }) => ({
  user: one(users, {
    fields: [accounts.userId],
    references: [users.id],
  }),
}));

export const sessionsRelations = relations(sessions, ({ one }) => ({
  user: one(users, {
    fields: [sessions.userId],
    references: [users.id],
  }),
}));

export const kycVerificationsRelations = relations(kycVerifications, ({ one }) => ({
  user: one(users, {
    fields: [kycVerifications.userId],
    references: [users.id],
  }),
}));

export const categoriesRelations = relations(categories, ({ one, many }) => ({
  parent: one(categories, {
    fields: [categories.parentId],
    references: [categories.id],
    relationName: 'categoryHierarchy',
  }),
  children: many(categories, { relationName: 'categoryHierarchy' }),
  listings: many(listings),
}));

export const locationsRelations = relations(locations, ({ one, many }) => ({
  parent: one(locations, {
    fields: [locations.parentId],
    references: [locations.id],
    relationName: 'locationHierarchy',
  }),
  children: many(locations, { relationName: 'locationHierarchy' }),
  listings: many(listings),
}));

export const listingsRelations = relations(listings, ({ one, many }) => ({
  user: one(users, {
    fields: [listings.userId],
    references: [users.id],
  }),
  category: one(categories, {
    fields: [listings.categoryId],
    references: [categories.id],
  }),
  location: one(locations, {
    fields: [listings.locationId],
    references: [locations.id],
  }),
  favorites: many(favorites),
  conversations: many(conversations),
}));

export const favoritesRelations = relations(favorites, ({ one }) => ({
  user: one(users, {
    fields: [favorites.userId],
    references: [users.id],
  }),
  listing: one(listings, {
    fields: [favorites.listingId],
    references: [listings.id],
  }),
}));

export const conversationsRelations = relations(conversations, ({ one, many }) => ({
  listing: one(listings, {
    fields: [conversations.listingId],
    references: [listings.id],
  }),
  buyer: one(users, {
    fields: [conversations.buyerId],
    references: [users.id],
    relationName: 'buyer',
  }),
  seller: one(users, {
    fields: [conversations.sellerId],
    references: [users.id],
    relationName: 'seller',
  }),
  messages: many(messages),
}));

export const messagesRelations = relations(messages, ({ one }) => ({
  conversation: one(conversations, {
    fields: [messages.conversationId],
    references: [conversations.id],
  }),
  sender: one(users, {
    fields: [messages.senderId],
    references: [users.id],
  }),
}));

export type User = typeof users.$inferSelect;
export type NewUser = typeof users.$inferInsert;
export type Account = typeof accounts.$inferSelect;
export type NewAccount = typeof accounts.$inferInsert;
export type Session = typeof sessions.$inferSelect;
export type NewSession = typeof sessions.$inferInsert;
export type KycVerification = typeof kycVerifications.$inferSelect;
export type NewKycVerification = typeof kycVerifications.$inferInsert;
export type Category = typeof categories.$inferSelect;
export type NewCategory = typeof categories.$inferInsert;
export type Location = typeof locations.$inferSelect;
export type NewLocation = typeof locations.$inferInsert;
export type Listing = typeof listings.$inferSelect;
export type NewListing = typeof listings.$inferInsert;
export type Favorite = typeof favorites.$inferSelect;
export type NewFavorite = typeof favorites.$inferInsert;
export type Conversation = typeof conversations.$inferSelect;
export type NewConversation = typeof conversations.$inferInsert;
export type Message = typeof messages.$inferSelect;
export type NewMessage = typeof messages.$inferInsert;
