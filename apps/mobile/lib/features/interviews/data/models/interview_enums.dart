import 'package:json_annotation/json_annotation.dart';
import 'package:mobile/core/l10n/app_localizations.dart';

/// Interview types accepted by the backend API's `interviewTypeEnum`.
enum InterviewType {
  @JsonValue('SCREENING')
  screening('SCREENING'),
  @JsonValue('PHONE')
  phone('PHONE'),
  @JsonValue('TECHNICAL')
  technical('TECHNICAL'),
  @JsonValue('FINAL')
  finalRound('FINAL'),
  @JsonValue('HR')
  hr('HR'),
  @JsonValue('OTHER')
  other('OTHER');

  const InterviewType(this.apiValue);

  final String apiValue;

  String localizedLabel(AppLocalizations l10n) {
    return switch (this) {
      InterviewType.screening => l10n.interviewTypeScreening,
      InterviewType.phone => l10n.interviewTypePhone,
      InterviewType.technical => l10n.interviewTypeTechnical,
      InterviewType.finalRound => l10n.interviewTypeFinal,
      InterviewType.hr => l10n.interviewTypeHr,
      InterviewType.other => l10n.interviewTypeOther,
    };
  }
}
