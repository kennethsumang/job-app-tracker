import 'dart:async';

import 'package:flutter/foundation.dart';
import 'package:flutter/widgets.dart';
import 'package:material_ui/material_ui.dart' show GlobalMaterialLocalizations;
import 'package:intl/intl.dart' as intl;

import 'app_localizations_en.dart';
import 'app_localizations_es.dart';
import 'app_localizations_fil.dart';
import 'app_localizations_ja.dart';
import 'app_localizations_ko.dart';

// ignore_for_file: type=lint

/// Callers can lookup localized strings with an instance of AppLocalizations
/// returned by `AppLocalizations.of(context)`.
///
/// Applications need to include `AppLocalizations.delegate()` in their app's
/// `localizationDelegates` list, and the locales they support in the app's
/// `supportedLocales` list. For example:
///
/// ```dart
/// import 'l10n/app_localizations.dart';
///
/// return MaterialApp(
///   localizationsDelegates: AppLocalizations.localizationsDelegates,
///   supportedLocales: AppLocalizations.supportedLocales,
///   home: MyApplicationHome(),
/// );
/// ```
///
/// ## Update pubspec.yaml
///
/// Please make sure to update your pubspec.yaml to include the following
/// packages:
///
/// ```yaml
/// dependencies:
///   # Internationalization support.
///   flutter_localizations:
///     sdk: flutter
///   intl: any # Use the pinned version from flutter_localizations
///
///   # Rest of dependencies
/// ```
///
/// ## iOS Applications
///
/// iOS applications define key application metadata, including supported
/// locales, in an Info.plist file that is built into the application bundle.
/// To configure the locales supported by your app, you’ll need to edit this
/// file.
///
/// First, open your project’s ios/Runner.xcworkspace Xcode workspace file.
/// Then, in the Project Navigator, open the Info.plist file under the Runner
/// project’s Runner folder.
///
/// Next, select the Information Property List item, select Add Item from the
/// Editor menu, then select Localizations from the pop-up menu.
///
/// Select and expand the newly-created Localizations item then, for each
/// locale your application supports, add a new item and select the locale
/// you wish to add from the pop-up menu in the Value field. This list should
/// be consistent with the languages listed in the AppLocalizations.supportedLocales
/// property.
abstract class AppLocalizations {
  AppLocalizations(String locale)
    : localeName = intl.Intl.canonicalizedLocale(locale.toString());

  final String localeName;

  static AppLocalizations of(BuildContext context) {
    return Localizations.of<AppLocalizations>(context, AppLocalizations)!;
  }

  static const LocalizationsDelegate<AppLocalizations> delegate =
      _AppLocalizationsDelegate();

  /// A list of this localizations delegate along with the default localizations
  /// delegates.
  ///
  /// Returns a list of localizations delegates containing this delegate along with
  /// GlobalMaterialLocalizations.delegates.
  ///
  /// Additional delegates can be added by appending to this list in
  /// MaterialApp. This list does not have to be used at all if a custom list
  /// of delegates is preferred or required.
  static const List<LocalizationsDelegate<dynamic>> localizationsDelegates =
      <LocalizationsDelegate<dynamic>>[
        delegate,
        ...GlobalMaterialLocalizations.delegates,
      ];

  /// A list of this localizations delegate's supported locales.
  static const List<Locale> supportedLocales = <Locale>[
    Locale('en'),
    Locale('es'),
    Locale('fil'),
    Locale('ja'),
    Locale('ko'),
  ];

  /// No description provided for @appName.
  ///
  /// In en, this message translates to:
  /// **'Job App Tracker'**
  String get appName;

  /// No description provided for @appShortName.
  ///
  /// In en, this message translates to:
  /// **'Job Tracker'**
  String get appShortName;

  /// No description provided for @appDescription.
  ///
  /// In en, this message translates to:
  /// **'Track every application, interview, and follow-up in one place.'**
  String get appDescription;

  /// No description provided for @navDashboard.
  ///
  /// In en, this message translates to:
  /// **'Dashboard'**
  String get navDashboard;

  /// No description provided for @navApplications.
  ///
  /// In en, this message translates to:
  /// **'Applications'**
  String get navApplications;

  /// No description provided for @navCalendar.
  ///
  /// In en, this message translates to:
  /// **'Calendar'**
  String get navCalendar;

  /// No description provided for @navSettings.
  ///
  /// In en, this message translates to:
  /// **'Settings'**
  String get navSettings;

  /// No description provided for @languageLabel.
  ///
  /// In en, this message translates to:
  /// **'Language'**
  String get languageLabel;

  /// No description provided for @languageEnglish.
  ///
  /// In en, this message translates to:
  /// **'English'**
  String get languageEnglish;

  /// No description provided for @languageSpanish.
  ///
  /// In en, this message translates to:
  /// **'Español'**
  String get languageSpanish;

  /// No description provided for @languageFilipino.
  ///
  /// In en, this message translates to:
  /// **'Filipino'**
  String get languageFilipino;

  /// No description provided for @languageJapanese.
  ///
  /// In en, this message translates to:
  /// **'日本語'**
  String get languageJapanese;

  /// No description provided for @languageKorean.
  ///
  /// In en, this message translates to:
  /// **'한국어'**
  String get languageKorean;

  /// No description provided for @sessionSignOut.
  ///
  /// In en, this message translates to:
  /// **'Sign Out'**
  String get sessionSignOut;

  /// No description provided for @sessionSigningOut.
  ///
  /// In en, this message translates to:
  /// **'Signing out…'**
  String get sessionSigningOut;

  /// No description provided for @statusLoading.
  ///
  /// In en, this message translates to:
  /// **'Loading…'**
  String get statusLoading;

  /// No description provided for @loginSubtitle.
  ///
  /// In en, this message translates to:
  /// **'Sign in to manage your job applications'**
  String get loginSubtitle;

  /// No description provided for @loginContinueWithGoogle.
  ///
  /// In en, this message translates to:
  /// **'Continue with Google'**
  String get loginContinueWithGoogle;

  /// No description provided for @loginSubmitting.
  ///
  /// In en, this message translates to:
  /// **'Redirecting to Google…'**
  String get loginSubmitting;

  /// No description provided for @loginGoogleHint.
  ///
  /// In en, this message translates to:
  /// **'Sign in or create an account automatically with Google.'**
  String get loginGoogleHint;

  /// No description provided for @loginAccountDeleted.
  ///
  /// In en, this message translates to:
  /// **'Your account and all associated data have been permanently deleted.'**
  String get loginAccountDeleted;

  /// No description provided for @loginErrorUnexpected.
  ///
  /// In en, this message translates to:
  /// **'An unexpected error occurred. Please try again.'**
  String get loginErrorUnexpected;

  /// No description provided for @authErrorCancelled.
  ///
  /// In en, this message translates to:
  /// **'Google sign-in was cancelled. Please try again.'**
  String get authErrorCancelled;

  /// No description provided for @authErrorSessionExpired.
  ///
  /// In en, this message translates to:
  /// **'Your sign-in session expired. Please try again.'**
  String get authErrorSessionExpired;

  /// No description provided for @authErrorAccountLink.
  ///
  /// In en, this message translates to:
  /// **'Unable to link your Google account. Please try again.'**
  String get authErrorAccountLink;

  /// No description provided for @authErrorUserInfo.
  ///
  /// In en, this message translates to:
  /// **'Could not retrieve your Google profile. Please try again.'**
  String get authErrorUserInfo;

  /// No description provided for @authErrorSessionInvalid.
  ///
  /// In en, this message translates to:
  /// **'Your session has expired. Please sign in again.'**
  String get authErrorSessionInvalid;

