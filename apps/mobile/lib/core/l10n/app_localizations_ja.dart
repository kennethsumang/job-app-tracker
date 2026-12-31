// ignore: unused_import
import 'package:intl/intl.dart' as intl;

import 'app_localizations.dart';

// ignore_for_file: type=lint

/// The translations for Japanese (`ja`).
class AppLocalizationsJa extends AppLocalizations {
  AppLocalizationsJa([String locale = 'ja']) : super(locale);

  @override
  String get appName => 'Job App Tracker';

  @override
  String get appShortName => 'Job Tracker';

  @override
  String get appDescription => '応募・面接・フォローアップをすべて一か所で管理。';

  @override
  String get navDashboard => 'ダッシュボード';

  @override
  String get navApplications => '応募一覧';

  @override
  String get navCalendar => 'カレンダー';

  @override
  String get navSettings => '設定';

  @override
  String get languageLabel => '言語';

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
  String get sessionSignOut => 'サインアウト';

  @override
  String get sessionSigningOut => 'サインアウト中…';

  @override
  String get statusLoading => '読み込み中…';

  @override
  String get loginSubtitle => 'サインインして応募状況を管理しましょう';

  @override
  String get loginContinueWithGoogle => 'Googleで続行';

  @override
  String get loginSubmitting => 'Googleへ移動中…';

  @override
  String get loginGoogleHint => 'Googleアカウントでサインイン、または自動でアカウントを作成します。';

  @override
  String get loginAccountDeleted => 'アカウントと関連するすべてのデータが完全に削除されました。';

  @override
  String get loginErrorUnexpected => '予期しないエラーが発生しました。もう一度お試しください。';

  @override
  String get authErrorCancelled => 'Googleサインインがキャンセルされました。もう一度お試しください。';

  @override
  String get authErrorSessionExpired => 'サインインセッションの有効期限が切れました。もう一度お試しください。';

  @override
  String get authErrorAccountLink => 'Googleアカウントを連携できませんでした。もう一度お試しください。';

  @override
  String get authErrorUserInfo => 'Googleプロフィールを取得できませんでした。もう一度お試しください。';

  @override
  String get authErrorSessionInvalid => 'セッションの有効期限が切れました。再度サインインしてください。';

  @override
  String get authErrorValidation => '入力内容をご確認のうえ、もう一度お試しください。';

  @override
  String get authErrorRateLimit => '試行回数が多すぎます。しばらくしてからもう一度お試しください。';

  @override
  String get authErrorNetwork =>
      'APIサーバーに接続できませんでした。インターネット接続とAPIサーバー設定をご確認のうえ、もう一度お試しください。';

  @override
  String get authErrorInvalidApiServer =>
      '設定されたサーバーは有効なJob App Tracker APIではありません。APIサーバー設定をご確認のうえ、もう一度お試しください。';

  @override
  String get offlineBannerMessage => 'オフラインです。インターネット接続を確認してください。';

  @override
  String get onlineBannerRestored => 'オンラインに復帰しました';

  @override
  String get retryAction => '再試行';

  @override
  String get comingSoonPlaceholder => '近日公開';

  @override
  String signedInAs(String email) {
    return '$email としてサインイン中';
  }

  @override
  String get applicationsTitle => '応募一覧';

  @override
  String get applicationsSearchPlaceholder => '企業名や職種で検索…';

  @override
  String get applicationsSearchAriaLabel => '応募を検索';

  @override
  String get applicationsSearchClear => '検索をクリア';

  @override
  String get applicationsFiltersTitle => 'フィルター';

  @override
  String get applicationsFiltersOpen => 'フィルターを開く';

  @override
  String applicationsFiltersOpenWithCount(int count) {
    return 'フィルターを開く（$count件適用中）';
  }

  @override
  String get applicationsFiltersStatus => 'ステータス';

  @override
  String get applicationsFiltersIncludeDeleted => '削除済みの応募を含める';

  @override
  String get applicationsFiltersApply => 'フィルターを適用';

  @override
  String get applicationsFiltersClearAll => 'すべてのフィルターをクリア';

  @override
  String get statusDraft => '下書き';

  @override
  String get statusApplied => '応募済み';

  @override
  String get statusScreening => '書類選考';

  @override
  String get statusInterview => '面接';

  @override
  String get statusTechnicalInterview => '技術面接';

  @override
  String get statusFinalInterview => '最終面接';

  @override
  String get statusOffer => '内定';

  @override
  String get statusAccepted => '承諾';

