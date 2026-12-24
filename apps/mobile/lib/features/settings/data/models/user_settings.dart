import 'package:flutter/foundation.dart';

/// User settings returned by `GET /api/settings` and `PATCH /api/settings`.
@immutable
class UserSettings {
  const UserSettings({
    required this.language,
    required this.defaultCurrency,
    required this.emailNotifications,
  });

  final String language;
  final String defaultCurrency;
  final bool emailNotifications;

  factory UserSettings.fromJson(Map<String, dynamic> json) {
    final language = json['language'];
    final defaultCurrency = json['defaultCurrency'];
    final emailNotifications = json['emailNotifications'];

    if (language is! String ||
        defaultCurrency is! String ||
        emailNotifications is! bool) {
      throw const FormatException('Invalid UserSettings JSON payload.');
    }

    return UserSettings(
      language: language,
      defaultCurrency: defaultCurrency,
      emailNotifications: emailNotifications,
    );
  }

  UserSettings copyWith({
    String? language,
    String? defaultCurrency,
    bool? emailNotifications,
  }) {
    return UserSettings(
      language: language ?? this.language,
      defaultCurrency: defaultCurrency ?? this.defaultCurrency,
      emailNotifications: emailNotifications ?? this.emailNotifications,
    );
  }

  @override
  bool operator ==(Object other) {
    return identical(this, other) ||
        (other is UserSettings &&
            other.language == language &&
            other.defaultCurrency == defaultCurrency &&
            other.emailNotifications == emailNotifications);
  }

  @override
  int get hashCode => Object.hash(language, defaultCurrency, emailNotifications);

  @override
  String toString() =>
      'UserSettings(language: $language, defaultCurrency: $defaultCurrency, emailNotifications: $emailNotifications)';
}
