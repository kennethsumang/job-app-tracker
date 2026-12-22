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
  String get authErrorNetwork => 'サーバーに接続できません。インターネット接続をご確認のうえ、もう一度お試しください。';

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
  String get applicationDetailComingSoon =>
      '応募の詳細、ステータス履歴、面接スケジュール管理は近日公開予定です。';
}