  /// No description provided for @authErrorValidation.
  ///
  /// In en, this message translates to:
  /// **'Please check your input and try again.'**
  String get authErrorValidation;

  /// No description provided for @authErrorRateLimit.
  ///
  /// In en, this message translates to:
  /// **'Too many attempts. Please try again later.'**
  String get authErrorRateLimit;

  /// No description provided for @authErrorNetwork.
  ///
  /// In en, this message translates to:
  /// **'Unable to reach the API server. Please check your internet connection and API server settings, then try again.'**
  String get authErrorNetwork;

  /// No description provided for @authErrorInvalidApiServer.
  ///
  /// In en, this message translates to:
  /// **'The configured server is not a valid Job App Tracker API. Please check your API server settings and try again.'**
  String get authErrorInvalidApiServer;

  /// No description provided for @offlineBannerMessage.
  ///
  /// In en, this message translates to:
  /// **'You\'re offline. Check your internet connection.'**
  String get offlineBannerMessage;

  /// No description provided for @onlineBannerRestored.
  ///
  /// In en, this message translates to:
  /// **'Back online'**
  String get onlineBannerRestored;

  /// No description provided for @retryAction.
  ///
  /// In en, this message translates to:
  /// **'Retry'**
  String get retryAction;

  /// No description provided for @comingSoonPlaceholder.
  ///
  /// In en, this message translates to:
  /// **'Coming soon'**
  String get comingSoonPlaceholder;

  /// No description provided for @signedInAs.
  ///
  /// In en, this message translates to:
  /// **'Signed in as {email}'**
  String signedInAs(String email);

  /// No description provided for @applicationsTitle.
  ///
  /// In en, this message translates to:
  /// **'Applications'**
  String get applicationsTitle;

  /// No description provided for @applicationsSearchPlaceholder.
  ///
  /// In en, this message translates to:
  /// **'Search company or position…'**
  String get applicationsSearchPlaceholder;

  /// No description provided for @applicationsSearchAriaLabel.
  ///
  /// In en, this message translates to:
  /// **'Search applications'**
  String get applicationsSearchAriaLabel;

  /// No description provided for @applicationsSearchClear.
  ///
  /// In en, this message translates to:
  /// **'Clear search'**
  String get applicationsSearchClear;

  /// No description provided for @applicationsFiltersTitle.
  ///
  /// In en, this message translates to:
  /// **'Filters'**
  String get applicationsFiltersTitle;

  /// No description provided for @applicationsFiltersOpen.
  ///
  /// In en, this message translates to:
  /// **'Open filters'**
  String get applicationsFiltersOpen;

  /// No description provided for @applicationsFiltersOpenWithCount.
  ///
  /// In en, this message translates to:
  /// **'Open filters ({count} active)'**
  String applicationsFiltersOpenWithCount(int count);

  /// No description provided for @applicationsFiltersStatus.
  ///
  /// In en, this message translates to:
  /// **'Status'**
  String get applicationsFiltersStatus;

  /// No description provided for @applicationsFiltersIncludeDeleted.
  ///
  /// In en, this message translates to:
  /// **'Include deleted applications'**
  String get applicationsFiltersIncludeDeleted;

  /// No description provided for @applicationsFiltersApply.
  ///
  /// In en, this message translates to:
  /// **'Apply filters'**
  String get applicationsFiltersApply;

  /// No description provided for @applicationsFiltersClearAll.
  ///
  /// In en, this message translates to:
  /// **'Clear all filters'**
  String get applicationsFiltersClearAll;

  /// No description provided for @statusDraft.
  ///
  /// In en, this message translates to:
  /// **'Draft'**
  String get statusDraft;

  /// No description provided for @statusApplied.
  ///
  /// In en, this message translates to:
  /// **'Applied'**
  String get statusApplied;

  /// No description provided for @statusScreening.
  ///
  /// In en, this message translates to:
  /// **'Screening'**
  String get statusScreening;

  /// No description provided for @statusInterview.
  ///
  /// In en, this message translates to:
  /// **'Interview'**
  String get statusInterview;

  /// No description provided for @statusTechnicalInterview.
  ///
  /// In en, this message translates to:
  /// **'Technical interview'**
  String get statusTechnicalInterview;

  /// No description provided for @statusFinalInterview.
  ///
  /// In en, this message translates to:
  /// **'Final interview'**
  String get statusFinalInterview;

  /// No description provided for @statusOffer.
  ///
  /// In en, this message translates to:
  /// **'Offer'**
  String get statusOffer;

  /// No description provided for @statusAccepted.
  ///
  /// In en, this message translates to:
  /// **'Accepted'**
  String get statusAccepted;

  /// No description provided for @statusRejected.
  ///
  /// In en, this message translates to:
  /// **'Rejected'**
  String get statusRejected;

  /// No description provided for @statusWithdrawn.
  ///
  /// In en, this message translates to:
  /// **'Withdrawn'**
  String get statusWithdrawn;

  /// No description provided for @employmentFullTime.
  ///
  /// In en, this message translates to:
  /// **'Full time'**
  String get employmentFullTime;

  /// No description provided for @employmentPartTime.
  ///
  /// In en, this message translates to:
  /// **'Part time'**
  String get employmentPartTime;

  /// No description provided for @employmentContract.
  ///
  /// In en, this message translates to:
  /// **'Contract'**
  String get employmentContract;

  /// No description provided for @employmentInternship.
  ///
  /// In en, this message translates to:
  /// **'Internship'**
  String get employmentInternship;

  /// No description provided for @employmentTemporary.
  ///
  /// In en, this message translates to:
  /// **'Temporary'**
  String get employmentTemporary;

  /// No description provided for @employmentFreelance.
  ///
  /// In en, this message translates to:
  /// **'Freelance'**
  String get employmentFreelance;

  /// No description provided for @workplaceRemote.
  ///
  /// In en, this message translates to:
  /// **'Remote'**
  String get workplaceRemote;

  /// No description provided for @workplaceHybrid.
  ///
  /// In en, this message translates to:
  /// **'Hybrid'**
  String get workplaceHybrid;

  /// No description provided for @workplaceOnsite.
  ///
  /// In en, this message translates to:
  /// **'On-site'**
  String get workplaceOnsite;

  /// No description provided for @applicationCardView.
  ///
  /// In en, this message translates to:
  /// **'View details for {company}'**
  String applicationCardView(String company);

  /// No description provided for @applicationCardAppliedOn.
  ///
  /// In en, this message translates to:
  /// **'Applied {date}'**
  String applicationCardAppliedOn(String date);

  /// No description provided for @applicationCardCreatedOn.
  ///
  /// In en, this message translates to:
  /// **'Created {date}'**
  String applicationCardCreatedOn(String date);

  /// No description provided for @applicationCardDeletedOn.
  ///
  /// In en, this message translates to:
  /// **'Deleted {date}'**
  String applicationCardDeletedOn(String date);

  /// No description provided for @applicationCardEdit.
  ///
  /// In en, this message translates to:
  /// **'Edit application for {company}'**
  String applicationCardEdit(String company);

  /// No description provided for @applicationCardDelete.
  ///
  /// In en, this message translates to:
  /// **'Delete application for {company}'**
  String applicationCardDelete(String company);

  /// No description provided for @applicationCardRestore.
  ///
  /// In en, this message translates to:
  /// **'Restore application for {company}'**
  String applicationCardRestore(String company);

  /// No description provided for @applicationCardPermanentDelete.
  ///
  /// In en, this message translates to:
  /// **'Permanently delete application for {company}'**
  String applicationCardPermanentDelete(String company);

  /// No description provided for @applicationsLoading.
  ///
  /// In en, this message translates to:
  /// **'Loading applications'**
  String get applicationsLoading;

