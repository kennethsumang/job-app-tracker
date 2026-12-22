// ignore: unused_import
import 'package:intl/intl.dart' as intl;

import 'app_localizations.dart';

// ignore_for_file: type=lint

/// The translations for English (`en`).
class AppLocalizationsEn extends AppLocalizations {
  AppLocalizationsEn([String locale = 'en']) : super(locale);

  @override
  String get appName => 'Job App Tracker';

  @override
  String get appShortName => 'Job Tracker';

  @override
  String get appDescription =>
      'Track every application, interview, and follow-up in one place.';

  @override
  String get navDashboard => 'Dashboard';

  @override
  String get navApplications => 'Applications';

  @override
  String get navCalendar => 'Calendar';

  @override
  String get navSettings => 'Settings';

  @override
  String get languageLabel => 'Language';

  @override
  String get languageEnglish => 'English';

  @override
  String get languageSpanish => 'Español';

  @override
  String get languageFilipino => 'Filipino';

  @override
  String get languageJapanese => '日本語';

  @override
  String get languageKorean => '한국어';

  @override
  String get sessionSignOut => 'Sign Out';

  @override
  String get sessionSigningOut => 'Signing out…';

  @override
  String get statusLoading => 'Loading…';

  @override
  String get loginSubtitle => 'Sign in to manage your job applications';

  @override
  String get loginContinueWithGoogle => 'Continue with Google';

  @override
  String get loginSubmitting => 'Redirecting to Google…';

  @override
  String get loginGoogleHint =>
      'Sign in or create an account automatically with Google.';

  @override
  String get loginAccountDeleted =>
      'Your account and all associated data have been permanently deleted.';

  @override
  String get loginErrorUnexpected =>
      'An unexpected error occurred. Please try again.';

  @override
  String get authErrorCancelled =>
      'Google sign-in was cancelled. Please try again.';

  @override
  String get authErrorSessionExpired =>
      'Your sign-in session expired. Please try again.';

  @override
  String get authErrorAccountLink =>
      'Unable to link your Google account. Please try again.';

  @override
  String get authErrorUserInfo =>
      'Could not retrieve your Google profile. Please try again.';

  @override
  String get authErrorSessionInvalid =>
      'Your session has expired. Please sign in again.';

  @override
  String get authErrorValidation => 'Please check your input and try again.';

  @override
  String get authErrorRateLimit => 'Too many attempts. Please try again later.';

  @override
  String get authErrorNetwork =>
      'Unable to reach the server. Please check your internet connection and try again.';

  @override
  String get offlineBannerMessage =>
      'You\'re offline. Check your internet connection.';

  @override
  String get onlineBannerRestored => 'Back online';

  @override
  String get retryAction => 'Retry';

  @override
  String get comingSoonPlaceholder => 'Coming soon';

  @override
  String signedInAs(String email) {
    return 'Signed in as $email';
  }

  @override
  String get applicationsTitle => 'Applications';

  @override
  String get applicationsSearchPlaceholder => 'Search company or position…';

  @override
  String get applicationsSearchAriaLabel => 'Search applications';

  @override
  String get applicationsSearchClear => 'Clear search';

  @override
  String get applicationsFiltersTitle => 'Filters';

  @override
  String get applicationsFiltersOpen => 'Open filters';

  @override
  String applicationsFiltersOpenWithCount(int count) {
    return 'Open filters ($count active)';
  }

  @override
  String get applicationsFiltersStatus => 'Status';

  @override
  String get applicationsFiltersIncludeDeleted =>
      'Include deleted applications';

  @override
  String get applicationsFiltersApply => 'Apply filters';

  @override
  String get applicationsFiltersClearAll => 'Clear all filters';

  @override
  String get statusDraft => 'Draft';

  @override
  String get statusApplied => 'Applied';

  @override
  String get statusScreening => 'Screening';

  @override
  String get statusInterview => 'Interview';

  @override
  String get statusTechnicalInterview => 'Technical interview';

  @override
  String get statusFinalInterview => 'Final interview';

  @override
  String get statusOffer => 'Offer';

  @override
  String get statusAccepted => 'Accepted';

  @override
  String get statusRejected => 'Rejected';

  @override
  String get statusWithdrawn => 'Withdrawn';

  @override
  String get employmentFullTime => 'Full time';

  @override
  String get employmentPartTime => 'Part time';

  @override
  String get employmentContract => 'Contract';

  @override
  String get employmentInternship => 'Internship';

  @override
  String get employmentTemporary => 'Temporary';

  @override
  String get employmentFreelance => 'Freelance';

  @override
  String get workplaceRemote => 'Remote';

  @override
  String get workplaceHybrid => 'Hybrid';

  @override
  String get workplaceOnsite => 'On-site';

  @override
  String applicationCardView(String company) {
    return 'View details for $company';
  }

  @override
  String applicationCardAppliedOn(String date) {
    return 'Applied $date';
  }

  @override
  String applicationCardCreatedOn(String date) {
    return 'Created $date';
  }

  @override
  String applicationCardDeletedOn(String date) {
    return 'Deleted $date';
  }

  @override
  String applicationCardEdit(String company) {
    return 'Edit application for $company';
  }

  @override
  String applicationCardDelete(String company) {
    return 'Delete application for $company';
  }

  @override
  String applicationCardRestore(String company) {
    return 'Restore application for $company';
  }

  @override
  String applicationCardPermanentDelete(String company) {
    return 'Permanently delete application for $company';
  }

  @override
  String get applicationsLoading => 'Loading applications';

  @override
  String get applicationsLoadError => 'Failed to load applications.';

