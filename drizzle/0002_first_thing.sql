CREATE TABLE "order_leads" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"venue_name" text NOT NULL,
	"contact" text NOT NULL,
	"quantity" text NOT NULL,
	"comment" text,
	"status" text DEFAULT 'new' NOT NULL,
	"ip_hash" text NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE INDEX "order_leads_created_idx" ON "order_leads" USING btree ("created_at");