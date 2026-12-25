CREATE TABLE "link_events" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"occurred_at" timestamp with time zone NOT NULL,
	"venue_id" uuid,
	"venue" text,
	"batch_id" uuid,
	"batch" text,
	"tag" text,
	"plaque_id" uuid,
	"label" text,
	"code" text,
	"destination" text,
	"status" integer NOT NULL,
	"elapsed_ms" integer NOT NULL,
	"kind" text NOT NULL,
	"source" text,
	"device" text,
	"os" text,
	"browser" text,
	"language" text,
	"country" text,
	"referrer" text,
	"region" text,
	"city" text,
	"manufacturer" text,
	"model" text,
	"campaign" text
);
--> statement-breakpoint
CREATE INDEX "link_events_time" ON "link_events" USING btree ("occurred_at","id");--> statement-breakpoint
CREATE INDEX "link_events_venue_time" ON "link_events" USING btree ("venue_id","occurred_at");--> statement-breakpoint
CREATE INDEX "link_events_batch_time" ON "link_events" USING btree ("batch_id","occurred_at");--> statement-breakpoint
CREATE INDEX "link_events_plaque_time" ON "link_events" USING btree ("plaque_id","occurred_at");