  @override
  String get applicationsLoadMoreError => 'Couldn\'t load more applications.';

  @override
  String get applicationsRefreshError =>
      'Couldn\'t refresh applications. Please try again.';

  @override
  String get applicationsLoadMore => 'Load more';

  @override
  String get applicationsLoadingMore => 'Loading more applications…';

  @override
  String applicationsShowingCount(int shown, int total) {
    return 'Showing $shown of $total';
  }

  @override
  String get applicationsRetry => 'Try again';

  @override
  String get applicationsEmpty => 'No applications yet.';

  @override
  String get applicationsEmptyDeleted => 'No deleted applications found.';

  @override
  String get applicationsEmptyFiltered => 'No matching applications found.';

  @override
  String get applicationsEmptyFilteredHint =>
      'Try adjusting or clearing your filters.';

  @override
  String get applicationsEmptyHint =>
      'Tap the + button to add your first application.';

  @override
  String get applicationsFabLabel => 'Add application';

  @override
  String get applicationFormCreateTitle => 'New Application';

  @override
  String get applicationFormEditTitle => 'Edit Application';

  @override
  String get applicationFormStepBasics => 'Basics';

  @override
  String get applicationFormStepDetails => 'Details';

  @override
  String get applicationFormStepHintBasics => 'Step 1 — Basics';

  @override
  String get applicationFormStepHintDetails => 'Step 2 — Details';

  @override
  String get applicationFormCompanyName => 'Company name';

  @override
  String get applicationFormCompanyNamePlaceholder => 'e.g. Google';

  @override
  String get applicationFormPositionTitle => 'Position title';

  @override
  String get applicationFormPositionTitlePlaceholder =>
      'e.g. Software Engineer';

  @override
  String get applicationFormEmploymentType => 'Employment type';

  @override
  String get applicationFormWorkplaceType => 'Workplace';

  @override
  String get applicationFormNone => 'None';

  @override
  String get applicationFormLocation => 'Location';

  @override
  String get applicationFormLocationPlaceholder => 'City, Country';

  @override
  String get applicationFormWebsite => 'Company website';

  @override
  String get applicationFormWebsitePlaceholder => 'https://example.com';

  @override
  String get applicationFormSalaryMin => 'Salary min';

  @override
  String get applicationFormSalaryMax => 'Salary max';

  @override
  String get applicationFormCurrency => 'Currency';

  @override
  String get applicationFormNotes => 'Notes';

  @override
  String get applicationFormBack => 'Back';

  @override
  String get applicationFormCancel => 'Cancel';

  @override
  String get applicationFormNext => 'Next';

  @override
  String get applicationFormSave => 'Save';

  @override
  String get applicationFormCreate => 'Create';

  @override
  String get applicationFormErrorCompanyName => 'Company name is required.';

  @override
  String get applicationFormErrorPositionTitle => 'Position title is required.';

  @override
  String get applicationFormErrorWebsite =>
      'Enter a valid URL starting with http:// or https://.';

  @override
  String get applicationFormErrorSalaryNumber => 'Must be a whole number.';

  @override
  String get applicationFormErrorSalaryNegative =>
      'Salary must be non-negative.';

  @override
  String get applicationFormErrorSalaryMaxValue => 'Salary value is too large.';

  @override
  String get applicationFormErrorSalaryRange =>
      'Max salary must be greater than or equal to min salary.';

  @override
  String get applicationDeleteTitle => 'Delete application?';

  @override
  String get applicationPermanentDeleteTitle =>
      'Permanently delete application?';

  @override
  String applicationDeleteBody(String company) {
    return 'Are you sure you want to delete the application for \"$company\"? You can restore it later.';
  }

  @override
  String applicationPermanentDeleteBody(String company) {
    return 'This will permanently remove the application for \"$company\". This action cannot be undone.';
  }

  @override
  String get applicationDeleteCancel => 'Cancel';

  @override
  String get applicationDeleteConfirm => 'Delete';

  @override
  String get applicationPermanentDeleteConfirm => 'Delete forever';

  @override
  String get applicationMessageCreated => 'Application created.';

  @override
  String get applicationMessageCreateFailed => 'Failed to create application.';

  @override
  String get applicationMessageUpdated => 'Application updated.';

  @override
  String get applicationMessageUpdateFailed => 'Failed to update application.';

  @override
  String get applicationMessageDeleted => 'Application deleted.';

  @override
  String get applicationMessageDeleteFailed => 'Failed to delete application.';

  @override
  String get applicationMessageRestored => 'Application restored.';

  @override
  String get applicationMessageRestoreFailed =>
      'Failed to restore application.';

  @override
  String get applicationMessagePermanentDeleted =>
      'Application permanently deleted.';

  @override
  String get applicationMessagePermanentDeleteFailed =>
      'Failed to permanently delete application.';

  @override
  String get applicationErrorNetwork =>
      'You\'re offline or the server is unreachable. Please check your connection and try again.';

  @override
  String get applicationErrorRateLimit =>
      'Too many requests. Please wait a moment and try again.';

  @override
  String get applicationErrorUnauthorized =>
      'Your session has expired. Please sign in again.';

  @override
  String get applicationErrorValidation =>
      'Please check the highlighted fields and try again.';

  @override
  String get applicationErrorUnexpected =>
      'Something went wrong. Please try again.';

  @override
  String get applicationDetailTitle => 'Application details';

  @override
  String get applicationDetailBack => 'Back to applications';

  @override
  String get applicationDetailComingSoon =>
      'Full application details, status history, and interview scheduling are coming soon.';
}
