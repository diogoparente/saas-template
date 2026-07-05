-- Create new client table
CREATE TABLE IF NOT EXISTS "client" (
  "id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
  "organization_id" uuid NOT NULL,
  "name" text NOT NULL,
  "contact_name" text NOT NULL,
  "contact_email" text NOT NULL,
  "created_at" timestamp DEFAULT now() NOT NULL,
  "updated_at" timestamp DEFAULT now() NOT NULL
);
--> statement-breakpoint

-- Rename tables
ALTER TABLE "company" RENAME TO "organization";
--> statement-breakpoint
ALTER TABLE "company_user" RENAME TO "organization_user";
--> statement-breakpoint
ALTER TABLE "group" RENAME TO "team";
--> statement-breakpoint
ALTER TABLE "stream" RENAME TO "template";
--> statement-breakpoint
ALTER TABLE "step" RENAME TO "template_step";
--> statement-breakpoint
ALTER TABLE "path" RENAME TO "engagement";
--> statement-breakpoint
ALTER TABLE "path_step" RENAME TO "task";
--> statement-breakpoint

-- Rename indexes for organization_user
ALTER INDEX "company_user_companyId_idx" RENAME TO "organization_user_organizationId_idx";
--> statement-breakpoint
ALTER INDEX "company_user_userId_idx" RENAME TO "organization_user_userId_idx";
--> statement-breakpoint

-- Rename indexes for team
ALTER INDEX "group_companyId_idx" RENAME TO "team_organizationId_idx";
--> statement-breakpoint
ALTER INDEX "group_slug_idx" RENAME TO "team_slug_idx";
--> statement-breakpoint

-- Rename indexes for template
ALTER INDEX "stream_companyId_idx" RENAME TO "template_organizationId_idx";
--> statement-breakpoint
ALTER INDEX "stream_groupId_idx" RENAME TO "template_teamId_idx";
--> statement-breakpoint
ALTER INDEX "stream_slug_idx" RENAME TO "template_slug_idx";
--> statement-breakpoint

-- Rename indexes for template_step
ALTER INDEX "step_streamId_idx" RENAME TO "template_step_templateId_idx";
--> statement-breakpoint
ALTER INDEX "step_streamId_order_idx" RENAME TO "template_step_templateId_order_idx";
--> statement-breakpoint

-- Rename indexes for engagement
ALTER INDEX "path_companyId_idx" RENAME TO "engagement_organizationId_idx";
--> statement-breakpoint
ALTER INDEX "path_managerId_idx" RENAME TO "engagement_ownerId_idx";
--> statement-breakpoint

-- Rename indexes for task
ALTER INDEX "path_step_pathId_idx" RENAME TO "task_engagementId_idx";
--> statement-breakpoint
ALTER INDEX "path_step_pathId_order_idx" RENAME TO "task_engagementId_order_idx";
--> statement-breakpoint

-- Rename indexes for invitation
ALTER INDEX "invitation_companyId_idx" RENAME TO "invitation_organizationId_idx";
--> statement-breakpoint

-- Rename columns: organization_user
ALTER TABLE "organization_user" RENAME COLUMN "company_id" TO "organization_id";
--> statement-breakpoint

-- Rename columns: team
ALTER TABLE "team" RENAME COLUMN "company_id" TO "organization_id";
--> statement-breakpoint

-- Rename columns: invitation
ALTER TABLE "invitation" RENAME COLUMN "company_id" TO "organization_id";
--> statement-breakpoint

-- Rename columns: template
ALTER TABLE "template" RENAME COLUMN "company_id" TO "organization_id";
--> statement-breakpoint
ALTER TABLE "template" RENAME COLUMN "group_id" TO "team_id";
--> statement-breakpoint
ALTER TABLE "template" RENAME COLUMN "is_starter" TO "is_suggested";
--> statement-breakpoint

-- Rename columns: template_step
ALTER TABLE "template_step" RENAME COLUMN "stream_id" TO "template_id";
--> statement-breakpoint

-- Rename columns: engagement
ALTER TABLE "engagement" RENAME COLUMN "company_id" TO "organization_id";
--> statement-breakpoint
ALTER TABLE "engagement" RENAME COLUMN "manager_id" TO "owner_id";
--> statement-breakpoint

-- Add new columns to engagement
ALTER TABLE "engagement" ADD COLUMN "client_id" uuid;
--> statement-breakpoint
ALTER TABLE "engagement" ADD COLUMN "description" text;
--> statement-breakpoint

-- Drop job_title column from engagement
ALTER TABLE "engagement" DROP COLUMN IF EXISTS "job_title";
--> statement-breakpoint

-- Rename columns: task
ALTER TABLE "task" RENAME COLUMN "path_id" TO "engagement_id";
--> statement-breakpoint
ALTER TABLE "task" RENAME COLUMN "stream_id" TO "template_id";
--> statement-breakpoint
ALTER TABLE "task" RENAME COLUMN "stream_name" TO "template_name";
--> statement-breakpoint

-- Add client foreign key
ALTER TABLE "client" ADD CONSTRAINT "client_organization_id_organization_id_fk"
  FOREIGN KEY ("organization_id") REFERENCES "public"."organization"("id") ON DELETE cascade ON UPDATE no action;
--> statement-breakpoint

-- Add engagement -> client FK
ALTER TABLE "engagement" ADD CONSTRAINT "engagement_client_id_client_id_fk"
  FOREIGN KEY ("client_id") REFERENCES "public"."client"("id") ON DELETE set null ON UPDATE no action;
--> statement-breakpoint

-- Add engagement userId index
CREATE INDEX IF NOT EXISTS "engagement_userId_idx" ON "engagement" USING btree ("user_id");
--> statement-breakpoint

-- Create indexes for client
CREATE INDEX IF NOT EXISTS "client_organizationId_idx" ON "client" USING btree ("organization_id");
