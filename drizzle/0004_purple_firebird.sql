CREATE TABLE "path" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"company_id" uuid NOT NULL,
	"manager_id" text,
	"name" text NOT NULL,
	"email" text NOT NULL,
	"start_date" text NOT NULL,
	"job_title" text,
	"status" text DEFAULT 'draft' NOT NULL,
	"created_at" timestamp DEFAULT now() NOT NULL,
	"updated_at" timestamp DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE TABLE "path_step" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"path_id" uuid NOT NULL,
	"stream_id" uuid,
	"stream_name" text NOT NULL,
	"type" text NOT NULL,
	"title" text NOT NULL,
	"day_offset" integer DEFAULT 0 NOT NULL,
	"absolute_date" text NOT NULL,
	"assignee_type" text,
	"assignee_id" text,
	"config" jsonb DEFAULT '{}'::jsonb NOT NULL,
	"status" text DEFAULT 'pending' NOT NULL,
	"order" integer DEFAULT 0 NOT NULL,
	"created_at" timestamp DEFAULT now() NOT NULL,
	"updated_at" timestamp DEFAULT now() NOT NULL
);
--> statement-breakpoint
ALTER TABLE "path" ADD CONSTRAINT "path_company_id_company_id_fk" FOREIGN KEY ("company_id") REFERENCES "public"."company"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "path" ADD CONSTRAINT "path_manager_id_user_id_fk" FOREIGN KEY ("manager_id") REFERENCES "public"."user"("id") ON DELETE set null ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "path_step" ADD CONSTRAINT "path_step_path_id_path_id_fk" FOREIGN KEY ("path_id") REFERENCES "public"."path"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
CREATE INDEX "path_companyId_idx" ON "path" USING btree ("company_id");--> statement-breakpoint
CREATE INDEX "path_managerId_idx" ON "path" USING btree ("manager_id");--> statement-breakpoint
CREATE INDEX "path_step_pathId_idx" ON "path_step" USING btree ("path_id");--> statement-breakpoint
CREATE INDEX "path_step_pathId_order_idx" ON "path_step" USING btree ("path_id","order");