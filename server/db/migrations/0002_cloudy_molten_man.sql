CREATE TABLE "daily_reports" (
	"id" serial PRIMARY KEY NOT NULL,
	"report_date" date NOT NULL,
	"total_orders" integer DEFAULT 0 NOT NULL,
	"card_orders" integer DEFAULT 0 NOT NULL,
	"counter_orders" integer DEFAULT 0 NOT NULL,
	"cancelled_orders" integer DEFAULT 0 NOT NULL,
	"card_revenue" numeric(10, 2) DEFAULT '0' NOT NULL,
	"counter_revenue" numeric(10, 2) DEFAULT '0' NOT NULL,
	"total_revenue" numeric(10, 2) DEFAULT '0' NOT NULL,
	"avg_completion_seconds" integer,
	"closed_by" integer,
	"closed_at" timestamp DEFAULT now(),
	"notes" text,
	CONSTRAINT "daily_reports_report_date_unique" UNIQUE("report_date")
);
--> statement-breakpoint
ALTER TABLE "daily_reports" ADD CONSTRAINT "daily_reports_closed_by_staff_accounts_id_fk" FOREIGN KEY ("closed_by") REFERENCES "public"."staff_accounts"("id") ON DELETE no action ON UPDATE no action;