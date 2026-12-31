// ignore: unused_import
import 'package:intl/intl.dart' as intl;

import 'app_localizations.dart';

// ignore_for_file: type=lint

/// The translations for Korean (`ko`).
class AppLocalizationsKo extends AppLocalizations {
  AppLocalizationsKo([String locale = 'ko']) : super(locale);

  @override
  String get appName => 'Job App Tracker';

  @override
  String get appShortName => 'Job Tracker';

  @override
  String get appDescription => '모든 지원 내역, 면접, 후속 조치를 한곳에서 관리하세요.';

  @override
  String get navDashboard => '대시보드';

  @override
  String get navApplications => '지원 내역';

  @override
  String get navCalendar => '캘린더';

  @override
  String get navSettings => '설정';

  @override
  String get languageLabel => '언어';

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
  String get sessionSignOut => '로그아웃';

  @override
  String get sessionSigningOut => '로그아웃 중…';

  @override
  String get statusLoading => '불러오는 중…';

  @override
  String get loginSubtitle => '로그인하여 취업 지원 내역을 관리하세요';

  @override
  String get loginContinueWithGoogle => 'Google로 계속하기';

  @override
  String get loginSubmitting => 'Google로 이동 중…';

  @override
  String get loginGoogleHint => 'Google 계정으로 로그인하거나 자동으로 계정을 생성합니다.';

  @override
  String get loginAccountDeleted => '계정과 관련된 모든 데이터가 영구적으로 삭제되었습니다.';

  @override
  String get loginErrorUnexpected => '예기치 않은 오류가 발생했습니다. 다시 시도해 주세요.';

  @override
  String get authErrorCancelled => 'Google 로그인이 취소되었습니다. 다시 시도해 주세요.';

  @override
  String get authErrorSessionExpired => '로그인 세션이 만료되었습니다. 다시 시도해 주세요.';

  @override
  String get authErrorAccountLink => 'Google 계정을 연결할 수 없습니다. 다시 시도해 주세요.';

  @override
  String get authErrorUserInfo => 'Google 프로필 정보를 가져올 수 없습니다. 다시 시도해 주세요.';

  @override
  String get authErrorSessionInvalid => '세션이 만료되었습니다. 다시 로그인해 주세요.';

  @override
  String get authErrorValidation => '입력 내용을 확인한 후 다시 시도해 주세요.';

  @override
  String get authErrorRateLimit => '시도 횟수가 너무 많습니다. 잠시 후 다시 시도해 주세요.';

  @override
  String get authErrorNetwork =>
      'API 서버에 연결할 수 없습니다. 인터넷 연결과 API 서버 설정을 확인한 후 다시 시도해 주세요.';

  @override
  String get authErrorInvalidApiServer =>
      '설정된 서버는 유효한 Job App Tracker API가 아닙니다. API 서버 설정을 확인한 후 다시 시도해 주세요.';

  @override
  String get offlineBannerMessage => '오프라인 상태입니다. 인터넷 연결을 확인해 주세요.';

  @override
  String get onlineBannerRestored => '다시 온라인 상태입니다';

  @override
  String get retryAction => '다시 시도';

  @override
  String get comingSoonPlaceholder => '출시 예정';

  @override
  String signedInAs(String email) {
    return '$email(으)로 로그인됨';
  }

  @override
  String get applicationsTitle => '지원 내역';

  @override
  String get applicationsSearchPlaceholder => '회사명 또는 직무 검색…';

  @override
  String get applicationsSearchAriaLabel => '지원 내역 검색';

  @override
  String get applicationsSearchClear => '검색어 지우기';

  @override
  String get applicationsFiltersTitle => '필터';

  @override
  String get applicationsFiltersOpen => '필터 열기';

  @override
  String applicationsFiltersOpenWithCount(int count) {
    return '필터 열기 ($count개 적용됨)';
  }

  @override
  String get applicationsFiltersStatus => '상태';

  @override
  String get applicationsFiltersIncludeDeleted => '삭제된 지원 내역 포함';

  @override
  String get applicationsFiltersApply => '필터 적용';

