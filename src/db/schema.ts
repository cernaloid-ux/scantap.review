import { relations } from "drizzle-orm";
import {
  boolean,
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

export const plaques = pgTable(
  "plaques",
  {
    id: uuid("id").defaultRandom().primaryKey(),
    venueId: uuid("venue_id")
      .notNull()
      .references(() => venues.id, { onDelete: "cascade" }),
    code: text("code").notNull(),
    targetUrlOverride: text("target_url_override"),
    scanCount: integer("scan_count").default(0).notNull(),
    lastScannedAt: timestamp("last_scanned_at", { withTimezone: true }),
    createdAt: timestamp("created_at", { withTimezone: true })
      .defaultNow()
      .notNull(),
  },
  (table) => [
    uniqueIndex("plaques_venue_code_uidx").on(table.venueId, table.code),
    index("plaques_venue_id_idx").on(table.venueId),
  ]
);

export const venuesRelations = relations(venues, ({ many }) => ({
  plaques: many(plaques),
}));

export const plaquesRelations = relations(plaques, ({ one }) => ({
  venue: one(venues, {
    fields: [plaques.venueId],
    references: [venues.id],
  }),
}));

export type VenueRecord = typeof venues.$inferSelect;
export type NewVenueRecord = typeof venues.$inferInsert;
export type PlaqueRecord = typeof plaques.$inferSelect;
export type NewPlaqueRecord = typeof plaques.$inferInsert;
