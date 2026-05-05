ALTER TABLE "orders" ADD COLUMN "collected_at" timestamp;--> statement-breakpoint
ALTER TABLE "orders" ADD COLUMN "completion_time_seconds" integer;