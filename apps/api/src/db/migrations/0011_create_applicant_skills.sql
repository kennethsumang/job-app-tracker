CREATE TYPE "public"."skill_proficiency" AS ENUM('BEGINNER', 'INTERMEDIATE', 'ADVANCED', 'EXPERT');--> statement-breakpoint
CREATE TABLE "applicant_skills" (
	"id" text PRIMARY KEY NOT NULL,
	"profile_id" text NOT NULL,
	"name" text NOT NULL,
	"category" text,
	"proficiency" "skill_proficiency",
	"sort_order" integer DEFAULT 0 NOT NULL,
	"created_at" timestamp NOT NULL,
	"updated_at" timestamp NOT NULL
);
--> statement-breakpoint
ALTER TABLE "applicant_skills" ADD CONSTRAINT "applicant_skills_profile_id_applicant_profiles_id_fk" FOREIGN KEY ("profile_id") REFERENCES "public"."applicant_profiles"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
CREATE INDEX "applicant_skills_profile_sort_idx" ON "applicant_skills" USING btree ("profile_id","sort_order");--> statement-breakpoint
CREATE INDEX "applicant_skills_profile_category_sort_idx" ON "applicant_skills" USING btree ("profile_id","category","sort_order");--> statement-breakpoint
CREATE UNIQUE INDEX "applicant_skills_profile_lower_name_uidx" ON "applicant_skills" USING btree ("profile_id",lower("name"));