-- Data migration: remap auth roles to new vocabulary
-- hr_admin → admin, manager → member, new_hire → client
UPDATE "user" SET "role" = 'admin' WHERE "role" = 'hr_admin';
--> statement-breakpoint
UPDATE "user" SET "role" = 'member' WHERE "role" = 'manager';
--> statement-breakpoint
UPDATE "user" SET "role" = 'client' WHERE "role" = 'new_hire';
--> statement-breakpoint
UPDATE "organization_user" SET "role" = 'admin' WHERE "role" = 'hr_admin';
--> statement-breakpoint
UPDATE "organization_user" SET "role" = 'member' WHERE "role" = 'manager';
--> statement-breakpoint
UPDATE "organization_user" SET "role" = 'client' WHERE "role" = 'new_hire';
--> statement-breakpoint
UPDATE "invitation" SET "role" = 'admin' WHERE "role" = 'hr_admin';
--> statement-breakpoint
UPDATE "invitation" SET "role" = 'member' WHERE "role" = 'manager';
--> statement-breakpoint
UPDATE "invitation" SET "role" = 'client' WHERE "role" = 'new_hire';
--> statement-breakpoint

CREATE TABLE "notification" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"user_id" text NOT NULL,
	"engagement_id" uuid,
	"template" text NOT NULL,
	"data" jsonb DEFAULT '{}'::jsonb NOT NULL,
	"is_read" boolean DEFAULT false NOT NULL,
	"created_at" timestamp DEFAULT now() NOT NULL
);
--> statement-breakpoint
ALTER TABLE "invitation" ALTER COLUMN "role" SET DEFAULT 'member';--> statement-breakpoint
ALTER TABLE "user" ALTER COLUMN "role" SET DEFAULT 'admin';--> statement-breakpoint
ALTER TABLE "template_step" ADD COLUMN "approver_type" text;--> statement-breakpoint
ALTER TABLE "template_step" ADD COLUMN "approver_id" text;--> statement-breakpoint
ALTER TABLE "template_step" ADD COLUMN "allow_assignee_skip" boolean DEFAULT false NOT NULL;--> statement-breakpoint
ALTER TABLE "task" ADD COLUMN "approver_type" text;--> statement-breakpoint
ALTER TABLE "task" ADD COLUMN "approver_id" text;--> statement-breakpoint
ALTER TABLE "notification" ADD CONSTRAINT "notification_user_id_user_id_fk" FOREIGN KEY ("user_id") REFERENCES "public"."user"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
CREATE INDEX "notification_userId_idx" ON "notification" USING btree ("user_id");--> statement-breakpoint
CREATE INDEX "notification_userId_isRead_idx" ON "notification" USING btree ("user_id","is_read");--> statement-breakpoint
CREATE INDEX "engagement_clientId_idx" ON "engagement" USING btree ("client_id");