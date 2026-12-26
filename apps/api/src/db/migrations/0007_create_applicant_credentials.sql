CREATE TYPE "public"."credential_type" AS ENUM('CERTIFICATION', 'LICENSE');--> statement-breakpoint
CREATE TABLE "applicant_credentials" (
	"id" text PRIMARY KEY NOT NULL,
	"profile_id" text NOT NULL,
	"type" "credential_type" NOT NULL,
	"name" text NOT NULL,
	"issuing_organization" text NOT NULL,
	"credential_id" text,
	"credential_url" text,
	"issued_at" date,
	"expires_at" date,
	"does_not_expire" boolean DEFAULT false NOT NULL,
	"sort_order" integer DEFAULT 0 NOT NULL,
	"metadata" jsonb DEFAULT '{}'::jsonb NOT NULL,
	"created_at" timestamp NOT NULL,
	"updated_at" timestamp NOT NULL
);
--> statement-breakpoint
ALTER TABLE "applicant_credentials" ADD CONSTRAINT "applicant_credentials_profile_id_applicant_profiles_id_fk" FOREIGN KEY ("profile_id") REFERENCES "public"."applicant_profiles"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
CREATE INDEX "applicant_cred_profile_type_sort_idx" ON "applicant_credentials" USING btree ("profile_id","type","sort_order");--> statement-breakpoint
CREATE INDEX "applicant_cred_expires_at_idx" ON "applicant_credentials" USING btree ("expires_at") WHERE "applicant_credentials"."expires_at" is not null;