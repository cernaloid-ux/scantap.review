CREATE TABLE "plaque_batches" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"batch_date" date NOT NULL,
	"template_id" text NOT NULL,
	"design_config" jsonb NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL
);
--> statement-breakpoint
ALTER TABLE "plaques" ALTER COLUMN "venue_id" DROP NOT NULL;--> statement-breakpoint
ALTER TABLE "scan_events" ALTER COLUMN "venue_id" DROP NOT NULL;--> statement-breakpoint
ALTER TABLE "plaques" ADD COLUMN "batch_id" uuid;--> statement-breakpoint
CREATE INDEX "plaque_batches_date_idx" ON "plaque_batches" USING btree ("batch_date");--> statement-breakpoint
ALTER TABLE "plaques" ADD CONSTRAINT "plaques_batch_id_plaque_batches_id_fk" FOREIGN KEY ("batch_id") REFERENCES "public"."plaque_batches"("id") ON DELETE restrict ON UPDATE no action;--> statement-breakpoint
CREATE UNIQUE INDEX "plaques_batch_code_uidx" ON "plaques" USING btree ("batch_id","code");--> statement-breakpoint
ALTER TABLE "plaques" ADD CONSTRAINT "plaques_one_owner" CHECK (num_nonnulls("plaques"."venue_id", "plaques"."batch_id") = 1);