import 'package:material_ui/material_ui.dart';

/// Accessible foreground, background, border, and icon colors for a calendar
/// event category (Interview vs Applied).
@immutable
class CalendarEventPalette {
  const CalendarEventPalette({
    required this.badgeBackground,
    required this.badgeForeground,
    required this.pillBackground,
    required this.pillForeground,
    required this.pillBorder,
    required this.iconColor,
  });

  /// High-contrast solid chip/indicator background (e.g., dialog type chip,
  /// compact indicator dot/bar).
  final Color badgeBackground;

  /// Foreground text/icon rendered on top of [badgeBackground].
  final Color badgeForeground;

  /// Tinted surface background for labeled day-cell event pills.
  final Color pillBackground;

  /// High-contrast text rendered on top of [pillBackground].
  final Color pillForeground;

  /// Subtle border separating event pills from adjacent cells.
  final Color pillBorder;

  /// Leading icon accent color on surface containers (e.g., day detail dialog).
  final Color iconColor;

  static CalendarEventPalette lerp(
    CalendarEventPalette a,
    CalendarEventPalette b,
    double t,
  ) {
    return CalendarEventPalette(
      badgeBackground: Color.lerp(a.badgeBackground, b.badgeBackground, t)!,
      badgeForeground: Color.lerp(a.badgeForeground, b.badgeForeground, t)!,
      pillBackground: Color.lerp(a.pillBackground, b.pillBackground, t)!,
      pillForeground: Color.lerp(a.pillForeground, b.pillForeground, t)!,
      pillBorder: Color.lerp(a.pillBorder, b.pillBorder, t)!,
      iconColor: Color.lerp(a.iconColor, b.iconColor, t)!,
    );
  }
}

/// Semantic WCAG 2.1 AA (`>= 4.5:1` contrast) palettes for Calendar event
/// categories in light and dark themes.
///
/// Preserves the orange-for-interview and blue-for-applied visual identity of
/// `apps/web/src/features/app/features/calendar/types.ts` while darkening the
/// orange fill so white badge text meets WCAG AA contrast.
@immutable
class AppCalendarColors extends ThemeExtension<AppCalendarColors> {
  const AppCalendarColors({
    required this.interview,
    required this.applied,
  });

  final CalendarEventPalette interview;
  final CalendarEventPalette applied;

  static const light = AppCalendarColors(
    interview: CalendarEventPalette(
      badgeBackground: Color(0xFFC2410C), // Orange 700 (5.18:1 vs #FFFFFF)
      badgeForeground: Color(0xFFFFFFFF),
      pillBackground: Color(0xFFFFF7ED), // Orange 50
      pillForeground: Color(0xFF9A3412), // Orange 800 (6.9:1 vs #FFF7ED)
      pillBorder: Color(0xFFFDBA74), // Orange 300
      iconColor: Color(0xFFC2410C),
    ),
    applied: CalendarEventPalette(
      badgeBackground: Color(0xFF1976D2), // MUI Blue 700 (4.62:1 vs #FFFFFF)
      badgeForeground: Color(0xFFFFFFFF),
      pillBackground: Color(0xFFEFF6FF), // Blue 50
      pillForeground: Color(0xFF1E40AF), // Blue 800 (8.2:1 vs #EFF6FF)
      pillBorder: Color(0xFF93C5FD), // Blue 300
      iconColor: Color(0xFF1976D2),
    ),
  );

  static const dark = AppCalendarColors(
    interview: CalendarEventPalette(
      badgeBackground: Color(0xFF9A3412), // Orange 800 (7.33:1 vs #FFFFFF)
      badgeForeground: Color(0xFFFFFFFF),
      pillBackground: Color(0xFF431407), // Orange 950
      pillForeground: Color(0xFFFFEDD5), // Orange 100 (13.6:1 vs #431407)
      pillBorder: Color(0xFFC2410C), // Orange 700
      iconColor: Color(0xFFFDBA74), // Orange 300
    ),
    applied: CalendarEventPalette(
      badgeBackground: Color(0xFF1D4ED8), // Blue 700 (6.70:1 vs #FFFFFF)
      badgeForeground: Color(0xFFFFFFFF),
      pillBackground: Color(0xFF172554), // Blue 950
      pillForeground: Color(0xFFDBEAFE), // Blue 100 (11.8:1 vs #172554)
      pillBorder: Color(0xFF2563EB), // Blue 600
      iconColor: Color(0xFF93C5FD), // Blue 300
    ),
  );

  @override
  AppCalendarColors copyWith({
    CalendarEventPalette? interview,
    CalendarEventPalette? applied,
  }) {
    return AppCalendarColors(
      interview: interview ?? this.interview,
      applied: applied ?? this.applied,
    );
  }

  @override
  AppCalendarColors lerp(ThemeExtension<AppCalendarColors>? other, double t) {
    if (other is! AppCalendarColors) return this;
    return AppCalendarColors(
      interview: CalendarEventPalette.lerp(interview, other.interview, t),
      applied: CalendarEventPalette.lerp(applied, other.applied, t),
    );
  }
}
