import {
  applicantCredentials,
  applicantEducations,
  applicantSkills,
  applicantWorkExperiences,
} from '../../db/schema';

export const WORK_EXPERIENCE_SELECT = {
  id: applicantWorkExperiences.id,
  companyName: applicantWorkExperiences.companyName,
  jobTitle: applicantWorkExperiences.jobTitle,
  employmentType: applicantWorkExperiences.employmentType,
  workplaceType: applicantWorkExperiences.workplaceType,
  location: applicantWorkExperiences.location,
  startDate: applicantWorkExperiences.startDate,
  endDate: applicantWorkExperiences.endDate,
  isCurrent: applicantWorkExperiences.isCurrent,
  summary: applicantWorkExperiences.summary,
  highlights: applicantWorkExperiences.highlights,
  sortOrder: applicantWorkExperiences.sortOrder,
  metadata: applicantWorkExperiences.metadata,
  createdAt: applicantWorkExperiences.createdAt,
  updatedAt: applicantWorkExperiences.updatedAt,
} as const;

export const EDUCATION_SELECT = {
  id: applicantEducations.id,
  institution: applicantEducations.institution,
  program: applicantEducations.program,
  location: applicantEducations.location,
  startDate: applicantEducations.startDate,
  endDate: applicantEducations.endDate,
  isCurrent: applicantEducations.isCurrent,
  achievements: applicantEducations.achievements,
  highlights: applicantEducations.highlights,
  sortOrder: applicantEducations.sortOrder,
  metadata: applicantEducations.metadata,
  createdAt: applicantEducations.createdAt,
  updatedAt: applicantEducations.updatedAt,
} as const;

export const CREDENTIAL_SELECT = {
  id: applicantCredentials.id,
  type: applicantCredentials.type,
  name: applicantCredentials.name,
  issuingOrganization: applicantCredentials.issuingOrganization,
  credentialId: applicantCredentials.credentialId,
  credentialUrl: applicantCredentials.credentialUrl,
  issuedAt: applicantCredentials.issuedAt,
  expiresAt: applicantCredentials.expiresAt,
  doesNotExpire: applicantCredentials.doesNotExpire,
  sortOrder: applicantCredentials.sortOrder,
  metadata: applicantCredentials.metadata,
  createdAt: applicantCredentials.createdAt,
  updatedAt: applicantCredentials.updatedAt,
} as const;

export const SKILL_SELECT = {
  id: applicantSkills.id,
  name: applicantSkills.name,
  category: applicantSkills.category,
  proficiency: applicantSkills.proficiency,
  sortOrder: applicantSkills.sortOrder,
  createdAt: applicantSkills.createdAt,
  updatedAt: applicantSkills.updatedAt,
} as const;