  /// No description provided for @applicationsLoadError.
  ///
  /// In en, this message translates to:
  /// **'Failed to load applications.'**
  String get applicationsLoadError;

  /// No description provided for @applicationsLoadMoreError.
  ///
  /// In en, this message translates to:
  /// **'Couldn\'t load more applications.'**
  String get applicationsLoadMoreError;

  /// No description provided for @applicationsRefreshError.
  ///
  /// In en, this message translates to:
  /// **'Couldn\'t refresh applications. Please try again.'**
  String get applicationsRefreshError;

  /// No description provided for @applicationsLoadMore.
  ///
  /// In en, this message translates to:
  /// **'Load more'**
  String get applicationsLoadMore;

  /// No description provided for @applicationsLoadingMore.
  ///
  /// In en, this message translates to:
  /// **'Loading more applications…'**
  String get applicationsLoadingMore;

  /// No description provided for @applicationsShowingCount.
  ///
  /// In en, this message translates to:
  /// **'Showing {shown} of {total}'**
  String applicationsShowingCount(int shown, int total);

  /// No description provided for @applicationsRetry.
  ///
  /// In en, this message translates to:
  /// **'Try again'**
  String get applicationsRetry;

  /// No description provided for @applicationsEmpty.
  ///
  /// In en, this message translates to:
  /// **'No applications yet.'**
  String get applicationsEmpty;

  /// No description provided for @applicationsEmptyDeleted.
  ///
  /// In en, this message translates to:
  /// **'No deleted applications found.'**
  String get applicationsEmptyDeleted;

  /// No description provided for @applicationsEmptyFiltered.
  ///
  /// In en, this message translates to:
  /// **'No matching applications found.'**
  String get applicationsEmptyFiltered;

  /// No description provided for @applicationsEmptyFilteredHint.
  ///
  /// In en, this message translates to:
  /// **'Try adjusting or clearing your filters.'**
  String get applicationsEmptyFilteredHint;

  /// No description provided for @applicationsEmptyHint.
  ///
  /// In en, this message translates to:
  /// **'Tap the + button to add your first application.'**
  String get applicationsEmptyHint;

  /// No description provided for @applicationsFabLabel.
  ///
  /// In en, this message translates to:
  /// **'Add application'**
  String get applicationsFabLabel;

  /// No description provided for @applicationFormCreateTitle.
  ///
  /// In en, this message translates to:
  /// **'New Application'**
  String get applicationFormCreateTitle;

  /// No description provided for @applicationFormEditTitle.
  ///
  /// In en, this message translates to:
  /// **'Edit Application'**
  String get applicationFormEditTitle;

  /// No description provided for @applicationFormStepBasics.
  ///
  /// In en, this message translates to:
  /// **'Basics'**
  String get applicationFormStepBasics;

  /// No description provided for @applicationFormStepDetails.
  ///
  /// In en, this message translates to:
  /// **'Details'**
  String get applicationFormStepDetails;

  /// No description provided for @applicationFormStepHintBasics.
  ///
  /// In en, this message translates to:
  /// **'Step 1 — Basics'**
  String get applicationFormStepHintBasics;

  /// No description provided for @applicationFormStepHintDetails.
  ///
  /// In en, this message translates to:
  /// **'Step 2 — Details'**
  String get applicationFormStepHintDetails;

  /// No description provided for @applicationFormCompanyName.
  ///
  /// In en, this message translates to:
  /// **'Company name'**
  String get applicationFormCompanyName;

  /// No description provided for @applicationFormCompanyNamePlaceholder.
  ///
  /// In en, this message translates to:
  /// **'e.g. Google'**
  String get applicationFormCompanyNamePlaceholder;

  /// No description provided for @applicationFormPositionTitle.
  ///
  /// In en, this message translates to:
  /// **'Position title'**
  String get applicationFormPositionTitle;

  /// No description provided for @applicationFormPositionTitlePlaceholder.
  ///
  /// In en, this message translates to:
  /// **'e.g. Software Engineer'**
  String get applicationFormPositionTitlePlaceholder;

  /// No description provided for @applicationFormEmploymentType.
  ///
  /// In en, this message translates to:
  /// **'Employment type'**
  String get applicationFormEmploymentType;

  /// No description provided for @applicationFormWorkplaceType.
  ///
  /// In en, this message translates to:
  /// **'Workplace'**
  String get applicationFormWorkplaceType;

  /// No description provided for @applicationFormNone.
  ///
  /// In en, this message translates to:
  /// **'None'**
  String get applicationFormNone;

  /// No description provided for @applicationFormLocation.
  ///
  /// In en, this message translates to:
  /// **'Location'**
  String get applicationFormLocation;

  /// No description provided for @applicationFormLocationPlaceholder.
  ///
  /// In en, this message translates to:
  /// **'City, Country'**
  String get applicationFormLocationPlaceholder;

  /// No description provided for @applicationFormWebsite.
  ///
  /// In en, this message translates to:
  /// **'Company website'**
  String get applicationFormWebsite;

  /// No description provided for @applicationFormWebsitePlaceholder.
  ///
  /// In en, this message translates to:
  /// **'https://example.com'**
  String get applicationFormWebsitePlaceholder;

  /// No description provided for @applicationFormSalaryMin.
  ///
  /// In en, this message translates to:
  /// **'Salary min'**
  String get applicationFormSalaryMin;

  /// No description provided for @applicationFormSalaryMax.
  ///
  /// In en, this message translates to:
  /// **'Salary max'**
  String get applicationFormSalaryMax;

  /// No description provided for @applicationFormCurrency.
  ///
  /// In en, this message translates to:
  /// **'Currency'**
  String get applicationFormCurrency;

  /// No description provided for @applicationFormNotes.
  ///
  /// In en, this message translates to:
  /// **'Notes'**
  String get applicationFormNotes;

  /// No description provided for @applicationFormBack.
  ///
  /// In en, this message translates to:
  /// **'Back'**
  String get applicationFormBack;

  /// No description provided for @applicationFormCancel.
  ///
  /// In en, this message translates to:
  /// **'Cancel'**
  String get applicationFormCancel;

  /// No description provided for @applicationFormNext.
  ///
  /// In en, this message translates to:
  /// **'Next'**
  String get applicationFormNext;

  /// No description provided for @applicationFormSave.
  ///
  /// In en, this message translates to:
  /// **'Save'**
  String get applicationFormSave;

  /// No description provided for @applicationFormCreate.
  ///
  /// In en, this message translates to:
  /// **'Create'**
  String get applicationFormCreate;

  /// No description provided for @applicationFormErrorCompanyName.
  ///
  /// In en, this message translates to:
  /// **'Company name is required.'**
  String get applicationFormErrorCompanyName;

  /// No description provided for @applicationFormErrorPositionTitle.
  ///
  /// In en, this message translates to:
  /// **'Position title is required.'**
  String get applicationFormErrorPositionTitle;

  /// No description provided for @applicationFormErrorWebsite.
  ///
  /// In en, this message translates to:
  /// **'Enter a valid URL starting with http:// or https://.'**
  String get applicationFormErrorWebsite;

  /// No description provided for @applicationFormErrorSalaryNumber.
  ///
  /// In en, this message translates to:
  /// **'Must be a whole number.'**
  String get applicationFormErrorSalaryNumber;

  /// No description provided for @applicationFormErrorSalaryNegative.
  ///
  /// In en, this message translates to:
  /// **'Salary must be non-negative.'**
  String get applicationFormErrorSalaryNegative;

