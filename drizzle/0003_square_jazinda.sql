CREATE TABLE "step" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"stream_id" uuid NOT NULL,
	"order" integer DEFAULT 0 NOT NULL,
	"type" text NOT NULL,
	"title" text NOT NULL,
	"day_offset" integer DEFAULT 0 NOT NULL,
	"assignee_type" text,
	"assignee_id" text,
	"config" jsonb DEFAULT '{}'::jsonb NOT NULL,
	"created_at" timestamp DEFAULT now() NOT NULL,
	"updated_at" timestamp DEFAULT now() NOT NULL
);
--> statement-breakpoint
ALTER TABLE "stream" ADD COLUMN "group_id" uuid;--> statement-breakpoint
ALTER TABLE "step" ADD CONSTRAINT "step_stream_id_stream_id_fk" FOREIGN KEY ("stream_id") REFERENCES "public"."stream"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
CREATE INDEX "step_streamId_idx" ON "step" USING btree ("stream_id");--> statement-breakpoint
CREATE INDEX "step_streamId_order_idx" ON "step" USING btree ("stream_id","order");--> statement-breakpoint
ALTER TABLE "stream" ADD CONSTRAINT "stream_group_id_group_id_fk" FOREIGN KEY ("group_id") REFERENCES "public"."group"("id") ON DELETE set null ON UPDATE no action;--> statement-breakpoint
CREATE INDEX "stream_groupId_idx" ON "stream" USING btree ("group_id");