  @override
  String get statusRejected => '不採用';

  @override
  String get statusWithdrawn => '辞退';

  @override
  String get employmentFullTime => '正社員';

  @override
  String get employmentPartTime => 'パート・アルバイト';

  @override
  String get employmentContract => '契約社員';

  @override
  String get employmentInternship => 'インターンシップ';

  @override
  String get employmentTemporary => '派遣';

  @override
  String get employmentFreelance => 'フリーランス';

  @override
  String get workplaceRemote => 'リモート';

  @override
  String get workplaceHybrid => 'ハイブリッド';

  @override
  String get workplaceOnsite => '出社';

  @override
  String applicationCardView(String company) {
    return '$company の詳細を表示';
  }

  @override
  String applicationCardAppliedOn(String date) {
    return '応募日: $date';
  }

  @override
  String applicationCardCreatedOn(String date) {
    return '作成日: $date';
  }

  @override
  String applicationCardDeletedOn(String date) {
    return '削除日: $date';
  }

  @override
  String applicationCardEdit(String company) {
    return '$company の応募を編集';
  }

  @override
  String applicationCardDelete(String company) {
    return '$company の応募を削除';
  }

  @override
  String applicationCardRestore(String company) {
    return '$company の応募を復元';
  }

  @override
  String applicationCardPermanentDelete(String company) {
    return '$company の応募を完全に削除';
  }

  @override
  String get applicationsLoading => '応募を読み込み中';

  @override
  String get applicationsLoadError => '応募の読み込みに失敗しました。';

  @override
  String get applicationsLoadMoreError => '追加の応募を読み込めませんでした。';

  @override
  String get applicationsRefreshError => '応募を更新できませんでした。もう一度お試しください。';

  @override
  String get applicationsLoadMore => 'もっと読み込む';

  @override
  String get applicationsLoadingMore => 'さらに読み込み中…';

  @override
  String applicationsShowingCount(int shown, int total) {
    return '$total件中 $shown件を表示';
  }

  @override
  String get applicationsRetry => 'もう一度試す';

  @override
  String get applicationsEmpty => 'まだ応募がありません。';

  @override
  String get applicationsEmptyDeleted => '削除済みの応募は見つかりませんでした。';

  @override
  String get applicationsEmptyFiltered => '条件に一致する応募が見つかりませんでした。';

  @override
  String get applicationsEmptyFilteredHint => 'フィルターを変更するかクリアしてみてください。';

  @override
  String get applicationsEmptyHint => '＋ボタンをタップして最初の応募を追加しましょう。';

  @override
  String get applicationsFabLabel => '応募を追加';

  @override
  String get applicationFormCreateTitle => '新規応募';

  @override
  String get applicationFormEditTitle => '応募を編集';

  @override
  String get applicationFormStepBasics => '基本情報';

  @override
  String get applicationFormStepDetails => '詳細';

  @override
  String get applicationFormStepHintBasics => 'ステップ1 — 基本情報';

  @override
  String get applicationFormStepHintDetails => 'ステップ2 — 詳細';

  @override
  String get applicationFormCompanyName => '企業名';

  @override
  String get applicationFormCompanyNamePlaceholder => '例: Google';

  @override
  String get applicationFormPositionTitle => '職種';

  @override
  String get applicationFormPositionTitlePlaceholder => '例: ソフトウェアエンジニア';

  @override
  String get applicationFormEmploymentType => '雇用形態';

  @override
  String get applicationFormWorkplaceType => '勤務形態';

  @override
  String get applicationFormNone => 'なし';

  @override
  String get applicationFormLocation => '勤務地';

  @override
  String get applicationFormLocationPlaceholder => '都市、国';

  @override
  String get applicationFormWebsite => '企業ウェブサイト';

  @override
  String get applicationFormWebsitePlaceholder => 'https://example.com';

  @override
  String get applicationFormSalaryMin => '希望年収（下限）';

  @override
  String get applicationFormSalaryMax => '希望年収（上限）';

  @override
  String get applicationFormCurrency => '通貨';

  @override
  String get applicationFormNotes => 'メモ';

  @override
  String get applicationFormBack => '戻る';

  @override
  String get applicationFormCancel => 'キャンセル';

  @override
  String get applicationFormNext => '次へ';

  @override
  String get applicationFormSave => '保存';

  @override
  String get applicationFormCreate => '作成';

  @override
  String get applicationFormErrorCompanyName => '企業名は必須です。';

  @override
  String get applicationFormErrorPositionTitle => '職種は必須です。';

