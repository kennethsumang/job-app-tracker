// ---------------------------------------------------------------------------
// Union types
// ---------------------------------------------------------------------------

/** Union of all valid application statuses */
export type ApplicationStatus =
  | 'DRAFT'
  | 'APPLIED'
  | 'SCREENING'
  | 'INTERVIEW'
  | 'TECHNICAL_INTERVIEW'
  | 'FINAL_INTERVIEW'
  | 'OFFER'
  | 'ACCEPTED'
  | 'REJECTED'
  | 'WITHDRAWN';

/** Union of all valid employment types */
export type EmploymentType = 'FULL_TIME' | 'PART_TIME' | 'CONTRACT' | 'INTERNSHIP' | 'TEMPORARY' | 'FREELANCE';

/** Union of all valid workplace types */
export type WorkplaceType = 'REMOTE' | 'HYBRID' | 'ONSITE';

/** Union of all valid salary periods */
export type SalaryPeriod = 'HOURLY' | 'DAILY' | 'MONTHLY' | 'ANNUAL';

/** Union of all valid interview types */
export type InterviewType = 'SCREENING' | 'PHONE' | 'TECHNICAL' | 'FINAL' | 'HR' | 'OTHER';

/** Union of all valid activity types */
export type ActivityType = 'CREATED' | 'UPDATED' | 'STATUS_CHANGED';

// ---------------------------------------------------------------------------
// Domain models (shape returned from the database / API)
// ---------------------------------------------------------------------------

/** The shape of a JobApplication record returned from the database */
export interface JobApplication {
  id: string;
  userId: string;
  companyName: string;
  companyWebsite: string | null;
  positionTitle: string;
  jobLocation: string | null;
  employmentType: EmploymentType | null;
  workplaceType: WorkplaceType | null;
  salaryMin: number | null;
  salaryMax: number | null;
  salaryCurrency: string | null;
  salaryPeriod: SalaryPeriod | null;
  status: ApplicationStatus;
  lastContactedAt: Date | null;
  offerDeadline: Date | null;
  rejectedAt: Date | null;
  appliedAt?: Date | null;
  recruiterName: string | null;
  recruiterEmail: string | null;
  recruiterPhone: string | null;
  jobPostingUrl: string | null;
  jobDescription: string | null;
  coverLetterUrl: string | null;
  source: string | null;
  notes: string | null;
  createdAt: Date;
  updatedAt: Date;
  deletedAt: Date | null;
}

/** The shape of a StatusChangelog record */
export interface JobApplicationStatusChangelog {
  id: string;
  jobApplicationId: string;
  oldStatus: ApplicationStatus;
  newStatus: ApplicationStatus;
  createdAt: Date;
}

/** The shape of an Interview record */
export interface JobApplicationInterview {
  id: string;
  applicationId: string;
  type: InterviewType;
  scheduledAt: Date | null;
  timezone: string | null;
  location: string | null;
  notes: string | null;
  createdAt: Date;
  updatedAt: Date | null;
}

// ---------------------------------------------------------------------------
// Generic wrappers
// ---------------------------------------------------------------------------

/** Paginated response wrapper */
export interface PaginatedResponse<T> {
  data: T[];
  count: number;
}

// ---------------------------------------------------------------------------
// Service-layer input types (plain shapes, no class-validator)
// ---------------------------------------------------------------------------

/** Filtering / pagination input for listing applications */
export interface ListApplicationsInput {
  search?: string;
  statuses?: ApplicationStatus[];
  showDeleted?: boolean;
  page?: number;
  limit?: number;
  appliedFrom?: string;
  appliedTo?: string;
  timezone?: string;
}