  /// No description provided for @applicationFormErrorSalaryMaxValue.
  ///
  /// In en, this message translates to:
  /// **'Salary value is too large.'**
  String get applicationFormErrorSalaryMaxValue;

  /// No description provided for @applicationFormErrorSalaryRange.
  ///
  /// In en, this message translates to:
  /// **'Max salary must be greater than or equal to min salary.'**
  String get applicationFormErrorSalaryRange;

  /// No description provided for @applicationDeleteTitle.
  ///
  /// In en, this message translates to:
  /// **'Delete application?'**
  String get applicationDeleteTitle;

  /// No description provided for @applicationPermanentDeleteTitle.
  ///
  /// In en, this message translates to:
  /// **'Permanently delete application?'**
  String get applicationPermanentDeleteTitle;

  /// No description provided for @applicationDeleteBody.
  ///
  /// In en, this message translates to:
  /// **'Are you sure you want to delete the application for \"{company}\"? You can restore it later.'**
  String applicationDeleteBody(String company);

  /// No description provided for @applicationPermanentDeleteBody.
  ///
  /// In en, this message translates to:
  /// **'This will permanently remove the application for \"{company}\". This action cannot be undone.'**
  String applicationPermanentDeleteBody(String company);

  /// No description provided for @applicationDeleteCancel.
  ///
  /// In en, this message translates to:
  /// **'Cancel'**
  String get applicationDeleteCancel;

  /// No description provided for @applicationDeleteConfirm.
  ///
  /// In en, this message translates to:
  /// **'Delete'**
  String get applicationDeleteConfirm;

  /// No description provided for @applicationPermanentDeleteConfirm.
  ///
  /// In en, this message translates to:
  /// **'Delete forever'**
  String get applicationPermanentDeleteConfirm;

  /// No description provided for @applicationMessageCreated.
  ///
  /// In en, this message translates to:
  /// **'Application created.'**
  String get applicationMessageCreated;

  /// No description provided for @applicationMessageCreateFailed.
  ///
  /// In en, this message translates to:
  /// **'Failed to create application.'**
  String get applicationMessageCreateFailed;

  /// No description provided for @applicationMessageUpdated.
  ///
  /// In en, this message translates to:
  /// **'Application updated.'**
  String get applicationMessageUpdated;

  /// No description provided for @applicationMessageUpdateFailed.
  ///
  /// In en, this message translates to:
  /// **'Failed to update application.'**
  String get applicationMessageUpdateFailed;

  /// No description provided for @applicationMessageDeleted.
  ///
  /// In en, this message translates to:
  /// **'Application deleted.'**
  String get applicationMessageDeleted;

  /// No description provided for @applicationMessageDeleteFailed.
  ///
  /// In en, this message translates to:
  /// **'Failed to delete application.'**
  String get applicationMessageDeleteFailed;

  /// No description provided for @applicationMessageRestored.
  ///
  /// In en, this message translates to:
  /// **'Application restored.'**
  String get applicationMessageRestored;

  /// No description provided for @applicationMessageRestoreFailed.
  ///
  /// In en, this message translates to:
  /// **'Failed to restore application.'**
  String get applicationMessageRestoreFailed;

  /// No description provided for @applicationMessagePermanentDeleted.
  ///
  /// In en, this message translates to:
  /// **'Application permanently deleted.'**
  String get applicationMessagePermanentDeleted;

  /// No description provided for @applicationMessagePermanentDeleteFailed.
  ///
  /// In en, this message translates to:
  /// **'Failed to permanently delete application.'**
  String get applicationMessagePermanentDeleteFailed;

  /// No description provided for @applicationErrorNetwork.
  ///
  /// In en, this message translates to:
  /// **'You\'re offline or the server is unreachable. Please check your connection and try again.'**
  String get applicationErrorNetwork;

  /// No description provided for @applicationErrorRateLimit.
  ///
  /// In en, this message translates to:
  /// **'Too many requests. Please wait a moment and try again.'**
  String get applicationErrorRateLimit;

  /// No description provided for @applicationErrorUnauthorized.
  ///
  /// In en, this message translates to:
  /// **'Your session has expired. Please sign in again.'**
  String get applicationErrorUnauthorized;

  /// No description provided for @applicationErrorValidation.
  ///
  /// In en, this message translates to:
  /// **'Please check the highlighted fields and try again.'**
  String get applicationErrorValidation;

  /// No description provided for @applicationErrorUnexpected.
  ///
  /// In en, this message translates to:
  /// **'Something went wrong. Please try again.'**
  String get applicationErrorUnexpected;

  /// No description provided for @applicationDetailTitle.
  ///
  /// In en, this message translates to:
  /// **'Application details'**
  String get applicationDetailTitle;

  /// No description provided for @applicationDetailBack.
  ///
  /// In en, this message translates to:
  /// **'Back to applications'**
  String get applicationDetailBack;

  /// No description provided for @applicationDetailLoading.
  ///
  /// In en, this message translates to:
  /// **'Loading application'**
  String get applicationDetailLoading;

  /// No description provided for @applicationDetailLoadError.
  ///
  /// In en, this message translates to:
  /// **'Failed to load application.'**
  String get applicationDetailLoadError;

  /// No description provided for @applicationDetailLoadErrorHint.
  ///
  /// In en, this message translates to:
  /// **'Check your connection and try again.'**
  String get applicationDetailLoadErrorHint;

  /// No description provided for @applicationDetailRetry.
  ///
  /// In en, this message translates to:
  /// **'Try again'**
  String get applicationDetailRetry;

  /// No description provided for @applicationDetailDeletedBanner.
  ///
  /// In en, this message translates to:
  /// **'This application is deleted. Restore it to keep tracking it.'**
  String get applicationDetailDeletedBanner;

  /// No description provided for @applicationDetailApplied.
  ///
  /// In en, this message translates to:
  /// **'Applied'**
  String get applicationDetailApplied;

  /// No description provided for @applicationDetailCreated.
  ///
  /// In en, this message translates to:
  /// **'Created'**
  String get applicationDetailCreated;

  /// No description provided for @applicationDetailLocation.
  ///
  /// In en, this message translates to:
  /// **'Location'**
  String get applicationDetailLocation;

  /// No description provided for @applicationDetailWebsite.
  ///
  /// In en, this message translates to:
  /// **'Website'**
  String get applicationDetailWebsite;

  /// No description provided for @applicationDetailWebsiteOpenError.
  ///
  /// In en, this message translates to:
  /// **'Could not open website link.'**
  String get applicationDetailWebsiteOpenError;

  /// No description provided for @applicationDetailSalary.
  ///
  /// In en, this message translates to:
  /// **'Salary'**
  String get applicationDetailSalary;

  /// No description provided for @applicationDetailSalaryRange.
  ///
  /// In en, this message translates to:
  /// **'{currency} {min} – {max}'**
  String applicationDetailSalaryRange(String currency, String min, String max);

  /// No description provided for @applicationDetailSalaryFrom.
  ///
  /// In en, this message translates to:
  /// **'{currency} {min}+'**
  String applicationDetailSalaryFrom(String currency, String min);

  /// No description provided for @applicationDetailSalaryUpTo.
  ///
  /// In en, this message translates to:
  /// **'{currency} up to {max}'**
  String applicationDetailSalaryUpTo(String currency, String max);

  /// No description provided for @applicationDetailNotes.
  ///
  /// In en, this message translates to:
  /// **'Notes'**
  String get applicationDetailNotes;

  /// No description provided for @applicationDetailEdit.
  ///
  /// In en, this message translates to:
  /// **'Edit application'**
  String get applicationDetailEdit;

  /// No description provided for @applicationDetailDelete.
  ///
  /// In en, this message translates to:
  /// **'Delete application'**
  String get applicationDetailDelete;

