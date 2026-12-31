CREATE TABLE "applicant_work_experiences" (
	"id" text PRIMARY KEY NOT NULL,
	"profile_id" text NOT NULL,
	"company_name" text NOT NULL,
	"job_title" text NOT NULL,
	"employment_type" "employment_type",
	"workplace_type" "workplace_type",
	"location" text,
	"start_date" date NOT NULL,
	"end_date" date,
	"is_current" boolean DEFAULT false NOT NULL,
	"summary" text,
	"highlights" jsonb DEFAULT '[]'::jsonb NOT NULL,
	"sort_order" integer DEFAULT 0 NOT NULL,
	"metadata" jsonb DEFAULT '{}'::jsonb NOT NULL,
	"created_at" timestamp NOT NULL,
	"updated_at" timestamp NOT NULL
);
--> statement-breakpoint
ALTER TABLE "applicant_work_experiences" ADD CONSTRAINT "applicant_work_experiences_profile_id_applicant_profiles_id_fk" FOREIGN KEY ("profile_id") REFERENCES "public"."applicant_profiles"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
CREATE INDEX "applicant_work_exp_profile_sort_idx" ON "applicant_work_experiences" USING btree ("profile_id","sort_order","start_date");