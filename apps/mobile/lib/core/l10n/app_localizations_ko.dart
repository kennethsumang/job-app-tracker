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
  String get authErrorNetwork => '서버에 연결할 수 없습니다. 인터넷 연결을 확인한 후 다시 시도해 주세요.';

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
  String get applicationDetailComingSoon =>
      '상세 지원 정보, 상태 이력 및 면접 일정 기능이 곧 제공될 예정입니다.';
}