  /// No description provided for @applicationDetailRestore.
  ///
  /// In en, this message translates to:
  /// **'Restore application'**
  String get applicationDetailRestore;

  /// No description provided for @applicationDetailPermanentDelete.
  ///
  /// In en, this message translates to:
  /// **'Delete forever'**
  String get applicationDetailPermanentDelete;

  /// No description provided for @applicationDetailChangeStatus.
  ///
  /// In en, this message translates to:
  /// **'Change status'**
  String get applicationDetailChangeStatus;

  /// No description provided for @applicationMessageStatusUpdated.
  ///
  /// In en, this message translates to:
  /// **'Status updated.'**
  String get applicationMessageStatusUpdated;

  /// No description provided for @applicationMessageStatusUpdateFailed.
  ///
  /// In en, this message translates to:
  /// **'Failed to update the status.'**
  String get applicationMessageStatusUpdateFailed;

  /// No description provided for @applicationMessageInterviewCreated.
  ///
  /// In en, this message translates to:
  /// **'Interview added.'**
  String get applicationMessageInterviewCreated;

  /// No description provided for @applicationMessageInterviewCreateFailed.
  ///
  /// In en, this message translates to:
  /// **'Failed to add the interview.'**
  String get applicationMessageInterviewCreateFailed;

  /// No description provided for @applicationMessageInterviewUpdated.
  ///
  /// In en, this message translates to:
  /// **'Interview updated.'**
  String get applicationMessageInterviewUpdated;

  /// No description provided for @applicationMessageInterviewUpdateFailed.
  ///
  /// In en, this message translates to:
  /// **'Failed to update the interview.'**
  String get applicationMessageInterviewUpdateFailed;

  /// No description provided for @applicationMessageInterviewDeleted.
  ///
  /// In en, this message translates to:
  /// **'Interview removed.'**
  String get applicationMessageInterviewDeleted;

  /// No description provided for @applicationMessageInterviewDeleteFailed.
  ///
  /// In en, this message translates to:
  /// **'Failed to delete the interview.'**
  String get applicationMessageInterviewDeleteFailed;

  /// No description provided for @interviewsTitle.
  ///
  /// In en, this message translates to:
  /// **'Interviews'**
  String get interviewsTitle;

  /// No description provided for @interviewsAdd.
  ///
  /// In en, this message translates to:
  /// **'Add'**
  String get interviewsAdd;

  /// No description provided for @interviewsAddInterview.
  ///
  /// In en, this message translates to:
  /// **'Add interview'**
  String get interviewsAddInterview;

  /// No description provided for @interviewsCardCaption.
  ///
  /// In en, this message translates to:
  /// **'Interview'**
  String get interviewsCardCaption;

  /// No description provided for @interviewsLoading.
  ///
  /// In en, this message translates to:
  /// **'Loading interviews'**
  String get interviewsLoading;

  /// No description provided for @interviewsLoadError.
  ///
  /// In en, this message translates to:
  /// **'Could not load interviews.'**
  String get interviewsLoadError;

  /// No description provided for @interviewsEmpty.
  ///
  /// In en, this message translates to:
  /// **'No interviews yet'**
  String get interviewsEmpty;

  /// No description provided for @interviewsEdit.
  ///
  /// In en, this message translates to:
  /// **'Edit interview'**
  String get interviewsEdit;

  /// No description provided for @interviewsEditLabel.
  ///
  /// In en, this message translates to:
  /// **'Edit {type} interview'**
  String interviewsEditLabel(String type);

  /// No description provided for @interviewsDelete.
  ///
  /// In en, this message translates to:
  /// **'Delete interview'**
  String get interviewsDelete;

  /// No description provided for @interviewsDeleteLabel.
  ///
  /// In en, this message translates to:
  /// **'Delete {type} interview'**
  String interviewsDeleteLabel(String type);

  /// No description provided for @interviewsScheduledAt.
  ///
  /// In en, this message translates to:
  /// **'{date} ({timezone})'**
  String interviewsScheduledAt(String date, String timezone);

  /// No description provided for @interviewTypeScreening.
  ///
  /// In en, this message translates to:
  /// **'Screening'**
  String get interviewTypeScreening;

  /// No description provided for @interviewTypePhone.
  ///
  /// In en, this message translates to:
  /// **'Phone'**
  String get interviewTypePhone;

  /// No description provided for @interviewTypeTechnical.
  ///
  /// In en, this message translates to:
  /// **'Technical'**
  String get interviewTypeTechnical;

  /// No description provided for @interviewTypeFinal.
  ///
  /// In en, this message translates to:
  /// **'Final round'**
  String get interviewTypeFinal;

  /// No description provided for @interviewTypeHr.
  ///
  /// In en, this message translates to:
  /// **'HR'**
  String get interviewTypeHr;

  /// No description provided for @interviewTypeOther.
  ///
  /// In en, this message translates to:
  /// **'Other'**
  String get interviewTypeOther;

  /// No description provided for @interviewFormCreateTitle.
  ///
  /// In en, this message translates to:
  /// **'Add Interview'**
  String get interviewFormCreateTitle;

  /// No description provided for @interviewFormEditTitle.
  ///
  /// In en, this message translates to:
  /// **'Edit Interview'**
  String get interviewFormEditTitle;

  /// No description provided for @interviewFormType.
  ///
  /// In en, this message translates to:
  /// **'Interview type'**
  String get interviewFormType;

  /// No description provided for @interviewFormScheduledDate.
  ///
  /// In en, this message translates to:
  /// **'Date'**
  String get interviewFormScheduledDate;

  /// No description provided for @interviewFormScheduledTime.
  ///
  /// In en, this message translates to:
  /// **'Time'**
  String get interviewFormScheduledTime;

  /// No description provided for @interviewFormSelectDate.
  ///
  /// In en, this message translates to:
  /// **'Select date'**
  String get interviewFormSelectDate;

  /// No description provided for @interviewFormSelectTime.
  ///
  /// In en, this message translates to:
  /// **'Select time'**
  String get interviewFormSelectTime;

  /// No description provided for @interviewFormTimezone.
  ///
  /// In en, this message translates to:
  /// **'Timezone'**
  String get interviewFormTimezone;

  /// No description provided for @interviewFormLocation.
  ///
  /// In en, this message translates to:
  /// **'Location'**
  String get interviewFormLocation;

  /// No description provided for @interviewFormLocationPlaceholder.
  ///
  /// In en, this message translates to:
  /// **'e.g. Google Meet, Teams, On-site'**
  String get interviewFormLocationPlaceholder;

  /// No description provided for @interviewFormNotes.
  ///
  /// In en, this message translates to:
  /// **'Notes'**
  String get interviewFormNotes;

  /// No description provided for @interviewFormNotesPlaceholder.
  ///
  /// In en, this message translates to:
  /// **'Preparation notes…'**
  String get interviewFormNotesPlaceholder;

  /// No description provided for @interviewFormScheduledAtRequired.
  ///
  /// In en, this message translates to:
  /// **'Scheduled date & time is required.'**
  String get interviewFormScheduledAtRequired;

  /// No description provided for @interviewFormCancel.
  ///
  /// In en, this message translates to:
  /// **'Cancel'**
  String get interviewFormCancel;

  /// No description provided for @interviewFormCreate.
  ///
  /// In en, this message translates to:
  /// **'Add interview'**
  String get interviewFormCreate;

  /// No description provided for @interviewFormSave.
  ///
  /// In en, this message translates to:
  /// **'Save changes'**
  String get interviewFormSave;

  /// No description provided for @statusDialogTitle.
  ///
  /// In en, this message translates to:
  /// **'Change status'**
  String get statusDialogTitle;