  @override
  String get applicationFormErrorWebsite =>
      'http:// または https:// で始まる有効なURLを入力してください。';

  @override
  String get applicationFormErrorSalaryNumber => '整数を入力してください。';

  @override
  String get applicationFormErrorSalaryNegative => '給与は0以上で入力してください。';

  @override
  String get applicationFormErrorSalaryMaxValue => '給与の値が大きすぎます。';

  @override
  String get applicationFormErrorSalaryRange => '上限は下限以上の金額を入力してください。';

  @override
  String get applicationDeleteTitle => '応募を削除しますか？';

  @override
  String get applicationPermanentDeleteTitle => '応募を完全に削除しますか？';

  @override
  String applicationDeleteBody(String company) {
    return '「$company」への応募を削除しますか？後から復元できます。';
  }

  @override
  String applicationPermanentDeleteBody(String company) {
    return '「$company」への応募が完全に削除されます。この操作は取り消せません。';
  }

  @override
  String get applicationDeleteCancel => 'キャンセル';

  @override
  String get applicationDeleteConfirm => '削除';

  @override
  String get applicationPermanentDeleteConfirm => '完全に削除';

  @override
  String get applicationMessageCreated => '応募を作成しました。';

  @override
  String get applicationMessageCreateFailed => '応募の作成に失敗しました。';

  @override
  String get applicationMessageUpdated => '応募を更新しました。';

  @override
  String get applicationMessageUpdateFailed => '応募の更新に失敗しました。';

  @override
  String get applicationMessageDeleted => '応募を削除しました。';

  @override
  String get applicationMessageDeleteFailed => '応募の削除に失敗しました。';

  @override
  String get applicationMessageRestored => '応募を復元しました。';

  @override
  String get applicationMessageRestoreFailed => '応募の復元に失敗しました。';

  @override
  String get applicationMessagePermanentDeleted => '応募を完全に削除しました。';

  @override
  String get applicationMessagePermanentDeleteFailed => '応募の完全削除に失敗しました。';

  @override
  String get applicationErrorNetwork =>
      'オフラインか、サーバーに接続できません。接続を確認してもう一度お試しください。';

  @override
  String get applicationErrorRateLimit => 'リクエストが多すぎます。しばらく待ってからもう一度お試しください。';

  @override
  String get applicationErrorUnauthorized => 'セッションの有効期限が切れました。再度サインインしてください。';

  @override
  String get applicationErrorValidation => '強調表示された項目をご確認のうえ、もう一度お試しください。';

  @override
  String get applicationErrorUnexpected => '問題が発生しました。もう一度お試しください。';

  @override
  String get applicationDetailTitle => '応募詳細';

  @override
  String get applicationDetailBack => '応募一覧に戻る';

  @override
  String get applicationDetailLoading => '応募を読み込み中';

  @override
  String get applicationDetailLoadError => '応募を読み込めませんでした。';

  @override
  String get applicationDetailLoadErrorHint => '接続を確認してもう一度お試しください。';

  @override
  String get applicationDetailRetry => '再試行';

  @override
  String get applicationDetailDeletedBanner =>
      'この応募は削除されています。管理を続けるには復元してください。';

  @override
  String get applicationDetailApplied => '応募日';

  @override
  String get applicationDetailCreated => '作成日';

  @override
  String get applicationDetailLocation => '勤務地';

  @override
  String get applicationDetailWebsite => 'ウェブサイト';

  @override
  String get applicationDetailWebsiteOpenError => 'ウェブサイトのリンクを開けませんでした。';

