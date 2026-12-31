// ignore: unused_import
import 'package:intl/intl.dart' as intl;

import 'app_localizations.dart';

// ignore_for_file: type=lint

/// The translations for Filipino Pilipino (`fil`).
class AppLocalizationsFil extends AppLocalizations {
  AppLocalizationsFil([String locale = 'fil']) : super(locale);

  @override
  String get appName => 'Job App Tracker';

  @override
  String get appShortName => 'Job Tracker';

  @override
  String get appDescription =>
      'Subaybayan ang bawat aplikasyon, panayam, at follow-up sa iisang lugar.';

  @override
  String get navDashboard => 'Dashboard';

  @override
  String get navApplications => 'Mga Aplikasyon';

  @override
  String get navCalendar => 'Kalendaryo';

  @override
  String get navSettings => 'Mga Setting';

  @override
  String get languageLabel => 'Wika';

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
  String get sessionSignOut => 'Mag-sign Out';

  @override
  String get sessionSigningOut => 'Nagsa-sign out…';

  @override
  String get statusLoading => 'Naglo-load…';

  @override
  String get loginSubtitle =>
      'Mag-sign in upang pamahalaan ang iyong mga aplikasyon sa trabaho';

  @override
  String get loginContinueWithGoogle => 'Magpatuloy gamit ang Google';

  @override
  String get loginSubmitting => 'Nire-redirect sa Google…';

  @override
  String get loginGoogleHint =>
      'Mag-sign in o awtomatikong gumawa ng account gamit ang Google.';

  @override
  String get loginAccountDeleted =>
      'Permanenteng nabura ang iyong account at lahat ng kaugnay na data.';

  @override
  String get loginErrorUnexpected =>
      'May naganap na hindi inaasahang error. Pakisubukan muli.';

  @override
  String get authErrorCancelled =>
      'Kinansela ang pag-sign in sa Google. Pakisubukan muli.';

  @override
  String get authErrorSessionExpired =>
      'Nag-expire ang iyong sesyon ng pag-sign in. Pakisubukan muli.';

  @override
  String get authErrorAccountLink =>
      'Hindi maiugnay ang iyong Google account. Pakisubukan muli.';

  @override
  String get authErrorUserInfo =>
      'Hindi makuha ang iyong profile sa Google. Pakisubukan muli.';

  @override
  String get authErrorSessionInvalid =>
      'Nag-expire na ang iyong sesyon. Mag-sign in muli.';

  @override
  String get authErrorValidation =>
      'Pakisuri ang iyong inilagay at subukan muli.';

  @override
  String get authErrorRateLimit =>
      'Masyadong maraming pagsubok. Pakisubukan muli mamaya.';

  @override
  String get authErrorNetwork =>
      'Hindi maabot ang API server. Suriin ang iyong koneksyon sa internet at mga setting ng API server, pagkatapos ay subukan muli.';

  @override
  String get authErrorInvalidApiServer =>
      'Ang naka-configure na server ay hindi wastong Job App Tracker API. Pakisuri ang iyong mga setting ng API server at subukan muli.';

  @override
  String get offlineBannerMessage =>
      'Offline ka. Suriin ang iyong koneksyon sa internet.';

  @override
  String get onlineBannerRestored => 'Online na muli';

  @override
  String get retryAction => 'Subukan muli';

  @override
  String get comingSoonPlaceholder => 'Malapit na';

  @override
  String signedInAs(String email) {
    return 'Naka-sign in bilang $email';
  }

  @override
  String get applicationsTitle => 'Mga Aplikasyon';

  @override
  String get applicationsSearchPlaceholder =>
      'Maghanap ng kumpanya o posisyon…';

  @override
  String get applicationsSearchAriaLabel => 'Maghanap ng mga aplikasyon';

  @override
  String get applicationsSearchClear => 'Burahin ang paghahanap';

  @override
  String get applicationsFiltersTitle => 'Mga Filter';

  @override
  String get applicationsFiltersOpen => 'Buksan ang mga filter';

  @override
  String applicationsFiltersOpenWithCount(int count) {
    return 'Buksan ang mga filter ($count aktibo)';
  }

  @override
  String get applicationsFiltersStatus => 'Katayuan';

  @override
  String get applicationsFiltersIncludeDeleted =>
      'Isama ang mga binurang aplikasyon';

  @override
  String get applicationsFiltersApply => 'Ilapat ang mga filter';

