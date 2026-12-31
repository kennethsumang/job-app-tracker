CREATE TYPE "public"."salary_period" AS ENUM('HOURLY', 'DAILY', 'MONTHLY', 'ANNUAL');--> statement-breakpoint
ALTER TABLE "job_applications" ALTER COLUMN "salary_min" SET DATA TYPE numeric(12, 2);--> statement-breakpoint
ALTER TABLE "job_applications" ALTER COLUMN "salary_max" SET DATA TYPE numeric(12, 2);--> statement-breakpoint
ALTER TABLE "job_applications" ADD COLUMN "salary_period" "salary_period";--> statement-breakpoint
ALTER TABLE "settings" ADD COLUMN "default_salary_period" "salary_period" DEFAULT 'MONTHLY' NOT NULL;