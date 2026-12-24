import 'package:material_ui/material_ui.dart';

/// Accessible foreground, background, and border colors for a status pill.
@immutable
class StatusColorPair {
  const StatusColorPair({
    required this.background,
    required this.foreground,
    required this.border,
  });

  final Color background;
  final Color foreground;
  final Color border;

  static StatusColorPair lerp(StatusColorPair a, StatusColorPair b, double t) {
    return StatusColorPair(
      background: Color.lerp(a.background, b.background, t)!,
      foreground: Color.lerp(a.foreground, b.foreground, t)!,
      border: Color.lerp(a.border, b.border, t)!,
    );
  }
}

/// Semantic WCAG AA (`>= 4.5:1` contrast) chip palettes for all job
/// application statuses in light and dark themes.
///
/// Mirrors `STATUS_CHIP_COLORS` in
/// `apps/web/src/features/app/features/applications/constants.ts`.
@immutable
class AppStatusColors extends ThemeExtension<AppStatusColors> {
  const AppStatusColors({
    required this.neutral,
    required this.info,
    required this.primary,
    required this.secondary,
    required this.success,
    required this.error,
    required this.warning,
  });

  final StatusColorPair neutral;
  final StatusColorPair info;
  final StatusColorPair primary;
  final StatusColorPair secondary;
  final StatusColorPair success;
  final StatusColorPair error;
  final StatusColorPair warning;

  static const light = AppStatusColors(
    neutral: StatusColorPair(
      background: Color(0xFFECEFF1),
      foreground: Color(0xFF37474F),
      border: Color(0xFFCFD8DC),
    ),
    info: StatusColorPair(
      background: Color(0xFFE1F5FE),
      foreground: Color(0xFF01579B),
      border: Color(0xFFB3E5FC),
    ),
    primary: StatusColorPair(
      background: Color(0xFFE3F2FD),
      foreground: Color(0xFF0D47A1),
      border: Color(0xFFBBDEFB),
    ),
    secondary: StatusColorPair(
      background: Color(0xFFF3E5F5),
      foreground: Color(0xFF4A148C),
      border: Color(0xFFE1BEE7),
    ),
    success: StatusColorPair(
      background: Color(0xFFE8F5E9),
      foreground: Color(0xFF1B5E20),
      border: Color(0xFFC8E6C9),
    ),
    error: StatusColorPair(
      background: Color(0xFFFFEBEE),
      foreground: Color(0xFFB71C1C),
      border: Color(0xFFFFCDD2),
    ),
    warning: StatusColorPair(
      background: Color(0xFFFFF8E1),
      foreground: Color(0xFF7A4100),
      border: Color(0xFFFFE082),
    ),
  );

  static const dark = AppStatusColors(
    neutral: StatusColorPair(
      background: Color(0xFF2B3137),
      foreground: Color(0xFFE0E6EC),
      border: Color(0xFF454F58),
    ),
    info: StatusColorPair(
      background: Color(0xFF0B354D),
      foreground: Color(0xFFB3E5FC),
      border: Color(0xFF1A567A),
    ),
    primary: StatusColorPair(
      background: Color(0xFF0D2F59),
      foreground: Color(0xFFBBDEFB),
      border: Color(0xFF1F4E87),
    ),
    secondary: StatusColorPair(
      background: Color(0xFF3A1D47),
      foreground: Color(0xFFE1BEE7),
      border: Color(0xFF5E3173),
    ),
    success: StatusColorPair(
      background: Color(0xFF143A1C),
      foreground: Color(0xFFC8E6C9),
      border: Color(0xFF256131),
    ),
    error: StatusColorPair(
      background: Color(0xFF4A181D),
      foreground: Color(0xFFFFCDD2),
      border: Color(0xFF7A2A32),
    ),
    warning: StatusColorPair(
      background: Color(0xFF423007),
      foreground: Color(0xFFFFE082),
      border: Color(0xFF705310),
    ),
  );

  @override
  AppStatusColors copyWith({
    StatusColorPair? neutral,
    StatusColorPair? info,
    StatusColorPair? primary,
    StatusColorPair? secondary,
    StatusColorPair? success,
    StatusColorPair? error,
    StatusColorPair? warning,
  }) {
    return AppStatusColors(
      neutral: neutral ?? this.neutral,
      info: info ?? this.info,
      primary: primary ?? this.primary,
      secondary: secondary ?? this.secondary,
      success: success ?? this.success,
      error: error ?? this.error,
      warning: warning ?? this.warning,
    );
  }

  @override
  AppStatusColors lerp(ThemeExtension<AppStatusColors>? other, double t) {
    if (other is! AppStatusColors) return this;
    return AppStatusColors(
      neutral: StatusColorPair.lerp(neutral, other.neutral, t),
      info: StatusColorPair.lerp(info, other.info, t),
      primary: StatusColorPair.lerp(primary, other.primary, t),
      secondary: StatusColorPair.lerp(secondary, other.secondary, t),
      success: StatusColorPair.lerp(success, other.success, t),
      error: StatusColorPair.lerp(error, other.error, t),
      warning: StatusColorPair.lerp(warning, other.warning, t),
    );
  }
}