  /// No description provided for @statusDialogNewStatus.
  ///
  /// In en, this message translates to:
  /// **'New status'**
  String get statusDialogNewStatus;

  /// No description provided for @statusDialogChangedOn.
  ///
  /// In en, this message translates to:
  /// **'Changed on'**
  String get statusDialogChangedOn;

  /// No description provided for @statusDialogChangedOnRequired.
  ///
  /// In en, this message translates to:
  /// **'Changed on is required.'**
  String get statusDialogChangedOnRequired;

  /// No description provided for @statusDialogCancel.
  ///
  /// In en, this message translates to:
  /// **'Cancel'**
  String get statusDialogCancel;

  /// No description provided for @statusDialogSave.
  ///
  /// In en, this message translates to:
  /// **'Save'**
  String get statusDialogSave;

  /// No description provided for @statusHistoryTitle.
  ///
  /// In en, this message translates to:
  /// **'Status history'**
  String get statusHistoryTitle;

  /// No description provided for @statusHistoryLoading.
  ///
  /// In en, this message translates to:
  /// **'Loading status history'**
  String get statusHistoryLoading;

  /// No description provided for @statusHistoryLoadError.
  ///
  /// In en, this message translates to:
  /// **'Could not load status history.'**
  String get statusHistoryLoadError;

  /// No description provided for @statusHistoryEmpty.
  ///
  /// In en, this message translates to:
  /// **'No status changes recorded yet.'**
  String get statusHistoryEmpty;

  /// No description provided for @statusHistoryTransitionSemantics.
  ///
  /// In en, this message translates to:
  /// **'{oldStatus} to {newStatus} on {date}'**
  String statusHistoryTransitionSemantics(
    String oldStatus,
    String newStatus,
    String date,
  );

  /// No description provided for @dashboardGreetingTitle.
  ///
  /// In en, this message translates to:
  /// **'Welcome back!'**
  String get dashboardGreetingTitle;

  /// No description provided for @dashboardGreetingSubtitle.
  ///
  /// In en, this message translates to:
  /// **'Track and manage your job applications.'**
  String get dashboardGreetingSubtitle;

  /// No description provided for @dashboardSummaryAriaLabel.
  ///
  /// In en, this message translates to:
  /// **'Application summary'**
  String get dashboardSummaryAriaLabel;

  /// No description provided for @dashboardSummaryApplications.
  ///
  /// In en, this message translates to:
  /// **'Applications'**
  String get dashboardSummaryApplications;

  /// No description provided for @dashboardSummaryInProgress.
  ///
  /// In en, this message translates to:
  /// **'In Progress'**
  String get dashboardSummaryInProgress;

  /// No description provided for @dashboardSummaryLoading.
  ///
  /// In en, this message translates to:
  /// **'loading'**
  String get dashboardSummaryLoading;

  /// No description provided for @dashboardSummaryUnavailable.
  ///
  /// In en, this message translates to:
  /// **'unavailable'**
  String get dashboardSummaryUnavailable;

  /// No description provided for @dashboardQuickActionsTitle.
  ///
  /// In en, this message translates to:
  /// **'Quick Actions'**
  String get dashboardQuickActionsTitle;

  /// No description provided for @dashboardQuickActionAddTitle.
  ///
  /// In en, this message translates to:
  /// **'Add Application'**
  String get dashboardQuickActionAddTitle;

  /// No description provided for @dashboardQuickActionAddSubtitle.
  ///
  /// In en, this message translates to:
  /// **'Track a new job application'**
  String get dashboardQuickActionAddSubtitle;

  /// No description provided for @dashboardMessageCreated.
  ///
  /// In en, this message translates to:
  /// **'Application added successfully.'**
  String get dashboardMessageCreated;

  /// No description provided for @dashboardMessageCreateFailed.
  ///
  /// In en, this message translates to:
  /// **'Failed to add application.'**
  String get dashboardMessageCreateFailed;

  /// No description provided for @dashboardUpcomingInterviewSectionLabel.
  ///
  /// In en, this message translates to:
  /// **'Upcoming interview'**
  String get dashboardUpcomingInterviewSectionLabel;

  /// No description provided for @dashboardUpcomingInterviewHeading.
  ///
  /// In en, this message translates to:
  /// **'Next Interview'**
  String get dashboardUpcomingInterviewHeading;

  /// No description provided for @dashboardUpcomingInterviewPositionAtCompany.
  ///
  /// In en, this message translates to:
  /// **'{position} @ {company}'**
  String dashboardUpcomingInterviewPositionAtCompany(
    String position,
    String company,
  );

  /// No description provided for @dashboardUpcomingInterviewTypeAndTime.
  ///
  /// In en, this message translates to:
  /// **'{type} · {time}'**
  String dashboardUpcomingInterviewTypeAndTime(String type, String time);

  /// No description provided for @dashboardUpcomingInterviewAriaLabel.
  ///
  /// In en, this message translates to:
  /// **'Next interview: {type} at {company}'**
  String dashboardUpcomingInterviewAriaLabel(String type, String company);

  /// No description provided for @calendarTitle.
  ///
  /// In en, this message translates to:
  /// **'Calendar'**
  String get calendarTitle;

  /// No description provided for @calendarLoading.
  ///
  /// In en, this message translates to:
  /// **'Loading…'**
  String get calendarLoading;

  /// No description provided for @calendarUnknown.
  ///
  /// In en, this message translates to:
  /// **'Unknown'**
  String get calendarUnknown;

  /// No description provided for @calendarToday.
  ///
  /// In en, this message translates to:
  /// **'Today'**
  String get calendarToday;

  /// No description provided for @calendarPreviousMonth.
  ///
  /// In en, this message translates to:
  /// **'Previous month'**
  String get calendarPreviousMonth;

  /// No description provided for @calendarNextMonth.
  ///
  /// In en, this message translates to:
  /// **'Next month'**
  String get calendarNextMonth;

  /// No description provided for @calendarEventApplied.
  ///
  /// In en, this message translates to:
  /// **'Applied'**
  String get calendarEventApplied;

  /// No description provided for @calendarEventInterview.
  ///
  /// In en, this message translates to:
  /// **'Interview'**
  String get calendarEventInterview;

  /// No description provided for @calendarEventTitle.
  ///
  /// In en, this message translates to:
  /// **'{kind} · {company}'**
  String calendarEventTitle(String kind, String company);

  /// No description provided for @calendarMoreEvents.
  ///
  /// In en, this message translates to:
  /// **'+{count} more'**
  String calendarMoreEvents(int count);

  /// No description provided for @calendarDialogEmpty.
  ///
  /// In en, this message translates to:
  /// **'No events on this day.'**
  String get calendarDialogEmpty;

  /// No description provided for @calendarDialogInterviewPrimary.
  ///
  /// In en, this message translates to:
  /// **'{type} Interview'**
  String calendarDialogInterviewPrimary(String type);

  /// No description provided for @calendarDialogCompanyPosition.
  ///
  /// In en, this message translates to:
  /// **'{company} — {position}'**
  String calendarDialogCompanyPosition(String company, String position);

  /// No description provided for @calendarDialogClose.
  ///
  /// In en, this message translates to:
  /// **'Close'**
  String get calendarDialogClose;

  /// No description provided for @calendarLoadError.
  ///
  /// In en, this message translates to:
  /// **'Couldn\'t load calendar events.'**
  String get calendarLoadError;

  /// No description provided for @calendarDayNoEvents.
  ///
  /// In en, this message translates to:
  /// **'no events'**
  String get calendarDayNoEvents;