  @override
  String get applicationsFiltersClearAll => '모든 필터 지우기';

  @override
  String get statusDraft => '초안';

  @override
  String get statusApplied => '지원 완료';

  @override
  String get statusScreening => '서류 검토';

  @override
  String get statusInterview => '면접';

  @override
  String get statusTechnicalInterview => '기술 면접';

  @override
  String get statusFinalInterview => '최종 면접';

  @override
  String get statusOffer => '오퍼';

  @override
  String get statusAccepted => '수락';

  @override
  String get statusRejected => '불합격';

  @override
  String get statusWithdrawn => '지원 철회';

  @override
  String get employmentFullTime => '정규직';

  @override
  String get employmentPartTime => '파트타임';

  @override
  String get employmentContract => '계약직';

  @override
  String get employmentInternship => '인턴십';

  @override
  String get employmentTemporary => '임시직';

  @override
  String get employmentFreelance => '프리랜서';

  @override
  String get workplaceRemote => '원격';

  @override
  String get workplaceHybrid => '하이브리드';

  @override
  String get workplaceOnsite => '출근';

  @override
  String applicationCardView(String company) {
    return '$company 상세 정보 보기';
  }

  @override
  String applicationCardAppliedOn(String date) {
    return '지원일: $date';
  }

  @override
  String applicationCardCreatedOn(String date) {
    return '생성일: $date';
  }

  @override
  String applicationCardDeletedOn(String date) {
    return '삭제일: $date';
  }

  @override
  String applicationCardEdit(String company) {
    return '$company 지원 내역 수정';
  }

  @override
  String applicationCardDelete(String company) {
    return '$company 지원 내역 삭제';
  }

  @override
  String applicationCardRestore(String company) {
    return '$company 지원 내역 복원';
  }

  @override
  String applicationCardPermanentDelete(String company) {
    return '$company 지원 내역 영구 삭제';
  }

  @override
  String get applicationsLoading => '지원 내역을 불러오는 중';

  @override
  String get applicationsLoadError => '지원 내역을 불러오지 못했습니다.';

  @override
  String get applicationsLoadMoreError => '지원 내역을 더 불러오지 못했습니다.';

  @override
  String get applicationsRefreshError => '지원 내역을 새로고침하지 못했습니다. 다시 시도해 주세요.';

  @override
  String get applicationsLoadMore => '더 보기';

  @override
  String get applicationsLoadingMore => '더 불러오는 중…';

  @override
  String applicationsShowingCount(int shown, int total) {
    return '총 $total개 중 $shown개 표시';
  }

  @override
  String get applicationsRetry => '다시 시도';

  @override
  String get applicationsEmpty => '아직 지원 내역이 없습니다.';

  @override
  String get applicationsEmptyDeleted => '삭제된 지원 내역이 없습니다.';

  @override
  String get applicationsEmptyFiltered => '조건에 맞는 지원 내역이 없습니다.';

  @override
  String get applicationsEmptyFilteredHint => '필터를 조정하거나 초기화해 보세요.';

  @override
  String get applicationsEmptyHint => '+ 버튼을 탭하여 첫 지원 내역을 추가하세요.';

  @override
  String get applicationsFabLabel => '지원 내역 추가';

  @override
  String get applicationFormCreateTitle => '새 지원 내역';

  @override
  String get applicationFormEditTitle => '지원 내역 수정';

  @override
  String get applicationFormStepBasics => '기본 정보';

  @override
  String get applicationFormStepDetails => '상세 정보';

  @override
  String get applicationFormStepHintBasics => '1단계 — 기본 정보';

  @override
  String get applicationFormStepHintDetails => '2단계 — 상세 정보';

  @override
  String get applicationFormCompanyName => '회사명';

  @override
  String get applicationFormCompanyNamePlaceholder => '예: Google';

  @override
  String get applicationFormPositionTitle => '직무명';

  @override
  String get applicationFormPositionTitlePlaceholder => '예: 소프트웨어 엔지니어';

  @override
  String get applicationFormEmploymentType => '고용 형태';

