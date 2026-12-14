CREATE TABLE "plaques" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"venue_id" uuid NOT NULL,
	"code" text NOT NULL,
	"target_url_override" text,
	"scan_count" integer DEFAULT 0 NOT NULL,
	"last_scanned_at" timestamp with time zone,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE TABLE "venues" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"name" text NOT NULL,
	"slug" text NOT NULL,
	"target_url" text NOT NULL,
	"is_active" boolean DEFAULT true NOT NULL,
	"plaque_mode" text DEFAULT 'unique' NOT NULL,
	"shared_quantity" integer DEFAULT 1 NOT NULL,
	"direct_scans" integer DEFAULT 0 NOT NULL,
	"last_scanned_at" timestamp with time zone,
	"design_config" jsonb NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	"updated_at" timestamp with time zone DEFAULT now() NOT NULL,
	CONSTRAINT "venues_slug_unique" UNIQUE("slug")
);
--> statement-breakpoint
ALTER TABLE "plaques" ADD CONSTRAINT "plaques_venue_id_venues_id_fk" FOREIGN KEY ("venue_id") REFERENCES "public"."venues"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
CREATE UNIQUE INDEX "plaques_venue_code_uidx" ON "plaques" USING btree ("venue_id","code");--> statement-breakpoint
CREATE INDEX "plaques_venue_id_idx" ON "plaques" USING btree ("venue_id");