  @override
  String get applicationDetailSalary => '給与';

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
    return '$currency 最大 $max';
  }

  @override
  String get applicationDetailNotes => 'メモ';

  @override
  String get applicationDetailEdit => '応募を編集';

  @override
  String get applicationDetailDelete => '応募を削除';

  @override
  String get applicationDetailRestore => '応募を復元';

  @override
  String get applicationDetailPermanentDelete => '完全に削除';

  @override
  String get applicationDetailChangeStatus => 'ステータスを変更';

  @override
  String get applicationMessageStatusUpdated => 'ステータスを更新しました。';

  @override
  String get applicationMessageStatusUpdateFailed => 'ステータスの更新に失敗しました。';

  @override
  String get applicationMessageInterviewCreated => '面接を追加しました。';

  @override
  String get applicationMessageInterviewCreateFailed => '面接の追加に失敗しました。';

  @override
  String get applicationMessageInterviewUpdated => '面接を更新しました。';

  @override
  String get applicationMessageInterviewUpdateFailed => '面接の更新に失敗しました。';

  @override
  String get applicationMessageInterviewDeleted => '面接を削除しました。';

  @override
  String get applicationMessageInterviewDeleteFailed => '面接の削除に失敗しました。';

  @override
  String get interviewsTitle => '面接';

  @override
  String get interviewsAdd => '追加';

  @override
  String get interviewsAddInterview => '面接を追加';

  @override
  String get interviewsCardCaption => '面接';

  @override
  String get interviewsLoading => '面接を読み込み中';

  @override
  String get interviewsLoadError => '面接を読み込めませんでした。';

  @override
  String get interviewsEmpty => '面接はまだありません';

  @override
  String get interviewsEdit => '面接を編集';

  @override
  String interviewsEditLabel(String type) {
    return '$type面接を編集';
  }

  @override
  String get interviewsDelete => '面接を削除';

  @override
  String interviewsDeleteLabel(String type) {
    return '$type面接を削除';
  }

  @override
  String interviewsScheduledAt(String date, String timezone) {
    return '$date ($timezone)';
  }

  @override
  String get interviewTypeScreening => '書類・一次選考';

  @override
  String get interviewTypePhone => '電話';

  @override
  String get interviewTypeTechnical => '技術';

  @override
  String get interviewTypeFinal => '最終';

  @override
  String get interviewTypeHr => '人事';

  @override
  String get interviewTypeOther => 'その他';

  @override
  String get interviewFormCreateTitle => '面接を追加';

  @override
  String get interviewFormEditTitle => '面接を編集';

  @override
  String get interviewFormType => '面接タイプ';

  @override
  String get interviewFormScheduledDate => '日付';

  @override
  String get interviewFormScheduledTime => '時刻';

  @override
  String get interviewFormSelectDate => '日付を選択';

  @override
  String get interviewFormSelectTime => '時刻を選択';

  @override
  String get interviewFormTimezone => 'タイムゾーン';

  @override
  String get interviewFormLocation => '場所';

  @override
  String get interviewFormLocationPlaceholder => '例: Google Meet, Teams, 対面';

  @override
  String get interviewFormNotes => 'メモ';

  @override
  String get interviewFormNotesPlaceholder => '準備メモ…';

  @override
  String get interviewFormScheduledAtRequired => '予定日時は必須です。';

  @override
  String get interviewFormCancel => 'キャンセル';

  @override
  String get interviewFormCreate => '面接を追加';

  @override
  String get interviewFormSave => '変更を保存';

  @override
  String get statusDialogTitle => 'ステータスを変更';

  @override
  String get statusDialogNewStatus => '新しいステータス';

  @override
  String get statusDialogChangedOn => '変更日';

  @override
  String get statusDialogChangedOnRequired => '変更日は必須です。';

  @override
  String get statusDialogCancel => 'キャンセル';

  @override
  String get statusDialogSave => '保存';

  @override
  String get statusHistoryTitle => 'ステータス履歴';

  @override
  String get statusHistoryLoading => 'ステータス履歴を読み込み中';

  @override
  String get statusHistoryLoadError => 'ステータス履歴を読み込めませんでした。';

  @override
  String get statusHistoryEmpty => 'ステータス変更の履歴はまだありません。';

  @override
  String statusHistoryTransitionSemantics(
    String oldStatus,
    String newStatus,
    String date,
  ) {
    return '$dateに$oldStatusから$newStatusへ変更';
  }

  @override
  String get dashboardGreetingTitle => 'おかえりなさい！';

  @override
  String get dashboardGreetingSubtitle => '求人への応募状況を追跡・管理しましょう。';

  @override
  String get dashboardSummaryAriaLabel => '応募の概要';

  @override
  String get dashboardSummaryApplications => '応募数';

  @override
  String get dashboardSummaryInProgress => '選考中';

  @override
  String get dashboardSummaryLoading => '読み込み中';

  @override
  String get dashboardSummaryUnavailable => '取得不可';

  @override
  String get dashboardQuickActionsTitle => 'クイックアクション';

  @override
  String get dashboardQuickActionAddTitle => '応募を追加';

  @override
  String get dashboardQuickActionAddSubtitle => '新しい求人への応募を記録';

  @override
  String get dashboardMessageCreated => '応募を追加しました。';

  @override
  String get dashboardMessageCreateFailed => '応募を追加できませんでした。';

  @override
  String get dashboardUpcomingInterviewSectionLabel => '今後の面接';

  @override
  String get dashboardUpcomingInterviewHeading => '次の面接';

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
    return '次の面接: $company の$type';
  }

  @override
  String get calendarTitle => 'カレンダー';

  @override
  String get calendarLoading => '読み込み中…';

  @override
  String get calendarUnknown => '不明';

  @override
  String get calendarToday => '今日';

  @override
  String get calendarPreviousMonth => '前の月';

  @override
  String get calendarNextMonth => '次の月';

  @override
  String get calendarEventApplied => '応募済み';

  @override
  String get calendarEventInterview => '面接';

  @override
  String calendarEventTitle(String kind, String company) {
    return '$kind · $company';
  }

  @override
  String calendarMoreEvents(int count) {
    return '+$count件';
  }

  @override
  String get calendarDialogEmpty => 'この日の予定はありません。';

  @override
  String calendarDialogInterviewPrimary(String type) {
    return '$type面接';
  }

  @override
  String calendarDialogCompanyPosition(String company, String position) {
    return '$company — $position';
  }

  @override
  String get calendarDialogClose => '閉じる';

  @override
  String get calendarLoadError => 'カレンダーの予定を読み込めませんでした。';

  @override
  String get calendarDayNoEvents => '予定なし';

  @override
  String calendarDayEventCount(int count) {
    String _temp0 = intl.Intl.pluralLogic(
      count,
      locale: localeName,
      other: '$count件の予定',
    );
    return '$_temp0';
  }

  @override
  String calendarDaySemantics(String date, String eventSummary) {
    return '$date、$eventSummary';
  }

  @override
  String calendarDayTodaySemantics(String date, String eventSummary) {
    return '$date、今日、$eventSummary';
  }

  @override
  String get apiServerOpenTooltip => 'APIサーバー設定';

  @override
  String apiServerActiveChip(String url) {
    return 'サーバー: $url';
  }

  @override
  String apiServerActiveSemantics(String url) {
    return '使用中のカスタムAPIサーバー: $url。タップして変更します。';
  }

  @override
  String get apiServerDialogTitle => 'APIサーバー';

  @override
  String get apiServerDialogDescription =>
      '接続先のAPIサーバーを設定します。この設定は変更またはリセットするまで保持されます。';

  @override
  String get apiServerCurrentDefault => '現在の接続先: デフォルトサーバー';

  @override
  String apiServerCurrentCustom(String url) {
    return '現在の接続先: $url';
  }

  @override
  String get apiServerUrlLabel => 'APIサーバーURL';

  @override
  String get apiServerUrlPlaceholder => 'https://api.example.com';

  @override
  String get apiServerUrlHelper =>
      'リモートサーバーにはHTTPSを使用してください。HTTPはローカルアドレス（localhost、127.0.0.1、10.0.2.2）のみ許可されます。';

  @override
  String get apiServerClearUrlTooltip => 'URLをクリア';

  @override
  String get apiServerTestConnection => '接続テスト';

  @override
  String get apiServerTestingConnection => 'テスト中…';

  @override
  String get apiServerResetToDefault => 'デフォルトに戻す';

  @override
  String get apiServerCancel => 'キャンセル';

  @override
  String get apiServerSave => '保存';

  @override
  String get apiServerErrorEmpty => 'APIサーバーURLを入力するか、「デフォルトに戻す」を選択してください。';

  @override
  String get apiServerErrorTooLong => 'APIサーバーURLは512文字以内で入力してください。';

  @override
  String get apiServerErrorInvalidUrl =>
      '有効なURLを入力してください（例: https://api.example.com）。';

  @override
  String get apiServerErrorInvalidProtocol =>
      'https:// またはローカルの http:// のURLのみ使用できます。';

  @override
  String get apiServerErrorInsecureHttp =>
      'リモートAPIサーバーにはHTTPSが必要です。HTTPはローカルアドレス（localhost、127.0.0.1、10.0.2.2）のみ許可されます。';

  @override
  String get apiServerErrorCredentialsNotAllowed =>
      'サーバーURLにユーザー名やパスワードを含めないでください。';

  @override
  String get apiServerErrorQueryOrFragmentNotAllowed =>
      'サーバーURLからクエリパラメータやフラグメントを削除してください。';

  @override
  String get apiServerErrorPathNotAllowed =>
      'エンドポイントパスを含めず、サーバーのオリジンのみを入力してください（例: https://api.example.com）。';

  @override
  String apiServerConnectionSuccess(String url) {
    return '$url に接続できました。';
  }

  @override
  String get apiServerConnectionUnreachable =>
      'このサーバーに接続できませんでした。URLとネットワーク接続を確認してください。';

  @override
  String get apiServerConnectionTimeout =>
      '接続がタイムアウトしました。サーバーが起動し到達可能であることを確認してください。';

  @override
  String get apiServerConnectionInvalidResponse =>
      'サーバーから応答がありましたが、有効なJob App Tracker APIではないようです。';

  @override
  String get settingsApiServerUrl => 'APIサーバーURL';

  @override
  String get settingsCurrency => '通貨';

  @override
  String get settingsSelectCurrency => '通貨を選択';

  @override
  String get settingsCurrencyUpdated => '通貨を更新しました。';

  @override
  String get settingsCurrencyUpdateFailed => '通貨の更新に失敗しました。';

  @override
  String get settingsCurrencyLoadFailed => '通貨を読み込めませんでした。タップして再試行してください。';

  @override
  String get settingsPickerSearchPlaceholder => '検索…';

  @override
  String get settingsPickerSearchAriaLabel => 'オプションを検索';

  @override
  String get settingsPickerNoResults => '結果がありません';

  @override
  String get settingsPickerCancel => 'キャンセル';

  @override
  String get settingsDangerZoneHeading => '危険な操作';

  @override
  String get settingsDangerZoneDeleteAllData => 'すべてのデータを削除';

  @override
  String get settingsDangerZoneDeleteAllDataDescription =>
      'アカウント、応募履歴、および関連するすべてのデータを完全に削除します。';

  @override
  String get settingsDangerZoneDeleteConfirmTitle => 'すべてのデータを削除しますか？';

  @override
  String get settingsDangerZoneDeleteConfirmBody =>
      '確認リンクをメールアドレスに送信します。リンクをクリックすると、アカウントおよび応募履歴、面接、設定を含むすべての関連データが完全に削除されます。';

  @override
  String get settingsDangerZoneDeleteConfirmWarning => 'この操作は取り消せません。';

  @override
  String get settingsDangerZoneTooManyAttempts =>
      '試行回数が多すぎます。しばらく待ってからもう一度お試しください。';

  @override
  String get settingsDangerZoneCancel => 'キャンセル';

  @override
  String get settingsDangerZoneSendingConfirmation => '送信中…';

  @override
  String get settingsDangerZoneSendConfirmationEmail => '確認メールを送信';

  @override
  String get settingsDangerZoneVerificationEmailSent =>
      'アカウント削除を確認するため、メールをご確認ください。';

  @override
  String get settingsDangerZoneDeleteFailed => 'アカウント削除の確認メールの送信に失敗しました。';

  @override
  String get settingsDangerZoneReauthRequired =>
      'セキュリティのため、もう一度Googleでサインインして本人確認を行ってください。確認後、この画面に戻ってリクエストを完了できます。';

  @override
  String get settingsDangerZoneReauthenticate => 'Googleで確認';

  @override
  String get settingsDangerZoneReauthFailed =>
      'Google認証を開始できませんでした。もう一度お試しください。';

  @override
  String get salaryPeriodHourly => '時給';

  @override
  String get salaryPeriodDaily => '日給';

  @override
  String get salaryPeriodMonthly => '月給';

  @override
  String get salaryPeriodAnnual => '年俸';

  @override
  String get salaryPeriodShortHourly => '/ 時間';

  @override
  String get salaryPeriodShortDaily => '/ 日';

  @override
  String get salaryPeriodShortMonthly => '/ 月';

  @override
  String get salaryPeriodShortAnnual => '/ 年';

  @override
  String get applicationFormSalaryPeriod => '給与形態';

  @override
  String get applicationFormErrorSalaryDecimals => '小数点以下2桁まで入力してください。';

  @override
  String applicationDetailSalaryNormalized(String range) {
    return '≈ $range';
  }

  @override
  String get settingsSalaryPeriod => 'デフォルトの給与形態';

  @override
  String get settingsSelectSalaryPeriod => 'デフォルトの給与形態を選択';

  @override
  String get settingsSalaryPeriodUpdated => 'デフォルトの給与形態を更新しました。';

  @override
  String get settingsSalaryPeriodUpdateFailed => 'デフォルトの給与形態の更新に失敗しました。';

  @override
  String get settingsSalaryPeriodLoadFailed =>
      '給与形態を読み込めませんでした。タップして再試行してください。';
}