  @override
  String get applicationFormWorkplaceType => '근무 형태';

  @override
  String get applicationFormNone => '없음';

  @override
  String get applicationFormLocation => '근무지';

  @override
  String get applicationFormLocationPlaceholder => '도시, 국가';

  @override
  String get applicationFormWebsite => '회사 웹사이트';

  @override
  String get applicationFormWebsitePlaceholder => 'https://example.com';

  @override
  String get applicationFormSalaryMin => '최소 연봉';

  @override
  String get applicationFormSalaryMax => '최대 연봉';

  @override
  String get applicationFormCurrency => '통화';

  @override
  String get applicationFormNotes => '메모';

  @override
  String get applicationFormBack => '이전';

  @override
  String get applicationFormCancel => '취소';

  @override
  String get applicationFormNext => '다음';

  @override
  String get applicationFormSave => '저장';

  @override
  String get applicationFormCreate => '생성';

  @override
  String get applicationFormErrorCompanyName => '회사명을 입력해 주세요.';

  @override
  String get applicationFormErrorPositionTitle => '직무명을 입력해 주세요.';

  @override
  String get applicationFormErrorWebsite =>
      'http:// 또는 https://로 시작하는 유효한 URL을 입력해 주세요.';

  @override
  String get applicationFormErrorSalaryNumber => '정수를 입력해 주세요.';

  @override
  String get applicationFormErrorSalaryNegative => '연봉은 0 이상이어야 합니다.';

  @override
  String get applicationFormErrorSalaryMaxValue => '연봉 값이 너무 큽니다.';

  @override
  String get applicationFormErrorSalaryRange => '최대 연봉은 최소 연봉 이상이어야 합니다.';

  @override
  String get applicationDeleteTitle => '지원 내역을 삭제할까요?';

  @override
  String get applicationPermanentDeleteTitle => '지원 내역을 영구 삭제할까요?';

  @override
  String applicationDeleteBody(String company) {
    return '\"$company\" 지원 내역을 삭제하시겠습니까? 나중에 복원할 수 있습니다.';
  }

  @override
  String applicationPermanentDeleteBody(String company) {
    return '\"$company\" 지원 내역이 영구적으로 삭제됩니다. 이 작업은 되돌릴 수 없습니다.';
  }

  @override
  String get applicationDeleteCancel => '취소';

  @override
  String get applicationDeleteConfirm => '삭제';

  @override
  String get applicationPermanentDeleteConfirm => '영구 삭제';

  @override
  String get applicationMessageCreated => '지원 내역이 생성되었습니다.';

  @override
  String get applicationMessageCreateFailed => '지원 내역을 생성하지 못했습니다.';

  @override
  String get applicationMessageUpdated => '지원 내역이 수정되었습니다.';

  @override
  String get applicationMessageUpdateFailed => '지원 내역을 수정하지 못했습니다.';

  @override
  String get applicationMessageDeleted => '지원 내역이 삭제되었습니다.';

  @override
  String get applicationMessageDeleteFailed => '지원 내역을 삭제하지 못했습니다.';

  @override
  String get applicationMessageRestored => '지원 내역이 복원되었습니다.';

  @override
  String get applicationMessageRestoreFailed => '지원 내역을 복원하지 못했습니다.';

  @override
  String get applicationMessagePermanentDeleted => '지원 내역이 영구 삭제되었습니다.';

  @override
  String get applicationMessagePermanentDeleteFailed => '지원 내역을 영구 삭제하지 못했습니다.';

  @override
  String get applicationErrorNetwork =>
      '오프라인 상태이거나 서버에 연결할 수 없습니다. 연결을 확인하고 다시 시도해 주세요.';

  @override
  String get applicationErrorRateLimit => '요청이 너무 많습니다. 잠시 후 다시 시도해 주세요.';

  @override
  String get applicationErrorUnauthorized => '세션이 만료되었습니다. 다시 로그인해 주세요.';

  @override
  String get applicationErrorValidation => '표시된 항목을 확인한 후 다시 시도해 주세요.';

