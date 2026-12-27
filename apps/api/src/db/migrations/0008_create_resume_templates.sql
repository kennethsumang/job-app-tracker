CREATE TYPE "public"."resume_page_size" AS ENUM('A4', 'LETTER', 'LEGAL');--> statement-breakpoint
CREATE TABLE "resume_templates" (
	"id" text PRIMARY KEY NOT NULL,
	"user_id" text NOT NULL,
	"name" text NOT NULL,
	"page_size" "resume_page_size" DEFAULT 'A4' NOT NULL,
	"content" jsonb NOT NULL,
	"created_at" timestamp NOT NULL,
	"updated_at" timestamp NOT NULL
);
--> statement-breakpoint
ALTER TABLE "resume_templates" ADD CONSTRAINT "resume_templates_user_id_users_id_fk" FOREIGN KEY ("user_id") REFERENCES "public"."users"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
CREATE INDEX "resume_templates_user_updated_idx" ON "resume_templates" USING btree ("user_id","updated_at");