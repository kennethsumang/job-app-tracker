import 'package:flutter/foundation.dart';
import 'package:mobile/features/applications/data/models/application_enums.dart';

/// User settings returned by `GET /api/settings` and `PATCH /api/settings`.
@immutable
class UserSettings {
  const UserSettings({
    required this.language,
    required this.defaultCurrency,
    this.defaultSalaryPeriod = kDefaultSalaryPeriod,
    required this.emailNotifications,
  });

  final String language;
  final String defaultCurrency;
  final SalaryPeriod defaultSalaryPeriod;
  final bool emailNotifications;

  factory UserSettings.fromJson(Map<String, dynamic> json) {
    final language = json['language'];
    final defaultCurrency = json['defaultCurrency'];
    final rawSalaryPeriod = json['defaultSalaryPeriod'];
    final emailNotifications = json['emailNotifications'];

    if (language is! String ||
        defaultCurrency is! String ||
        emailNotifications is! bool) {
      throw const FormatException('Invalid UserSettings JSON payload.');
    }

    SalaryPeriod defaultSalaryPeriod = kDefaultSalaryPeriod;
    if (rawSalaryPeriod != null) {
      if (rawSalaryPeriod is! String) {
        throw const FormatException('Invalid UserSettings JSON payload.');
      }
      final parsed = SalaryPeriod.tryParse(rawSalaryPeriod);
      if (parsed == null) {
        throw const FormatException('Invalid defaultSalaryPeriod value.');
      }
      defaultSalaryPeriod = parsed;
    }

    return UserSettings(
      language: language,
      defaultCurrency: defaultCurrency,
      defaultSalaryPeriod: defaultSalaryPeriod,
      emailNotifications: emailNotifications,
    );
  }

  UserSettings copyWith({
    String? language,
    String? defaultCurrency,
    SalaryPeriod? defaultSalaryPeriod,
    bool? emailNotifications,
  }) {
    return UserSettings(
      language: language ?? this.language,
      defaultCurrency: defaultCurrency ?? this.defaultCurrency,
      defaultSalaryPeriod: defaultSalaryPeriod ?? this.defaultSalaryPeriod,
      emailNotifications: emailNotifications ?? this.emailNotifications,
    );
  }

  @override
  bool operator ==(Object other) {
    return identical(this, other) ||
        (other is UserSettings &&
            other.language == language &&
            other.defaultCurrency == defaultCurrency &&
            other.defaultSalaryPeriod == defaultSalaryPeriod &&
            other.emailNotifications == emailNotifications);
  }

  @override
  int get hashCode => Object.hash(
    language,
    defaultCurrency,
    defaultSalaryPeriod,
    emailNotifications,
  );

  @override
  String toString() =>
      'UserSettings(language: $language, defaultCurrency: $defaultCurrency, defaultSalaryPeriod: ${defaultSalaryPeriod.apiValue}, emailNotifications: $emailNotifications)';
}
