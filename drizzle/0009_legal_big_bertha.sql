ALTER TABLE "engagement" DROP CONSTRAINT "engagement_user_id_user_id_fk";
--> statement-breakpoint
ALTER TABLE "engagement" DROP CONSTRAINT "engagement_client_id_client_id_fk";
--> statement-breakpoint
DROP INDEX "engagement_userId_idx";--> statement-breakpoint
ALTER TABLE "engagement" ALTER COLUMN "client_id" SET NOT NULL;--> statement-breakpoint
ALTER TABLE "engagement" ADD CONSTRAINT "engagement_client_id_client_id_fk" FOREIGN KEY ("client_id") REFERENCES "public"."client"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "engagement" DROP COLUMN "email";--> statement-breakpoint
ALTER TABLE "engagement" DROP COLUMN "user_id";