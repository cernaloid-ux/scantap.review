ALTER TABLE "order_leads" ADD COLUMN "first_name" text;--> statement-breakpoint
ALTER TABLE "order_leads" ADD COLUMN "last_name" text;--> statement-breakpoint
ALTER TABLE "order_leads" ADD COLUMN "city" text;--> statement-breakpoint
ALTER TABLE "order_leads" ADD COLUMN "address" text;--> statement-breakpoint
ALTER TABLE "order_leads" ADD COLUMN "items" jsonb;--> statement-breakpoint
ALTER TABLE "order_leads" ADD COLUMN "total_mdl" integer;