  @override
  String get applicationsFiltersClearAll => 'Burahin lahat ng filter';

  @override
  String get statusDraft => 'Draft';

  @override
  String get statusApplied => 'Naipasa';

  @override
  String get statusScreening => 'Pagsusuri';

  @override
  String get statusInterview => 'Panayam';

  @override
  String get statusTechnicalInterview => 'Teknikal na panayam';

  @override
  String get statusFinalInterview => 'Huling panayam';

  @override
  String get statusOffer => 'Alok';

  @override
  String get statusAccepted => 'Tinanggap';

  @override
  String get statusRejected => 'Tinanggihan';

  @override
  String get statusWithdrawn => 'Binawi';

  @override
  String get employmentFullTime => 'Full-time';

  @override
  String get employmentPartTime => 'Part-time';

  @override
  String get employmentContract => 'Kontrata';

  @override
  String get employmentInternship => 'Internship';

  @override
  String get employmentTemporary => 'Pansamantala';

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
    return 'Tingnan ang mga detalye para sa $company';
  }

  @override
  String applicationCardAppliedOn(String date) {
    return 'Naipasa noong $date';
  }

  @override
  String applicationCardCreatedOn(String date) {
    return 'Nagawa noong $date';
  }

  @override
  String applicationCardDeletedOn(String date) {
    return 'Nabura noong $date';
  }

  @override
  String applicationCardEdit(String company) {
    return 'I-edit ang aplikasyon para sa $company';
  }

  @override
  String applicationCardDelete(String company) {
    return 'Burahin ang aplikasyon para sa $company';
  }

  @override
  String applicationCardRestore(String company) {
    return 'Ibalik ang aplikasyon para sa $company';
  }

  @override
  String applicationCardPermanentDelete(String company) {
    return 'Permanenteng burahin ang aplikasyon para sa $company';
  }

  @override
  String get applicationsLoading => 'Nilo-load ang mga aplikasyon';

  @override
  String get applicationsLoadError => 'Hindi mai-load ang mga aplikasyon.';

  @override
  String get applicationsLoadMoreError =>
      'Hindi mai-load ang karagdagang aplikasyon.';

  @override
  String get applicationsRefreshError =>
      'Hindi ma-refresh ang mga aplikasyon. Pakisubukan muli.';

  @override
  String get applicationsLoadMore => 'Mag-load pa';

  @override
  String get applicationsLoadingMore => 'Naglo-load pa ng mga aplikasyon…';

  @override
  String applicationsShowingCount(int shown, int total) {
    return 'Ipinapakita ang $shown sa $total';
  }

  @override
  String get applicationsRetry => 'Subukan muli';

  @override
  String get applicationsEmpty => 'Wala pang mga aplikasyon.';

  @override
  String get applicationsEmptyDeleted =>
      'Walang nahanap na binurang aplikasyon.';

  @override
  String get applicationsEmptyFiltered =>
      'Walang nahanap na tugmang aplikasyon.';

  @override
  String get applicationsEmptyFilteredHint =>
      'Subukang ayusin o burahin ang iyong mga filter.';

  @override
  String get applicationsEmptyHint =>
      'I-tap ang + na pindutan upang idagdag ang iyong unang aplikasyon.';

  @override
  String get applicationsFabLabel => 'Magdagdag ng aplikasyon';

  @override
  String get applicationFormCreateTitle => 'Bagong Aplikasyon';

  @override
  String get applicationFormEditTitle => 'I-edit ang Aplikasyon';

  @override
  String get applicationFormStepBasics => 'Pangunahing Impormasyon';

  @override
  String get applicationFormStepDetails => 'Mga Detalye';

  @override
  String get applicationFormStepHintBasics =>
      'Hakbang 1 — Pangunahing Impormasyon';

  @override
  String get applicationFormStepHintDetails => 'Hakbang 2 — Mga Detalye';

  @override
  String get applicationFormCompanyName => 'Pangalan ng kumpanya';

  @override
  String get applicationFormCompanyNamePlaceholder => 'hal. Google';

  @override
  String get applicationFormPositionTitle => 'Pamagat ng posisyon';

  @override
  String get applicationFormPositionTitlePlaceholder =>
      'hal. Software Engineer';

  @override
  String get applicationFormEmploymentType => 'Uri ng trabaho';

  @override
  String get applicationFormWorkplaceType => 'Setup ng trabaho';

  @override
  String get applicationFormNone => 'Wala';

  @override
  String get applicationFormLocation => 'Lokasyon';

  @override
  String get applicationFormLocationPlaceholder => 'Lungsod, Bansa';

  @override
  String get applicationFormWebsite => 'Website ng kumpanya';

  @override
  String get applicationFormWebsitePlaceholder => 'https://example.com';

  @override
  String get applicationFormSalaryMin => 'Pinakamababang sahod';

  @override
  String get applicationFormSalaryMax => 'Pinakamataas na sahod';

  @override
  String get applicationFormCurrency => 'Salapi';

  @override
  String get applicationFormNotes => 'Mga Tala';

  @override
  String get applicationFormBack => 'Bumalik';

  @override
  String get applicationFormCancel => 'Kanselahin';

  @override
  String get applicationFormNext => 'Susunod';

  @override
  String get applicationFormSave => 'I-save';

  @override
  String get applicationFormCreate => 'Gawin';

  @override
  String get applicationFormErrorCompanyName =>
      'Kinakailangan ang pangalan ng kumpanya.';

  @override
  String get applicationFormErrorPositionTitle =>
      'Kinakailangan ang pamagat ng posisyon.';

  @override
  String get applicationFormErrorWebsite =>
      'Maglagay ng wastong URL na nagsisimula sa http:// o https://.';

  @override
  String get applicationFormErrorSalaryNumber => 'Dapat ay buong numero.';

  @override
  String get applicationFormErrorSalaryNegative =>
      'Hindi maaaring negatibo ang sahod.';

  @override
  String get applicationFormErrorSalaryMaxValue =>
      'Masyadong malaki ang halaga ng sahod.';

  @override
  String get applicationFormErrorSalaryRange =>
      'Ang pinakamataas na sahod ay dapat mas malaki o katumbas ng pinakamababang sahod.';

  @override
  String get applicationDeleteTitle => 'Burahin ang aplikasyon?';

  @override
  String get applicationPermanentDeleteTitle =>
      'Permanenteng burahin ang aplikasyon?';

  @override
  String applicationDeleteBody(String company) {
    return 'Sigurado ka bang gusto mong burahin ang aplikasyon para sa \"$company\"? Maaari mo itong ibalik mamaya.';
  }

  @override
  String applicationPermanentDeleteBody(String company) {
    return 'Permanenteng aalisin nito ang aplikasyon para sa \"$company\". Hindi na ito maibabalik.';
  }

  @override
  String get applicationDeleteCancel => 'Kanselahin';

  @override
  String get applicationDeleteConfirm => 'Burahin';

  @override
  String get applicationPermanentDeleteConfirm => 'Burahin nang tuluyan';

  @override
  String get applicationMessageCreated => 'Nagawa na ang aplikasyon.';

  @override
  String get applicationMessageCreateFailed => 'Hindi nagawa ang aplikasyon.';

  @override
  String get applicationMessageUpdated => 'Na-update na ang aplikasyon.';

  @override
  String get applicationMessageUpdateFailed =>
      'Hindi na-update ang aplikasyon.';

  @override
  String get applicationMessageDeleted => 'Nabura na ang aplikasyon.';

  @override
  String get applicationMessageDeleteFailed => 'Hindi nabura ang aplikasyon.';

  @override
  String get applicationMessageRestored => 'Naibalik na ang aplikasyon.';

  @override
  String get applicationMessageRestoreFailed =>
      'Hindi naibalik ang aplikasyon.';

  @override
  String get applicationMessagePermanentDeleted =>
      'Permanenteng nabura ang aplikasyon.';

  @override
  String get applicationMessagePermanentDeleteFailed =>
      'Hindi permanenteng nabura ang aplikasyon.';

  @override
  String get applicationErrorNetwork =>
      'Offline ka o hindi maabot ang server. Suriin ang iyong koneksyon at subukan muli.';

  @override
  String get applicationErrorRateLimit =>
      'Masyadong maraming kahilingan. Maghintay sandali at subukan muli.';

  @override
  String get applicationErrorUnauthorized =>
      'Nag-expire na ang iyong sesyon. Mag-sign in muli.';

  @override
  String get applicationErrorValidation =>
      'Pakisuri ang mga nakamarkang field at subukan muli.';

  @override
  String get applicationErrorUnexpected =>
      'May nangyaring mali. Pakisubukan muli.';

  @override
  String get applicationDetailTitle => 'Mga detalye ng aplikasyon';

  @override
  String get applicationDetailBack => 'Bumalik sa mga aplikasyon';

  @override
  String get applicationDetailLoading => 'Nilo-load ang aplikasyon';

  @override
  String get applicationDetailLoadError => 'Hindi ma-load ang aplikasyon.';

  @override
  String get applicationDetailLoadErrorHint =>
      'Suriin ang iyong koneksyon at subukan muli.';

  @override
  String get applicationDetailRetry => 'Subukan muli';

  @override
  String get applicationDetailDeletedBanner =>
      'Nabura ang aplikasyong ito. Ibalik ito upang patuloy na masubaybayan.';

  @override
  String get applicationDetailApplied => 'Nag-apply';

  @override
  String get applicationDetailCreated => 'Nagawa';

  @override
  String get applicationDetailLocation => 'Lokasyon';

  @override
  String get applicationDetailWebsite => 'Website';

  @override
  String get applicationDetailWebsiteOpenError =>
      'Hindi mabuksan ang link ng website.';

  @override
  String get applicationDetailSalary => 'Sahod';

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
    return '$currency hanggang $max';
  }

  @override
  String get applicationDetailNotes => 'Mga Tala';

  @override
  String get applicationDetailEdit => 'I-edit ang aplikasyon';

  @override
  String get applicationDetailDelete => 'Burahin ang aplikasyon';

  @override
  String get applicationDetailRestore => 'Ibalik ang aplikasyon';

  @override
  String get applicationDetailPermanentDelete => 'Burahin nang tuluyan';

  @override
  String get applicationDetailChangeStatus => 'Palitan ang katayuan';

  @override
  String get applicationMessageStatusUpdated => 'Na-update na ang katayuan.';

  @override
  String get applicationMessageStatusUpdateFailed =>
      'Hindi na-update ang katayuan.';

  @override
  String get applicationMessageInterviewCreated => 'Naidagdag na ang panayam.';

  @override
  String get applicationMessageInterviewCreateFailed =>
      'Hindi naidagdag ang panayam.';

  @override
  String get applicationMessageInterviewUpdated => 'Na-update na ang panayam.';

  @override
  String get applicationMessageInterviewUpdateFailed =>
      'Hindi na-update ang panayam.';

  @override
  String get applicationMessageInterviewDeleted => 'Naalis na ang panayam.';

  @override
  String get applicationMessageInterviewDeleteFailed =>
      'Hindi nabura ang panayam.';

  @override
  String get interviewsTitle => 'Mga Panayam';

  @override
  String get interviewsAdd => 'Magdagdag';

  @override
  String get interviewsAddInterview => 'Magdagdag ng panayam';

  @override
  String get interviewsCardCaption => 'Panayam';

  @override
  String get interviewsLoading => 'Nilo-load ang mga panayam';

  @override
  String get interviewsLoadError => 'Hindi ma-load ang mga panayam.';

  @override
  String get interviewsEmpty => 'Wala pang mga panayam';

  @override
  String get interviewsEdit => 'I-edit ang panayam';

  @override
  String interviewsEditLabel(String type) {
    return 'I-edit ang $type na panayam';
  }

  @override
  String get interviewsDelete => 'Burahin ang panayam';

  @override
  String interviewsDeleteLabel(String type) {
    return 'Burahin ang $type na panayam';
  }

  @override
  String interviewsScheduledAt(String date, String timezone) {
    return '$date ($timezone)';
  }

  @override
  String get interviewTypeScreening => 'Screening';

  @override
  String get interviewTypePhone => 'Telepono';

  @override
  String get interviewTypeTechnical => 'Teknikal';

  @override
  String get interviewTypeFinal => 'Huling round';

  @override
  String get interviewTypeHr => 'HR';

  @override
  String get interviewTypeOther => 'Iba pa';

  @override
  String get interviewFormCreateTitle => 'Magdagdag ng Panayam';

  @override
  String get interviewFormEditTitle => 'I-edit ang Panayam';

  @override
  String get interviewFormType => 'Uri ng panayam';

  @override
  String get interviewFormScheduledDate => 'Petsa';

  @override
  String get interviewFormScheduledTime => 'Oras';

  @override
  String get interviewFormSelectDate => 'Pumili ng petsa';

  @override
  String get interviewFormSelectTime => 'Pumili ng oras';

  @override
  String get interviewFormTimezone => 'Timezone';

  @override
  String get interviewFormLocation => 'Lokasyon';

  @override
  String get interviewFormLocationPlaceholder =>
      'hal. Google Meet, Teams, On-site';

  @override
  String get interviewFormNotes => 'Mga Tala';

  @override
  String get interviewFormNotesPlaceholder => 'Mga tala sa paghahanda…';

  @override
  String get interviewFormScheduledAtRequired =>
      'Kinakailangan ang petsa at oras ng panayam.';

  @override
  String get interviewFormCancel => 'Kanselahin';

  @override
  String get interviewFormCreate => 'Magdagdag ng panayam';

  @override
  String get interviewFormSave => 'I-save ang mga pagbabago';

  @override
  String get statusDialogTitle => 'Palitan ang katayuan';

  @override
  String get statusDialogNewStatus => 'Bagong katayuan';

  @override
  String get statusDialogChangedOn => 'Pinalitan noong';

  @override
  String get statusDialogChangedOnRequired =>
      'Kinakailangan ang petsa ng pagpapalit.';

  @override
  String get statusDialogCancel => 'Kanselahin';

  @override
  String get statusDialogSave => 'I-save';

  @override
  String get statusHistoryTitle => 'Kasaysayan ng katayuan';

  @override
  String get statusHistoryLoading => 'Nilo-load ang kasaysayan ng katayuan';

  @override
  String get statusHistoryLoadError =>
      'Hindi ma-load ang kasaysayan ng katayuan.';

  @override
  String get statusHistoryEmpty => 'Wala pang naitalang pagbabago ng katayuan.';

  @override
  String statusHistoryTransitionSemantics(
    String oldStatus,
    String newStatus,
    String date,
  ) {
    return 'Mula $oldStatus patungong $newStatus noong $date';
  }

  @override
  String get dashboardGreetingTitle => 'Maligayang pagbabalik!';

  @override
  String get dashboardGreetingSubtitle =>
      'Subaybayan at pamahalaan ang iyong mga aplikasyon sa trabaho.';

  @override
  String get dashboardSummaryAriaLabel => 'Buod ng aplikasyon';

  @override
  String get dashboardSummaryApplications => 'Mga Aplikasyon';

  @override
  String get dashboardSummaryInProgress => 'Kasalukuyang Pinoproseso';

  @override
  String get dashboardSummaryLoading => 'naglo-load';

  @override
  String get dashboardSummaryUnavailable => 'hindi available';

  @override
  String get dashboardQuickActionsTitle => 'Mga Mabilisang Aksyon';

  @override
  String get dashboardQuickActionAddTitle => 'Magdagdag ng Aplikasyon';

  @override
  String get dashboardQuickActionAddSubtitle =>
      'Magsubaybay ng bagong aplikasyon sa trabaho';

  @override
  String get dashboardMessageCreated =>
      'Matagumpay na naidagdag ang aplikasyon.';

  @override
  String get dashboardMessageCreateFailed => 'Hindi naidagdag ang aplikasyon.';

  @override
  String get dashboardUpcomingInterviewSectionLabel => 'Paparating na panayam';

  @override
  String get dashboardUpcomingInterviewHeading => 'Susunod na Panayam';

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
    return 'Susunod na panayam: $type sa $company';
  }

  @override
  String get calendarTitle => 'Kalendaryo';

  @override
  String get calendarLoading => 'Naglo-load…';

  @override
  String get calendarUnknown => 'Hindi alam';

  @override
  String get calendarToday => 'Ngayon';

  @override
  String get calendarPreviousMonth => 'Nakaraang buwan';

  @override
  String get calendarNextMonth => 'Susunod na buwan';

  @override
  String get calendarEventApplied => 'Naipasa';

  @override
  String get calendarEventInterview => 'Panayam';

  @override
  String calendarEventTitle(String kind, String company) {
    return '$kind · $company';
  }

  @override
  String calendarMoreEvents(int count) {
    return '+$count pa';
  }

  @override
  String get calendarDialogEmpty => 'Walang mga kaganapan sa araw na ito.';

  @override
  String calendarDialogInterviewPrimary(String type) {
    return '$type na Panayam';
  }

  @override
  String calendarDialogCompanyPosition(String company, String position) {
    return '$company — $position';
  }

  @override
  String get calendarDialogClose => 'Isara';

  @override
  String get calendarLoadError =>
      'Hindi mai-load ang mga kaganapan sa kalendaryo.';

  @override
  String get calendarDayNoEvents => 'walang kaganapan';

  @override
  String calendarDayEventCount(int count) {
    String _temp0 = intl.Intl.pluralLogic(
      count,
      locale: localeName,
      other: '$count kaganapan',
      one: '1 kaganapan',
    );
    return '$_temp0';
  }

  @override
  String calendarDaySemantics(String date, String eventSummary) {
    return '$date, $eventSummary';
  }

  @override
  String calendarDayTodaySemantics(String date, String eventSummary) {
    return '$date, Ngayon, $eventSummary';
  }

  @override
  String get apiServerOpenTooltip => 'Mga setting ng API server';

  @override
  String apiServerActiveChip(String url) {
    return 'Server: $url';
  }

  @override
  String apiServerActiveSemantics(String url) {
    return 'Aktibong custom na API server: $url. I-tap upang baguhin.';
  }

  @override
  String get apiServerDialogTitle => 'API Server';

  @override
  String get apiServerDialogDescription =>
      'Piliin ang API server kung saan kokonekta ang app na ito. Mananatiling naka-save ang setting hanggang baguhin o i-reset mo ito.';

  @override
  String get apiServerCurrentDefault =>
      'Kasalukuyang ginagamit: Default na server';

  @override
  String apiServerCurrentCustom(String url) {
    return 'Kasalukuyang ginagamit: $url';
  }

  @override
  String get apiServerUrlLabel => 'URL ng API server';

  @override
  String get apiServerUrlPlaceholder => 'https://api.example.com';

  @override
  String get apiServerUrlHelper =>
      'Gumamit ng HTTPS para sa mga remote na server. Pinapayagan ang HTTP para sa mga lokal na address (localhost, 127.0.0.1, 10.0.2.2).';

  @override
  String get apiServerClearUrlTooltip => 'Burahin ang URL';

  @override
  String get apiServerTestConnection => 'Subukan ang koneksyon';

  @override
  String get apiServerTestingConnection => 'Sinusubukan…';

  @override
  String get apiServerResetToDefault => 'I-reset sa default';

  @override
  String get apiServerCancel => 'Kanselahin';

  @override
  String get apiServerSave => 'I-save';

  @override
  String get apiServerErrorEmpty =>
      'Maglagay ng URL ng API server, o piliin ang I-reset sa default.';

  @override
  String get apiServerErrorTooLong =>
      'Ang URL ng API server ay dapat 512 character o mas kaunti.';

  @override
  String get apiServerErrorInvalidUrl =>
      'Maglagay ng wastong URL (halimbawa, https://api.example.com).';

  @override
  String get apiServerErrorInvalidProtocol =>
      'Mga https:// o lokal na http:// URL lamang ang sinusuportahan.';

  @override
  String get apiServerErrorInsecureHttp =>
      'Dapat gumamit ng HTTPS ang mga remote na API server. Pinapayagan lamang ang HTTP para sa mga lokal na address (localhost, 127.0.0.1, 10.0.2.2).';

  @override
  String get apiServerErrorCredentialsNotAllowed =>
      'Huwag magsama ng username o password sa URL ng server.';

  @override
  String get apiServerErrorQueryOrFragmentNotAllowed =>
      'Alisin ang mga query parameter at fragment sa URL ng server.';

  @override
  String get apiServerErrorPathNotAllowed =>
      'Ilagay lamang ang origin ng server (halimbawa, https://api.example.com), nang walang endpoint path.';

  @override
  String apiServerConnectionSuccess(String url) {
    return 'Nakakonekta sa $url.';
  }

  @override
  String get apiServerConnectionUnreachable =>
      'Hindi maabot ang server na ito. Suriin ang URL at koneksyon sa network.';

  @override
  String get apiServerConnectionTimeout =>
      'Nag-time out ang koneksyon. Tiyaking tumatakbo at naaabot ang server.';

  @override
  String get apiServerConnectionInvalidResponse =>
      'Sumagot ang server, ngunit hindi ito mukhang wastong Job App Tracker API.';

  @override
  String get settingsApiServerUrl => 'URL ng API Server';

  @override
  String get settingsCurrency => 'Salapi';

  @override
  String get settingsSelectCurrency => 'Pumili ng Salapi';

  @override
  String get settingsCurrencyUpdated => 'Na-update ang salapi.';

  @override
  String get settingsCurrencyUpdateFailed => 'Hindi na-update ang salapi.';

  @override
  String get settingsCurrencyLoadFailed =>
      'Hindi na-load ang salapi. I-tap upang subukan muli.';

  @override
  String get settingsPickerSearchPlaceholder => 'Maghanap…';

  @override
  String get settingsPickerSearchAriaLabel => 'Maghanap ng mga opsyon';

  @override
  String get settingsPickerNoResults => 'Walang resulta';

  @override
  String get settingsPickerCancel => 'Kanselahin';

  @override
  String get settingsDangerZoneHeading => 'Mapanganib na Bahagi';

  @override
  String get settingsDangerZoneDeleteAllData => 'Burahin ang Lahat ng Data';

  @override
  String get settingsDangerZoneDeleteAllDataDescription =>
      'Permanenteng buburahin ang iyong account, mga aplikasyon, at lahat ng kaugnay na data.';

  @override
  String get settingsDangerZoneDeleteConfirmTitle =>
      'Burahin ang Lahat ng Data?';

  @override
  String get settingsDangerZoneDeleteConfirmBody =>
      'Magpapadala kami ng link ng kumpirmasyon sa iyong email address. Ang pag-click sa link na iyon ay permanenteng magbubura ng iyong account at lahat ng kaugnay na data, kabilang ang mga aplikasyon, panayam, at mga setting.';

  @override
  String get settingsDangerZoneDeleteConfirmWarning =>
      'Hindi na maaaring bawiin ang pagkilos na ito.';

  @override
  String get settingsDangerZoneTooManyAttempts =>
      'Masyadong maraming pagsubok. Mangyaring maghintay bago subukang muli.';

  @override
  String get settingsDangerZoneCancel => 'Kanselahin';

  @override
  String get settingsDangerZoneSendingConfirmation => 'Ipinapadala…';

  @override
  String get settingsDangerZoneSendConfirmationEmail =>
      'Magpadala ng Email ng Kumpirmasyon';

  @override
  String get settingsDangerZoneVerificationEmailSent =>
      'Suriin ang iyong email upang kumpirmahin ang pagbura ng account.';

  @override
  String get settingsDangerZoneDeleteFailed =>
      'Hindi naipadala ang email ng kumpirmasyon para sa pagbura ng account.';

  @override
  String get settingsDangerZoneReauthRequired =>
      'Para sa iyong seguridad, pakikumpirma na ikaw ito sa pamamagitan ng pag-sign in muli gamit ang Google. Babalik ka rito upang tapusin ang kahilingan.';

  @override
  String get settingsDangerZoneReauthenticate => 'I-verify gamit ang Google';

  @override
  String get settingsDangerZoneReauthFailed =>
      'Hindi masimulan ang pag-verify gamit ang Google. Pakisubukan muli.';

  @override
  String get salaryPeriodHourly => 'Orasan';

  @override
  String get salaryPeriodDaily => 'Arawan';

  @override
  String get salaryPeriodMonthly => 'Buwanan';

  @override
  String get salaryPeriodAnnual => 'Taunan';

  @override
  String get salaryPeriodShortHourly => '/ oras';

  @override
  String get salaryPeriodShortDaily => '/ araw';

  @override
  String get salaryPeriodShortMonthly => '/ buwan';

  @override
  String get salaryPeriodShortAnnual => '/ taon';

  @override
  String get applicationFormSalaryPeriod => 'Dalas ng sahod';

  @override
  String get applicationFormErrorSalaryDecimals =>
      'Gumamit ng hanggang 2 decimal place.';

  @override
  String applicationDetailSalaryNormalized(String range) {
    return '≈ $range';
  }

  @override
  String get settingsSalaryPeriod => 'Default na dalas ng sahod';

  @override
  String get settingsSelectSalaryPeriod =>
      'Pumili ng Default na Dalas ng Sahod';

  @override
  String get settingsSalaryPeriodUpdated =>
      'Na-update ang default na dalas ng sahod.';

  @override
  String get settingsSalaryPeriodUpdateFailed =>
      'Hindi na-update ang default na dalas ng sahod.';

  @override
  String get settingsSalaryPeriodLoadFailed =>
      'Hindi na-load ang dalas ng sahod. I-tap upang subukan muli.';
}
