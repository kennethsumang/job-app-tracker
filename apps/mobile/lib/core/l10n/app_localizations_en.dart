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
      'Unable to reach the API server. Please check your internet connection and API server settings, then try again.';

  @override
  String get authErrorInvalidApiServer =>
      'The configured server is not a valid Job App Tracker API. Please check your API server settings and try again.';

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
  String get applicationDetailLoading => 'Loading application';

  @override
  String get applicationDetailLoadError => 'Failed to load application.';

  @override
  String get applicationDetailLoadErrorHint =>
      'Check your connection and try again.';

  @override
  String get applicationDetailRetry => 'Try again';

  @override
  String get applicationDetailDeletedBanner =>
      'This application is deleted. Restore it to keep tracking it.';

  @override
  String get applicationDetailApplied => 'Applied';

  @override
  String get applicationDetailCreated => 'Created';

  @override
  String get applicationDetailLocation => 'Location';

  @override
  String get applicationDetailWebsite => 'Website';

  @override
  String get applicationDetailWebsiteOpenError =>
      'Could not open website link.';

  @override
  String get applicationDetailSalary => 'Salary';

  @override
  String applicationDetailSalaryRange(String currency, String min, String max) {
    return '$currency $min – $max';
  }

  @override
  String applicationDetailSalaryFrom(String currency, String min) {
    return '$currency $min+';
  }

  @override
  String applicationDetailSalaryUpTo(String currency, String max) {
    return '$currency up to $max';
  }

  @override
  String get applicationDetailNotes => 'Notes';

  @override
  String get applicationDetailEdit => 'Edit application';

  @override
  String get applicationDetailDelete => 'Delete application';

  @override
  String get applicationDetailRestore => 'Restore application';

  @override
  String get applicationDetailPermanentDelete => 'Delete forever';

  @override
  String get applicationDetailChangeStatus => 'Change status';

  @override
  String get applicationMessageStatusUpdated => 'Status updated.';

  @override
  String get applicationMessageStatusUpdateFailed =>
      'Failed to update the status.';

  @override
  String get applicationMessageInterviewCreated => 'Interview added.';

  @override
  String get applicationMessageInterviewCreateFailed =>
      'Failed to add the interview.';

  @override
  String get applicationMessageInterviewUpdated => 'Interview updated.';

  @override
  String get applicationMessageInterviewUpdateFailed =>
      'Failed to update the interview.';

  @override
  String get applicationMessageInterviewDeleted => 'Interview removed.';

  @override
  String get applicationMessageInterviewDeleteFailed =>
      'Failed to delete the interview.';

  @override
  String get interviewsTitle => 'Interviews';

  @override
  String get interviewsAdd => 'Add';

  @override
  String get interviewsAddInterview => 'Add interview';

  @override
  String get interviewsCardCaption => 'Interview';

  @override
  String get interviewsLoading => 'Loading interviews';

  @override
  String get interviewsLoadError => 'Could not load interviews.';

  @override
  String get interviewsEmpty => 'No interviews yet';

  @override
  String get interviewsEdit => 'Edit interview';

  @override
  String interviewsEditLabel(String type) {
    return 'Edit $type interview';
  }

  @override
  String get interviewsDelete => 'Delete interview';

  @override
  String interviewsDeleteLabel(String type) {
    return 'Delete $type interview';
  }

  @override
  String interviewsScheduledAt(String date, String timezone) {
    return '$date ($timezone)';
  }

  @override
  String get interviewTypeScreening => 'Screening';

  @override
  String get interviewTypePhone => 'Phone';

  @override
  String get interviewTypeTechnical => 'Technical';

  @override
  String get interviewTypeFinal => 'Final round';

  @override
  String get interviewTypeHr => 'HR';

  @override
  String get interviewTypeOther => 'Other';

  @override
  String get interviewFormCreateTitle => 'Add Interview';

  @override
  String get interviewFormEditTitle => 'Edit Interview';

  @override
  String get interviewFormType => 'Interview type';

  @override
  String get interviewFormScheduledDate => 'Date';

  @override
  String get interviewFormScheduledTime => 'Time';

  @override
  String get interviewFormSelectDate => 'Select date';

  @override
  String get interviewFormSelectTime => 'Select time';

  @override
  String get interviewFormTimezone => 'Timezone';

  @override
  String get interviewFormLocation => 'Location';

  @override
  String get interviewFormLocationPlaceholder =>
      'e.g. Google Meet, Teams, On-site';

  @override
  String get interviewFormNotes => 'Notes';

  @override
  String get interviewFormNotesPlaceholder => 'Preparation notes…';

  @override
  String get interviewFormScheduledAtRequired =>
      'Scheduled date & time is required.';

  @override
  String get interviewFormCancel => 'Cancel';

  @override
  String get interviewFormCreate => 'Add interview';

  @override
  String get interviewFormSave => 'Save changes';

  @override
  String get statusDialogTitle => 'Change status';

  @override
  String get statusDialogNewStatus => 'New status';

  @override
  String get statusDialogChangedOn => 'Changed on';

  @override
  String get statusDialogChangedOnRequired => 'Changed on is required.';

  @override
  String get statusDialogCancel => 'Cancel';

  @override
  String get statusDialogSave => 'Save';

  @override
  String get statusHistoryTitle => 'Status history';

  @override
  String get statusHistoryLoading => 'Loading status history';

  @override
  String get statusHistoryLoadError => 'Could not load status history.';

  @override
  String get statusHistoryEmpty => 'No status changes recorded yet.';

  @override
  String statusHistoryTransitionSemantics(
    String oldStatus,
    String newStatus,
    String date,
  ) {
    return '$oldStatus to $newStatus on $date';
  }

  @override
  String get dashboardGreetingTitle => 'Welcome back!';

  @override
  String get dashboardGreetingSubtitle =>
      'Track and manage your job applications.';

  @override
  String get dashboardSummaryAriaLabel => 'Application summary';

  @override
  String get dashboardSummaryApplications => 'Applications';

  @override
  String get dashboardSummaryInProgress => 'In Progress';

  @override
  String get dashboardSummaryLoading => 'loading';

  @override
  String get dashboardSummaryUnavailable => 'unavailable';

  @override
  String get dashboardQuickActionsTitle => 'Quick Actions';

  @override
  String get dashboardQuickActionAddTitle => 'Add Application';

  @override
  String get dashboardQuickActionAddSubtitle => 'Track a new job application';

  @override
  String get dashboardMessageCreated => 'Application added successfully.';

  @override
  String get dashboardMessageCreateFailed => 'Failed to add application.';

  @override
  String get dashboardUpcomingInterviewSectionLabel => 'Upcoming interview';

  @override
  String get dashboardUpcomingInterviewHeading => 'Next Interview';

  @override
  String dashboardUpcomingInterviewPositionAtCompany(
    String position,
    String company,
  ) {
    return '$position @ $company';
  }

  @override
  String dashboardUpcomingInterviewTypeAndTime(String type, String time) {
    return '$type · $time';
  }

  @override
  String dashboardUpcomingInterviewAriaLabel(String type, String company) {
    return 'Next interview: $type at $company';
  }

  @override
  String get calendarTitle => 'Calendar';

  @override
  String get calendarLoading => 'Loading…';

  @override
  String get calendarUnknown => 'Unknown';

  @override
  String get calendarToday => 'Today';

  @override
  String get calendarPreviousMonth => 'Previous month';

  @override
  String get calendarNextMonth => 'Next month';

  @override
  String get calendarEventApplied => 'Applied';

  @override
  String get calendarEventInterview => 'Interview';

  @override
  String calendarEventTitle(String kind, String company) {
    return '$kind · $company';
  }

  @override
  String calendarMoreEvents(int count) {
    return '+$count more';
  }

  @override
  String get calendarDialogEmpty => 'No events on this day.';

  @override
  String calendarDialogInterviewPrimary(String type) {
    return '$type Interview';
  }

  @override
  String calendarDialogCompanyPosition(String company, String position) {
    return '$company — $position';
  }

  @override
  String get calendarDialogClose => 'Close';

  @override
  String get calendarLoadError => 'Couldn\'t load calendar events.';

  @override
  String get calendarDayNoEvents => 'no events';

  @override
  String calendarDayEventCount(int count) {
    String _temp0 = intl.Intl.pluralLogic(
      count,
      locale: localeName,
      other: '$count events',
      one: '1 event',
    );
    return '$_temp0';
  }

  @override
  String calendarDaySemantics(String date, String eventSummary) {
    return '$date, $eventSummary';
  }

  @override
  String calendarDayTodaySemantics(String date, String eventSummary) {
    return '$date, Today, $eventSummary';
  }

  @override
  String get apiServerOpenTooltip => 'API server settings';

  @override
  String apiServerActiveChip(String url) {
    return 'Server: $url';
  }

  @override
  String apiServerActiveSemantics(String url) {
    return 'Active custom API server: $url. Double tap to change.';
  }

  @override
  String get apiServerDialogTitle => 'API Server';

  @override
  String get apiServerDialogDescription =>
      'Choose the API server this app connects to. Your setting is saved until you change or reset it.';

  @override
  String get apiServerCurrentDefault => 'Currently using: Default server';

  @override
  String apiServerCurrentCustom(String url) {
    return 'Currently using: $url';
  }

  @override
  String get apiServerUrlLabel => 'API server URL';

  @override
  String get apiServerUrlPlaceholder => 'https://api.example.com';

  @override
  String get apiServerUrlHelper =>
      'Use HTTPS for remote servers. HTTP is allowed for local addresses (localhost, 127.0.0.1, 10.0.2.2).';

  @override
  String get apiServerClearUrlTooltip => 'Clear URL';

  @override
  String get apiServerTestConnection => 'Test connection';

  @override
  String get apiServerTestingConnection => 'Testing…';

  @override
  String get apiServerResetToDefault => 'Reset to default';

  @override
  String get apiServerCancel => 'Cancel';

  @override
  String get apiServerSave => 'Save';

  @override
  String get apiServerErrorEmpty =>
      'Enter an API server URL, or choose Reset to default.';

  @override
  String get apiServerErrorTooLong =>
      'API server URL must be 512 characters or fewer.';

  @override
  String get apiServerErrorInvalidUrl =>
      'Enter a valid URL (for example, https://api.example.com).';

  @override
  String get apiServerErrorInvalidProtocol =>
      'Only https:// or local http:// URLs are supported.';

  @override
  String get apiServerErrorInsecureHttp =>
      'Remote API servers must use HTTPS. HTTP is only allowed for local addresses (localhost, 127.0.0.1, 10.0.2.2).';

  @override
  String get apiServerErrorCredentialsNotAllowed =>
      'Do not include a username or password in the server URL.';

  @override
  String get apiServerErrorQueryOrFragmentNotAllowed =>
      'Remove query parameters and fragments from the server URL.';

  @override
  String get apiServerErrorPathNotAllowed =>
      'Enter the server origin only (for example, https://api.example.com), without endpoint paths.';

  @override
  String apiServerConnectionSuccess(String url) {
    return 'Connected to $url.';
  }

  @override
  String get apiServerConnectionUnreachable =>
      'Could not reach this server. Check the URL and network connection.';

  @override
  String get apiServerConnectionTimeout =>
      'Connection timed out. Check that the server is running and reachable.';

  @override
  String get apiServerConnectionInvalidResponse =>
      'Server responded, but it does not appear to be a valid Job App Tracker API.';

  @override
  String get settingsApiServerUrl => 'API Server URL';

  @override
  String get settingsCurrency => 'Currency';

  @override
  String get settingsSelectCurrency => 'Select Currency';

  @override
  String get settingsCurrencyUpdated => 'Currency updated.';

  @override
  String get settingsCurrencyUpdateFailed => 'Failed to update currency.';

  @override
  String get settingsCurrencyLoadFailed =>
      'Failed to load currency. Tap to retry.';

  @override
  String get settingsPickerSearchPlaceholder => 'Search…';

  @override
  String get settingsPickerSearchAriaLabel => 'Search options';

  @override
  String get settingsPickerNoResults => 'No results';

  @override
  String get settingsPickerCancel => 'Cancel';

  @override
  String get settingsDangerZoneHeading => 'Danger Zone';

  @override
  String get settingsDangerZoneDeleteAllData => 'Delete All Data';

  @override
  String get settingsDangerZoneDeleteAllDataDescription =>
      'Permanently deletes your account, applications, and all associated data.';

  @override
  String get settingsDangerZoneDeleteConfirmTitle => 'Delete All Data?';

  @override
  String get settingsDangerZoneDeleteConfirmBody =>
      'We will send a confirmation link to your email address. Clicking that link will permanently delete your account and all associated data, including applications, interviews, and settings.';

  @override
  String get settingsDangerZoneDeleteConfirmWarning =>
      'This action cannot be undone.';

  @override
  String get settingsDangerZoneTooManyAttempts =>
      'Too many attempts. Please wait before trying again.';

  @override
  String get settingsDangerZoneCancel => 'Cancel';

  @override
  String get settingsDangerZoneSendingConfirmation => 'Sending…';

  @override
  String get settingsDangerZoneSendConfirmationEmail =>
      'Send Confirmation Email';

  @override
  String get settingsDangerZoneVerificationEmailSent =>
      'Check your email to confirm account deletion.';

  @override
  String get settingsDangerZoneDeleteFailed =>
      'Failed to send account deletion confirmation email.';

  @override
  String get settingsDangerZoneReauthRequired =>
      'For your security, please confirm it\'s you by signing in with Google again. You will return here to finish the request.';

  @override
  String get settingsDangerZoneReauthenticate => 'Verify with Google';

  @override
  String get settingsDangerZoneReauthFailed =>
      'Could not start Google verification. Please try again.';

  @override
  String get salaryPeriodHourly => 'Hourly';

  @override
  String get salaryPeriodDaily => 'Daily';

  @override
  String get salaryPeriodMonthly => 'Monthly';

  @override
  String get salaryPeriodAnnual => 'Annual';

  @override
  String get salaryPeriodShortHourly => '/ hr';

  @override
  String get salaryPeriodShortDaily => '/ day';

  @override
  String get salaryPeriodShortMonthly => '/ mo';

  @override
  String get salaryPeriodShortAnnual => '/ yr';

  @override
  String get applicationFormSalaryPeriod => 'Salary period';

  @override
  String get applicationFormErrorSalaryDecimals =>
      'Use up to 2 decimal places.';

  @override
  String applicationDetailSalaryNormalized(String range) {
    return '≈ $range';
  }

  @override
  String get settingsSalaryPeriod => 'Default salary period';

  @override
  String get settingsSelectSalaryPeriod => 'Select Default Salary Period';

  @override
  String get settingsSalaryPeriodUpdated => 'Default salary period updated.';

  @override
  String get settingsSalaryPeriodUpdateFailed =>
      'Failed to update default salary period.';

  @override
  String get settingsSalaryPeriodLoadFailed =>
      'Failed to load default salary period. Tap to retry.';
}
