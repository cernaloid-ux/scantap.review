CREATE TABLE "scan_events" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"venue_id" uuid NOT NULL,
	"plaque_id" uuid,
	"device_type" text NOT NULL,
	"scanned_at" timestamp with time zone DEFAULT now() NOT NULL
);
--> statement-breakpoint
ALTER TABLE "scan_events" ADD CONSTRAINT "scan_events_venue_id_venues_id_fk" FOREIGN KEY ("venue_id") REFERENCES "public"."venues"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "scan_events" ADD CONSTRAINT "scan_events_plaque_id_plaques_id_fk" FOREIGN KEY ("plaque_id") REFERENCES "public"."plaques"("id") ON DELETE set null ON UPDATE no action;--> statement-breakpoint
CREATE INDEX "scan_events_venue_scanned_idx" ON "scan_events" USING btree ("venue_id","scanned_at");--> statement-breakpoint
CREATE INDEX "scan_events_plaque_idx" ON "scan_events" USING btree ("plaque_id");