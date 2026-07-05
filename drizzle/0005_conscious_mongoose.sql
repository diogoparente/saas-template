ALTER TABLE "path_step" ADD COLUMN "is_skipped" boolean DEFAULT false NOT NULL;--> statement-breakpoint
ALTER TABLE "path_step" ADD COLUMN "is_deleted" boolean DEFAULT false NOT NULL;