  /// No description provided for @calendarDayEventCount.
  ///
  /// In en, this message translates to:
  /// **'{count, plural, =1{1 event} other{{count} events}}'**
  String calendarDayEventCount(int count);

  /// No description provided for @calendarDaySemantics.
  ///
  /// In en, this message translates to:
  /// **'{date}, {eventSummary}'**
  String calendarDaySemantics(String date, String eventSummary);

  /// No description provided for @calendarDayTodaySemantics.
  ///
  /// In en, this message translates to:
  /// **'{date}, Today, {eventSummary}'**
  String calendarDayTodaySemantics(String date, String eventSummary);

  /// No description provided for @apiServerOpenTooltip.
  ///
  /// In en, this message translates to:
  /// **'API server settings'**
  String get apiServerOpenTooltip;

  /// No description provided for @apiServerActiveChip.
  ///
  /// In en, this message translates to:
  /// **'Server: {url}'**
  String apiServerActiveChip(String url);

  /// No description provided for @apiServerActiveSemantics.
  ///
  /// In en, this message translates to:
  /// **'Active custom API server: {url}. Double tap to change.'**
  String apiServerActiveSemantics(String url);

  /// No description provided for @apiServerDialogTitle.
  ///
  /// In en, this message translates to:
  /// **'API Server'**
  String get apiServerDialogTitle;

  /// No description provided for @apiServerDialogDescription.
  ///
  /// In en, this message translates to:
  /// **'Choose the API server this app connects to. Your setting is saved until you change or reset it.'**
  String get apiServerDialogDescription;

  /// No description provided for @apiServerCurrentDefault.
  ///
  /// In en, this message translates to:
  /// **'Currently using: Default server'**
  String get apiServerCurrentDefault;

  /// No description provided for @apiServerCurrentCustom.
  ///
  /// In en, this message translates to:
  /// **'Currently using: {url}'**
  String apiServerCurrentCustom(String url);

  /// No description provided for @apiServerUrlLabel.
  ///
  /// In en, this message translates to:
  /// **'API server URL'**
  String get apiServerUrlLabel;

  /// No description provided for @apiServerUrlPlaceholder.
  ///
  /// In en, this message translates to:
  /// **'https://api.example.com'**
  String get apiServerUrlPlaceholder;

  /// No description provided for @apiServerUrlHelper.
  ///
  /// In en, this message translates to:
  /// **'Use HTTPS for remote servers. HTTP is allowed for local addresses (localhost, 127.0.0.1, 10.0.2.2).'**
  String get apiServerUrlHelper;

  /// No description provided for @apiServerClearUrlTooltip.
  ///
  /// In en, this message translates to:
  /// **'Clear URL'**
  String get apiServerClearUrlTooltip;

  /// No description provided for @apiServerTestConnection.
  ///
  /// In en, this message translates to:
  /// **'Test connection'**
  String get apiServerTestConnection;

  /// No description provided for @apiServerTestingConnection.
  ///
  /// In en, this message translates to:
  /// **'Testing…'**
  String get apiServerTestingConnection;

  /// No description provided for @apiServerResetToDefault.
  ///
  /// In en, this message translates to:
  /// **'Reset to default'**
  String get apiServerResetToDefault;

  /// No description provided for @apiServerCancel.
  ///
  /// In en, this message translates to:
  /// **'Cancel'**
  String get apiServerCancel;

  /// No description provided for @apiServerSave.
  ///
  /// In en, this message translates to:
  /// **'Save'**
  String get apiServerSave;

  /// No description provided for @apiServerErrorEmpty.
  ///
  /// In en, this message translates to:
  /// **'Enter an API server URL, or choose Reset to default.'**
  String get apiServerErrorEmpty;

  /// No description provided for @apiServerErrorTooLong.
  ///
  /// In en, this message translates to:
  /// **'API server URL must be 512 characters or fewer.'**
  String get apiServerErrorTooLong;

  /// No description provided for @apiServerErrorInvalidUrl.
  ///
  /// In en, this message translates to:
  /// **'Enter a valid URL (for example, https://api.example.com).'**
  String get apiServerErrorInvalidUrl;

  /// No description provided for @apiServerErrorInvalidProtocol.
  ///
  /// In en, this message translates to:
  /// **'Only https:// or local http:// URLs are supported.'**
  String get apiServerErrorInvalidProtocol;

  /// No description provided for @apiServerErrorInsecureHttp.
  ///
  /// In en, this message translates to:
  /// **'Remote API servers must use HTTPS. HTTP is only allowed for local addresses (localhost, 127.0.0.1, 10.0.2.2).'**
  String get apiServerErrorInsecureHttp;

  /// No description provided for @apiServerErrorCredentialsNotAllowed.
  ///
  /// In en, this message translates to:
  /// **'Do not include a username or password in the server URL.'**
  String get apiServerErrorCredentialsNotAllowed;

  /// No description provided for @apiServerErrorQueryOrFragmentNotAllowed.
  ///
  /// In en, this message translates to:
  /// **'Remove query parameters and fragments from the server URL.'**
  String get apiServerErrorQueryOrFragmentNotAllowed;

  /// No description provided for @apiServerErrorPathNotAllowed.
  ///
  /// In en, this message translates to:
  /// **'Enter the server origin only (for example, https://api.example.com), without endpoint paths.'**
  String get apiServerErrorPathNotAllowed;

  /// No description provided for @apiServerConnectionSuccess.
  ///
  /// In en, this message translates to:
  /// **'Connected to {url}.'**
  String apiServerConnectionSuccess(String url);

  /// No description provided for @apiServerConnectionUnreachable.
  ///
  /// In en, this message translates to:
  /// **'Could not reach this server. Check the URL and network connection.'**
  String get apiServerConnectionUnreachable;

  /// No description provided for @apiServerConnectionTimeout.
  ///
  /// In en, this message translates to:
  /// **'Connection timed out. Check that the server is running and reachable.'**
  String get apiServerConnectionTimeout;

  /// No description provided for @apiServerConnectionInvalidResponse.
  ///
  /// In en, this message translates to:
  /// **'Server responded, but it does not appear to be a valid Job App Tracker API.'**
  String get apiServerConnectionInvalidResponse;

  /// No description provided for @settingsApiServerUrl.
  ///
  /// In en, this message translates to:
  /// **'API Server URL'**
  String get settingsApiServerUrl;

  /// No description provided for @settingsCurrency.
  ///
  /// In en, this message translates to:
  /// **'Currency'**
  String get settingsCurrency;

  /// No description provided for @settingsSelectCurrency.
  ///
  /// In en, this message translates to:
  /// **'Select Currency'**
  String get settingsSelectCurrency;

  /// No description provided for @settingsCurrencyUpdated.
  ///
  /// In en, this message translates to:
  /// **'Currency updated.'**
  String get settingsCurrencyUpdated;

  /// No description provided for @settingsCurrencyUpdateFailed.
  ///
  /// In en, this message translates to:
  /// **'Failed to update currency.'**
  String get settingsCurrencyUpdateFailed;

  /// No description provided for @settingsCurrencyLoadFailed.
  ///
  /// In en, this message translates to:
  /// **'Failed to load currency. Tap to retry.'**
  String get settingsCurrencyLoadFailed;

  /// No description provided for @settingsPickerSearchPlaceholder.
  ///
  /// In en, this message translates to:
  /// **'Search…'**
  String get settingsPickerSearchPlaceholder;

  /// No description provided for @settingsPickerSearchAriaLabel.
  ///
  /// In en, this message translates to:
  /// **'Search options'**
  String get settingsPickerSearchAriaLabel;

  /// No description provided for @settingsPickerNoResults.
  ///
  /// In en, this message translates to:
  /// **'No results'**
  String get settingsPickerNoResults;

