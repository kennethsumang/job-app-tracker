import 'package:mobile/features/applications/data/models/application_enums.dart';
import 'package:mobile/features/applications/data/models/job_application.dart';

/// Application statuses counted as "In Progress" on the Dashboard, mirroring
/// `IN_PROGRESS_STATUSES` in `apps/web/src/features/app/features/dashboard/hooks/use-dashboard.ts`.
const List<ApplicationStatus> kInProgressStatuses = [
  ApplicationStatus.applied,
  ApplicationStatus.screening,
  ApplicationStatus.interview,
  ApplicationStatus.technicalInterview,
  ApplicationStatus.finalInterview,
  ApplicationStatus.offer,
];

/// Pre-built filters object sent to `GET /api/applications?limit=1` for the
/// "In Progress" summary tile.
const ApplicationFilters kInProgressFilters = ApplicationFilters(
  statuses: kInProgressStatuses,
);

/// Comma-separated `?statuses=` route query parameter used when navigating
/// from the "In Progress" summary tile to the Applications tab.
const String kInProgressStatusesQueryParam =
    'APPLIED,SCREENING,INTERVIEW,TECHNICAL_INTERVIEW,FINAL_INTERVIEW,OFFER';
