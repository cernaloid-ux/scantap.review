import { relations, sql } from "drizzle-orm";
import {
  boolean,
  check,
  date,
  index,
  integer,
  jsonb,
  pgTable,
  text,
  timestamp,
  uniqueIndex,
  uuid,
} from "drizzle-orm/pg-core";
import type { PlaqueDesignConfig } from "@/types/plaque";

export const venues = pgTable("venues", {
  id: uuid("id").defaultRandom().primaryKey(),
  name: text("name").notNull(),
  slug: text("slug").notNull().unique(),
  targetUrl: text("target_url").notNull(),
  isActive: boolean("is_active").default(true).notNull(),
  plaqueMode: text("plaque_mode")
    .$type<"unique" | "shared">()
    .default("unique")
    .notNull(),
  sharedQuantity: integer("shared_quantity").default(1).notNull(),
  directScans: integer("direct_scans").default(0).notNull(),
  lastScannedAt: timestamp("last_scanned_at", { withTimezone: true }),
  designConfig: jsonb("design_config").$type<PlaqueDesignConfig>().notNull(),
  createdAt: timestamp("created_at", { withTimezone: true })
    .defaultNow()
    .notNull(),
  updatedAt: timestamp("updated_at", { withTimezone: true })
    .defaultNow()
    .notNull(),
});

export const plaqueBatches = pgTable("plaque_batches", {
  id: uuid("id").defaultRandom().primaryKey(),
  venueId: uuid("venue_id").references(() => venues.id, { onDelete: "set null" }),
  name: text("name").default("").notNull(),
  tag: text("tag").default("").notNull(),
  comment: text("comment").default("").notNull(),
  batchDate: date("batch_date").notNull(),
  templateId: text("template_id").notNull(),
  designConfig: jsonb("design_config").$type<PlaqueDesignConfig>().notNull(),
  createdAt: timestamp("created_at", { withTimezone: true }).defaultNow().notNull(),
}, (table) => [index("plaque_batches_date_idx").on(table.batchDate)]);

export const plaques = pgTable(
  "plaques",
  {
    id: uuid("id").defaultRandom().primaryKey(),
    venueId: uuid("venue_id")
      .references(() => venues.id, { onDelete: "cascade" }),
    batchId: uuid("batch_id").references(() => plaqueBatches.id, { onDelete: "restrict" }),
    label: text("label").default("").notNull(),
    code: text("code").notNull(),
    targetUrlOverride: text("target_url_override"),
    scanCount: integer("scan_count").default(0).notNull(),
    lastScannedAt: timestamp("last_scanned_at", { withTimezone: true }),
    createdAt: timestamp("created_at", { withTimezone: true })
      .defaultNow()
      .notNull(),
  },
  (table) => [
    check("plaques_one_owner", sql`num_nonnulls(${table.venueId}, ${table.batchId}) = 1`),
    uniqueIndex("plaques_batch_code_uidx").on(table.batchId, table.code),
    uniqueIndex("plaques_venue_code_uidx").on(table.venueId, table.code),
    index("plaques_venue_id_idx").on(table.venueId),
  ]
);

export const authLockouts = pgTable("auth_lockouts", {
  key: text("key").primaryKey(),
  failedAttempts: integer("failed_attempts").default(0).notNull(),
  lockedUntil: timestamp("locked_until", { withTimezone: true }),
  lockoutLevel: integer("lockout_level").default(0).notNull(),
  lastAttemptAt: timestamp("last_attempt_at", { withTimezone: true })
    .defaultNow()
    .notNull(),
});

export type AuthAuditEvent =
  | "login_success"
  | "login_failed"
  | "lockout_triggered"
  | "logout"
  | "sessions_revoked";

export const authAuditLogs = pgTable(
  "auth_audit_logs",
  {
    id: uuid("id").defaultRandom().primaryKey(),
    event: text("event").$type<AuthAuditEvent>().notNull(),
    usernameAttempted: text("username_attempted"),
    ipHash: text("ip_hash").notNull(),
    userAgent: text("user_agent").notNull(),
    deviceId: text("device_id").notNull(),
    createdAt: timestamp("created_at", { withTimezone: true })
      .defaultNow()
      .notNull(),
  },
  (table) => [index("auth_audit_logs_created_idx").on(table.createdAt)]
);