  /// No description provided for @settingsPickerCancel.
  ///
  /// In en, this message translates to:
  /// **'Cancel'**
  String get settingsPickerCancel;

  /// No description provided for @settingsDangerZoneHeading.
  ///
  /// In en, this message translates to:
  /// **'Danger Zone'**
  String get settingsDangerZoneHeading;

  /// No description provided for @settingsDangerZoneDeleteAllData.
  ///
  /// In en, this message translates to:
  /// **'Delete All Data'**
  String get settingsDangerZoneDeleteAllData;

  /// No description provided for @settingsDangerZoneDeleteAllDataDescription.
  ///
  /// In en, this message translates to:
  /// **'Permanently deletes your account, applications, and all associated data.'**
  String get settingsDangerZoneDeleteAllDataDescription;

  /// No description provided for @settingsDangerZoneDeleteConfirmTitle.
  ///
  /// In en, this message translates to:
  /// **'Delete All Data?'**
  String get settingsDangerZoneDeleteConfirmTitle;

  /// No description provided for @settingsDangerZoneDeleteConfirmBody.
  ///
  /// In en, this message translates to:
  /// **'We will send a confirmation link to your email address. Clicking that link will permanently delete your account and all associated data, including applications, interviews, and settings.'**
  String get settingsDangerZoneDeleteConfirmBody;

  /// No description provided for @settingsDangerZoneDeleteConfirmWarning.
  ///
  /// In en, this message translates to:
  /// **'This action cannot be undone.'**
  String get settingsDangerZoneDeleteConfirmWarning;

  /// No description provided for @settingsDangerZoneTooManyAttempts.
  ///
  /// In en, this message translates to:
  /// **'Too many attempts. Please wait before trying again.'**
  String get settingsDangerZoneTooManyAttempts;

  /// No description provided for @settingsDangerZoneCancel.
  ///
  /// In en, this message translates to:
  /// **'Cancel'**
  String get settingsDangerZoneCancel;

  /// No description provided for @settingsDangerZoneSendingConfirmation.
  ///
  /// In en, this message translates to:
  /// **'Sending…'**
  String get settingsDangerZoneSendingConfirmation;

  /// No description provided for @settingsDangerZoneSendConfirmationEmail.
  ///
  /// In en, this message translates to:
  /// **'Send Confirmation Email'**
  String get settingsDangerZoneSendConfirmationEmail;

  /// No description provided for @settingsDangerZoneVerificationEmailSent.
  ///
  /// In en, this message translates to:
  /// **'Check your email to confirm account deletion.'**
  String get settingsDangerZoneVerificationEmailSent;

  /// No description provided for @settingsDangerZoneDeleteFailed.
  ///
  /// In en, this message translates to:
  /// **'Failed to send account deletion confirmation email.'**
  String get settingsDangerZoneDeleteFailed;

  /// No description provided for @settingsDangerZoneReauthRequired.
  ///
  /// In en, this message translates to:
  /// **'For your security, please confirm it\'s you by signing in with Google again. You will return here to finish the request.'**
  String get settingsDangerZoneReauthRequired;

  /// No description provided for @settingsDangerZoneReauthenticate.
  ///
  /// In en, this message translates to:
  /// **'Verify with Google'**
  String get settingsDangerZoneReauthenticate;

  /// No description provided for @settingsDangerZoneReauthFailed.
  ///
  /// In en, this message translates to:
  /// **'Could not start Google verification. Please try again.'**
  String get settingsDangerZoneReauthFailed;

  /// No description provided for @salaryPeriodHourly.
  ///
  /// In en, this message translates to:
  /// **'Hourly'**
  String get salaryPeriodHourly;

  /// No description provided for @salaryPeriodDaily.
  ///
  /// In en, this message translates to:
  /// **'Daily'**
  String get salaryPeriodDaily;

  /// No description provided for @salaryPeriodMonthly.
  ///
  /// In en, this message translates to:
  /// **'Monthly'**
  String get salaryPeriodMonthly;

  /// No description provided for @salaryPeriodAnnual.
  ///
  /// In en, this message translates to:
  /// **'Annual'**
  String get salaryPeriodAnnual;

  /// No description provided for @salaryPeriodShortHourly.
  ///
  /// In en, this message translates to:
  /// **'/ hr'**
  String get salaryPeriodShortHourly;

  /// No description provided for @salaryPeriodShortDaily.
  ///
  /// In en, this message translates to:
  /// **'/ day'**
  String get salaryPeriodShortDaily;

  /// No description provided for @salaryPeriodShortMonthly.
  ///
  /// In en, this message translates to:
  /// **'/ mo'**
  String get salaryPeriodShortMonthly;

  /// No description provided for @salaryPeriodShortAnnual.
  ///
  /// In en, this message translates to:
  /// **'/ yr'**
  String get salaryPeriodShortAnnual;

  /// No description provided for @applicationFormSalaryPeriod.
  ///
  /// In en, this message translates to:
  /// **'Salary period'**
  String get applicationFormSalaryPeriod;

  /// No description provided for @applicationFormErrorSalaryDecimals.
  ///
  /// In en, this message translates to:
  /// **'Use up to 2 decimal places.'**
  String get applicationFormErrorSalaryDecimals;

  /// No description provided for @applicationDetailSalaryNormalized.
  ///
  /// In en, this message translates to:
  /// **'≈ {range}'**
  String applicationDetailSalaryNormalized(String range);

  /// No description provided for @settingsSalaryPeriod.
  ///
  /// In en, this message translates to:
  /// **'Default salary period'**
  String get settingsSalaryPeriod;

  /// No description provided for @settingsSelectSalaryPeriod.
  ///
  /// In en, this message translates to:
  /// **'Select Default Salary Period'**
  String get settingsSelectSalaryPeriod;

  /// No description provided for @settingsSalaryPeriodUpdated.
  ///
  /// In en, this message translates to:
  /// **'Default salary period updated.'**
  String get settingsSalaryPeriodUpdated;

  /// No description provided for @settingsSalaryPeriodUpdateFailed.
  ///
  /// In en, this message translates to:
  /// **'Failed to update default salary period.'**
  String get settingsSalaryPeriodUpdateFailed;

  /// No description provided for @settingsSalaryPeriodLoadFailed.
  ///
  /// In en, this message translates to:
  /// **'Failed to load default salary period. Tap to retry.'**
  String get settingsSalaryPeriodLoadFailed;
}

class _AppLocalizationsDelegate
    extends LocalizationsDelegate<AppLocalizations> {
  const _AppLocalizationsDelegate();

  @override
  Future<AppLocalizations> load(Locale locale) {
    return SynchronousFuture<AppLocalizations>(lookupAppLocalizations(locale));
  }

  @override
  bool isSupported(Locale locale) =>
      <String>['en', 'es', 'fil', 'ja', 'ko'].contains(locale.languageCode);

  @override
  bool shouldReload(_AppLocalizationsDelegate old) => false;
}

AppLocalizations lookupAppLocalizations(Locale locale) {
  // Lookup logic when only language code is specified.
  switch (locale.languageCode) {
    case 'en':
      return AppLocalizationsEn();
    case 'es':
      return AppLocalizationsEs();
    case 'fil':
      return AppLocalizationsFil();
    case 'ja':
      return AppLocalizationsJa();
    case 'ko':
      return AppLocalizationsKo();
  }

  throw FlutterError(
    'AppLocalizations.delegate failed to load unsupported locale "$locale". This is likely '
    'an issue with the localizations generation tool. Please file an issue '
    'on GitHub with a reproducible sample app and the gen-l10n configuration '
    'that was used.',
  );
}