  @override
  String get applicationErrorUnexpected => '문제가 발생했습니다. 다시 시도해 주세요.';

  @override
  String get applicationDetailTitle => '지원 상세 정보';

  @override
  String get applicationDetailBack => '지원 내역으로 돌아가기';

  @override
  String get applicationDetailLoading => '지원 정보 불러오는 중';

  @override
  String get applicationDetailLoadError => '지원 정보를 불러오지 못했습니다.';

  @override
  String get applicationDetailLoadErrorHint => '연결 상태를 확인하고 다시 시도해 주세요.';

  @override
  String get applicationDetailRetry => '다시 시도';

  @override
  String get applicationDetailDeletedBanner =>
      '이 지원 내역은 삭제되었습니다. 계속 추적하려면 복원해 주세요.';

  @override
  String get applicationDetailApplied => '지원일';

  @override
  String get applicationDetailCreated => '생성일';

  @override
  String get applicationDetailLocation => '위치';

  @override
  String get applicationDetailWebsite => '웹사이트';

  @override
  String get applicationDetailWebsiteOpenError => '웹사이트 링크를 열 수 없습니다.';

  @override
  String get applicationDetailSalary => '연봉';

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
    return '$currency 최대 $max';
  }

  @override
  String get applicationDetailNotes => '메모';

  @override
  String get applicationDetailEdit => '지원 수정';

  @override
  String get applicationDetailDelete => '지원 삭제';

  @override
  String get applicationDetailRestore => '지원 복원';

  @override
  String get applicationDetailPermanentDelete => '영구 삭제';

  @override
  String get applicationDetailChangeStatus => '상태 변경';

  @override
  String get applicationMessageStatusUpdated => '상태가 업데이트되었습니다.';

  @override
  String get applicationMessageStatusUpdateFailed => '상태를 업데이트하지 못했습니다.';

  @override
  String get applicationMessageInterviewCreated => '면접이 추가되었습니다.';

  @override
  String get applicationMessageInterviewCreateFailed => '면접을 추가하지 못했습니다.';

  @override
  String get applicationMessageInterviewUpdated => '면접이 수정되었습니다.';

  @override
  String get applicationMessageInterviewUpdateFailed => '면접을 수정하지 못했습니다.';

  @override
  String get applicationMessageInterviewDeleted => '면접이 삭제되었습니다.';

  @override
  String get applicationMessageInterviewDeleteFailed => '면접을 삭제하지 못했습니다.';

  @override
  String get interviewsTitle => '면접';

  @override
  String get interviewsAdd => '추가';

  @override
  String get interviewsAddInterview => '면접 추가';

  @override
  String get interviewsCardCaption => '면접';

  @override
  String get interviewsLoading => '면접 불러오는 중';

  @override
  String get interviewsLoadError => '면접을 불러오지 못했습니다.';

  @override
  String get interviewsEmpty => '아직 면접이 없습니다';

  @override
  String get interviewsEdit => '면접 수정';

  @override
  String interviewsEditLabel(String type) {
    return '$type 면접 수정';
  }

  @override
  String get interviewsDelete => '면접 삭제';

  @override
  String interviewsDeleteLabel(String type) {
    return '$type 면접 삭제';
  }

  @override
  String interviewsScheduledAt(String date, String timezone) {
    return '$date ($timezone)';
  }

  @override
  String get interviewTypeScreening => '서류/스크리닝';

  @override
  String get interviewTypePhone => '전화';

  @override
  String get interviewTypeTechnical => '기술';

  @override
  String get interviewTypeFinal => '최종';

  @override
  String get interviewTypeHr => 'HR';

  @override
  String get interviewTypeOther => '기타';

  @override
  String get interviewFormCreateTitle => '면접 추가';

  @override
  String get interviewFormEditTitle => '면접 수정';

  @override
  String get interviewFormType => '면접 유형';

  @override
  String get interviewFormScheduledDate => '날짜';

  @override
  String get interviewFormScheduledTime => '시간';

  @override
  String get interviewFormSelectDate => '날짜 선택';

  @override
  String get interviewFormSelectTime => '시간 선택';

  @override
  String get interviewFormTimezone => '시간대';

  @override
  String get interviewFormLocation => '장소';

  @override
  String get interviewFormLocationPlaceholder => '예: Google Meet, Teams, 대면';

  @override
  String get interviewFormNotes => '메모';

  @override
  String get interviewFormNotesPlaceholder => '준비 메모…';

  @override
  String get interviewFormScheduledAtRequired => '예정 날짜와 시간은 필수입니다.';

  @override
  String get interviewFormCancel => '취소';

  @override
  String get interviewFormCreate => '면접 추가';

  @override
  String get interviewFormSave => '변경 사항 저장';

  @override
  String get statusDialogTitle => '상태 변경';

  @override
  String get statusDialogNewStatus => '새 상태';

  @override
  String get statusDialogChangedOn => '변경일';

  @override
  String get statusDialogChangedOnRequired => '변경일은 필수입니다.';

  @override
  String get statusDialogCancel => '취소';

  @override
  String get statusDialogSave => '저장';

  @override
  String get statusHistoryTitle => '상태 이력';

  @override
  String get statusHistoryLoading => '상태 이력 불러오는 중';

  @override
  String get statusHistoryLoadError => '상태 이력을 불러오지 못했습니다.';

  @override
  String get statusHistoryEmpty => '기록된 상태 변경이 아직 없습니다.';

  @override
  String statusHistoryTransitionSemantics(
    String oldStatus,
    String newStatus,
    String date,
  ) {
    return '$date에 $oldStatus에서 $newStatus(으)로 변경';
  }

  @override
  String get dashboardGreetingTitle => '다시 오신 것을 환영합니다!';

  @override
  String get dashboardGreetingSubtitle => '취업 지원 현황을 추적하고 관리하세요.';

  @override
  String get dashboardSummaryAriaLabel => '지원 현황 요약';

  @override
  String get dashboardSummaryApplications => '지원 내역';

  @override
  String get dashboardSummaryInProgress => '진행 중';

  @override
  String get dashboardSummaryLoading => '불러오는 중';

  @override
  String get dashboardSummaryUnavailable => '사용 불가';

  @override
  String get dashboardQuickActionsTitle => '빠른 작업';

  @override
  String get dashboardQuickActionAddTitle => '지원 추가';

  @override
  String get dashboardQuickActionAddSubtitle => '새 취업 지원을 기록하세요';

  @override
  String get dashboardMessageCreated => '지원이 추가되었습니다.';

  @override
  String get dashboardMessageCreateFailed => '지원을 추가하지 못했습니다.';

  @override
  String get dashboardUpcomingInterviewSectionLabel => '예정된 면접';

  @override
  String get dashboardUpcomingInterviewHeading => '다음 면접';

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
    return '다음 면접: $company $type';
  }

  @override
  String get calendarTitle => '캘린더';

  @override
  String get calendarLoading => '불러오는 중…';

  @override
  String get calendarUnknown => '알 수 없음';

  @override
  String get calendarToday => '오늘';

  @override
  String get calendarPreviousMonth => '이전 달';

  @override
  String get calendarNextMonth => '다음 달';

  @override
  String get calendarEventApplied => '지원 완료';

  @override
  String get calendarEventInterview => '면접';

  @override
  String calendarEventTitle(String kind, String company) {
    return '$kind · $company';
  }

  @override
  String calendarMoreEvents(int count) {
    return '+$count개 더보기';
  }

  @override
  String get calendarDialogEmpty => '이 날에는 일정이 없습니다.';

  @override
  String calendarDialogInterviewPrimary(String type) {
    return '$type 면접';
  }

  @override
  String calendarDialogCompanyPosition(String company, String position) {
    return '$company — $position';
  }

  @override
  String get calendarDialogClose => '닫기';

  @override
  String get calendarLoadError => '캘린더 일정을 불러오지 못했습니다.';

  @override
  String get calendarDayNoEvents => '일정 없음';

  @override
  String calendarDayEventCount(int count) {
    String _temp0 = intl.Intl.pluralLogic(
      count,
      locale: localeName,
      other: '일정 $count개',
    );
    return '$_temp0';
  }

  @override
  String calendarDaySemantics(String date, String eventSummary) {
    return '$date, $eventSummary';
  }

  @override
  String calendarDayTodaySemantics(String date, String eventSummary) {
    return '$date, 오늘, $eventSummary';
  }

  @override
  String get apiServerOpenTooltip => 'API 서버 설정';

  @override
  String apiServerActiveChip(String url) {
    return '서버: $url';
  }

  @override
  String apiServerActiveSemantics(String url) {
    return '사용 중인 사용자 지정 API 서버: $url. 변경하려면 탭하세요.';
  }

  @override
  String get apiServerDialogTitle => 'API 서버';

  @override
  String get apiServerDialogDescription =>
      '앱이 연결할 API 서버를 선택하세요. 설정은 변경하거나 초기화할 때까지 유지됩니다.';

  @override
  String get apiServerCurrentDefault => '현재 사용 중: 기본 서버';

  @override
  String apiServerCurrentCustom(String url) {
    return '현재 사용 중: $url';
  }

  @override
  String get apiServerUrlLabel => 'API 서버 URL';

  @override
  String get apiServerUrlPlaceholder => 'https://api.example.com';

  @override
  String get apiServerUrlHelper =>
      '원격 서버에는 HTTPS를 사용하세요. HTTP는 로컬 주소(localhost, 127.0.0.1, 10.0.2.2)에서만 허용됩니다.';

  @override
  String get apiServerClearUrlTooltip => 'URL 지우기';

  @override
  String get apiServerTestConnection => '연결 테스트';

  @override
  String get apiServerTestingConnection => '테스트 중…';

  @override
  String get apiServerResetToDefault => '기본값으로 재설정';

  @override
  String get apiServerCancel => '취소';

  @override
  String get apiServerSave => '저장';

  @override
  String get apiServerErrorEmpty => 'API 서버 URL을 입력하거나 기본값으로 재설정을 선택하세요.';

  @override
  String get apiServerErrorTooLong => 'API 서버 URL은 512자 이하로 입력해 주세요.';

  @override
  String get apiServerErrorInvalidUrl =>
      '유효한 URL을 입력해 주세요(예: https://api.example.com).';

  @override
  String get apiServerErrorInvalidProtocol =>
      'https:// 또는 로컬 http:// URL만 지원됩니다.';

  @override
  String get apiServerErrorInsecureHttp =>
      '원격 API 서버는 HTTPS를 사용해야 합니다. HTTP는 로컬 주소(localhost, 127.0.0.1, 10.0.2.2)에서만 허용됩니다.';

  @override
  String get apiServerErrorCredentialsNotAllowed =>
      '서버 URL에 사용자 이름이나 비밀번호를 포함하지 마세요.';

  @override
  String get apiServerErrorQueryOrFragmentNotAllowed =>
      '서버 URL에서 쿼리 매개변수와 프래그먼트를 제거해 주세요.';

  @override
  String get apiServerErrorPathNotAllowed =>
      '엔드포인트 경로 없이 서버 오리진만 입력해 주세요(예: https://api.example.com).';

  @override
  String apiServerConnectionSuccess(String url) {
    return '$url에 연결되었습니다.';
  }

  @override
  String get apiServerConnectionUnreachable =>
      '이 서버에 연결할 수 없습니다. URL과 네트워크 연결을 확인해 주세요.';

  @override
  String get apiServerConnectionTimeout =>
      '연결 시간이 초과되었습니다. 서버가 실행 중이고 접근 가능한지 확인해 주세요.';

  @override
  String get apiServerConnectionInvalidResponse =>
      '서버가 응답했지만 유효한 Job App Tracker API가 아닌 것 같습니다.';

  @override
  String get settingsApiServerUrl => 'API 서버 URL';

  @override
  String get settingsCurrency => '통화';

  @override
  String get settingsSelectCurrency => '통화 선택';

  @override
  String get settingsCurrencyUpdated => '통화가 업데이트되었습니다.';

  @override
  String get settingsCurrencyUpdateFailed => '통화 업데이트에 실패했습니다.';

  @override
  String get settingsCurrencyLoadFailed => '통화를 불러오지 못했습니다. 탭하여 다시 시도하세요.';

  @override
  String get settingsPickerSearchPlaceholder => '검색…';

  @override
  String get settingsPickerSearchAriaLabel => '옵션 검색';

  @override
  String get settingsPickerNoResults => '결과 없음';

  @override
  String get settingsPickerCancel => '취소';

  @override
  String get settingsDangerZoneHeading => '위험 구역';

  @override
  String get settingsDangerZoneDeleteAllData => '모든 데이터 삭제';

  @override
  String get settingsDangerZoneDeleteAllDataDescription =>
      '계정, 지원 내역 및 모든 관련 데이터를 영구적으로 삭제합니다.';

  @override
  String get settingsDangerZoneDeleteConfirmTitle => '모든 데이터를 삭제하시겠습니까?';

  @override
  String get settingsDangerZoneDeleteConfirmBody =>
      '이메일 주소로 확인 링크를 보내드립니다. 해당 링크를 클릭하면 계정과 지원 내역, 면접, 설정을 포함한 모든 관련 데이터가 영구적으로 삭제됩니다.';

  @override
  String get settingsDangerZoneDeleteConfirmWarning => '이 작업은 되돌릴 수 없습니다.';

  @override
  String get settingsDangerZoneTooManyAttempts =>
      '시도 횟수가 너무 많습니다. 잠시 후 다시 시도해 주세요.';

  @override
  String get settingsDangerZoneCancel => '취소';

  @override
  String get settingsDangerZoneSendingConfirmation => '전송 중…';

  @override
  String get settingsDangerZoneSendConfirmationEmail => '확인 이메일 보내기';

  @override
  String get settingsDangerZoneVerificationEmailSent =>
      '계정 삭제를 확인하려면 이메일을 확인해 주세요.';

  @override
  String get settingsDangerZoneDeleteFailed => '계정 삭제 확인 이메일을 보내지 못했습니다.';

  @override
  String get settingsDangerZoneReauthRequired =>
      '보안을 위해 Google로 다시 로그인하여 본인임을 확인해 주세요. 확인 후 이 화면으로 돌아와 요청을 완료할 수 있습니다.';

  @override
  String get settingsDangerZoneReauthenticate => 'Google로 확인';

  @override
  String get settingsDangerZoneReauthFailed =>
      'Google 인증을 시작할 수 없습니다. 다시 시도해 주세요.';

  @override
  String get salaryPeriodHourly => '시급';

  @override
  String get salaryPeriodDaily => '일급';

  @override
  String get salaryPeriodMonthly => '월급';

  @override
  String get salaryPeriodAnnual => '연봉';

  @override
  String get salaryPeriodShortHourly => '/ 시간';

  @override
  String get salaryPeriodShortDaily => '/ 일';

  @override
  String get salaryPeriodShortMonthly => '/ 월';

  @override
  String get salaryPeriodShortAnnual => '/ 년';

  @override
  String get applicationFormSalaryPeriod => '급여 기준';

  @override
  String get applicationFormErrorSalaryDecimals => '소수점 둘째 자리까지 입력하세요.';

  @override
  String applicationDetailSalaryNormalized(String range) {
    return '≈ $range';
  }

  @override
  String get settingsSalaryPeriod => '기본 급여 기준';

  @override
  String get settingsSelectSalaryPeriod => '기본 급여 기준 선택';

  @override
  String get settingsSalaryPeriodUpdated => '기본 급여 기준이 업데이트되었습니다.';

  @override
  String get settingsSalaryPeriodUpdateFailed => '기본 급여 기준 업데이트에 실패했습니다.';

  @override
  String get settingsSalaryPeriodLoadFailed =>
      '기본 급여 기준을 불러오지 못했습니다. 탭하여 다시 시도하세요.';
}