export const adminSessions = pgTable(
  "admin_sessions",
  {
    id: uuid("id").defaultRandom().primaryKey(),
    tokenHash: text("token_hash").notNull().unique(),
    deviceLabel: text("device_label").notNull(),
    ipMasked: text("ip_masked").notNull(),
    createdAt: timestamp("created_at", { withTimezone: true })
      .defaultNow()
      .notNull(),
    expiresAt: timestamp("expires_at", { withTimezone: true }).notNull(),
    revokedAt: timestamp("revoked_at", { withTimezone: true }),
  },
  (table) => [index("admin_sessions_expires_idx").on(table.expiresAt)]
);

export type OrderLeadStatus = "new" | "in_progress" | "done";

export interface OrderLeadCartItem {
  skuId?: string;
  platform: "google" | "tripadvisor" | "custom";
  shape: "square" | "round";
  color: "black" | "white" | "custom";
  title: string;
  quantity: number;
  unitPriceMdl: number;
}

export const orderLeads = pgTable(
  "order_leads",
  {
    id: uuid("id").defaultRandom().primaryKey(),
    venueName: text("venue_name").notNull(),
    firstName: text("first_name"),
    lastName: text("last_name"),
    contact: text("contact").notNull(),
    city: text("city"),
    address: text("address"),
    quantity: text("quantity").notNull(),
    items: jsonb("items").$type<OrderLeadCartItem[]>(),
    totalMdl: integer("total_mdl"),
    comment: text("comment"),
    status: text("status").$type<OrderLeadStatus>().default("new").notNull(),
    ipHash: text("ip_hash").notNull(),
    createdAt: timestamp("created_at", { withTimezone: true })
      .defaultNow()
      .notNull(),
  },
  (table) => [index("order_leads_created_idx").on(table.createdAt)]
);

export type ScanDeviceType = "ios" | "android" | "desktop" | "other";

export const scanEvents = pgTable(
  "scan_events",
  {
    id: uuid("id").defaultRandom().primaryKey(),
    venueId: uuid("venue_id")
      .references(() => venues.id, { onDelete: "cascade" }),
    plaqueId: uuid("plaque_id").references(() => plaques.id, {
      onDelete: "set null",
    }),
    deviceType: text("device_type").$type<ScanDeviceType>().notNull(),
    scannedAt: timestamp("scanned_at", { withTimezone: true })
      .defaultNow()
      .notNull(),
  },
  (table) => [
    index("scan_events_venue_scanned_idx").on(table.venueId, table.scannedAt),
    index("scan_events_plaque_idx").on(table.plaqueId),
  ]
);

export const venuesRelations = relations(venues, ({ many }) => ({
  plaques: many(plaques),
}));

export const plaquesRelations = relations(plaques, ({ one }) => ({
  batch: one(plaqueBatches, { fields: [plaques.batchId], references: [plaqueBatches.id] }),
  venue: one(venues, {
    fields: [plaques.venueId],
    references: [venues.id],
  }),
}));

export type VenueRecord = typeof venues.$inferSelect;
export type NewVenueRecord = typeof venues.$inferInsert;
export type PlaqueRecord = typeof plaques.$inferSelect;
export type NewPlaqueRecord = typeof plaques.$inferInsert;
export type AuthLockoutRecord = typeof authLockouts.$inferSelect;
export type AuthAuditLogRecord = typeof authAuditLogs.$inferSelect;
export type AdminSessionRecord = typeof adminSessions.$inferSelect;
export type OrderLeadRecord = typeof orderLeads.$inferSelect;
export type ScanEventRecord = typeof scanEvents.$inferSelect;

// Historical snapshots: reassigning a plaque must never move earlier traffic.
export const linkEvents = pgTable("link_events", {
  id: uuid("id").defaultRandom().primaryKey(),
  occurredAt: timestamp("occurred_at", {withTimezone:true}).notNull(),
  venueId:uuid("venue_id"), venue:text("venue"),
  batchId:uuid("batch_id"), batch:text("batch"),tag:text("tag"),
  plaqueId:uuid("plaque_id"), label:text("label"),code:text("code"),
  destination:text("destination"),
  status:integer("status").notNull(), elapsedMs:integer("elapsed_ms").notNull(),
  kind:text("kind").notNull(), source:text("source"),
  device:text("device"), os:text("os"), browser:text("browser"),
  language:text("language"), country:text("country"), referrer:text("referrer"),
  region:text("region"),city:text("city"),manufacturer:text("manufacturer"),model:text("model"),
  campaign:text("campaign"),
}, t=>[
 index("link_events_time").on(t.occurredAt,t.id),
 index("link_events_venue_time").on(t.venueId,t.occurredAt),
 index("link_events_batch_time").on(t.batchId,t.occurredAt),
 index("link_events_plaque_time").on(t.plaqueId,t.occurredAt),
])
