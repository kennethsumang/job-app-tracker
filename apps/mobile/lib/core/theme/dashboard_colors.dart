import 'package:material_ui/material_ui.dart';

/// Accessible foreground, background, and accent colors for a colored
/// dashboard tile.
@immutable
class DashboardTilePalette {
  const DashboardTilePalette({
    required this.background,
    required this.foreground,
    required this.secondaryForeground,
    required this.iconBackground,
    required this.skeletonColor,
  });

  final Color background;
  final Color foreground;
  final Color secondaryForeground;
  final Color iconBackground;
  final Color skeletonColor;

  static DashboardTilePalette lerp(
    DashboardTilePalette a,
    DashboardTilePalette b,
    double t,
  ) {
    return DashboardTilePalette(
      background: Color.lerp(a.background, b.background, t)!,
      foreground: Color.lerp(a.foreground, b.foreground, t)!,
      secondaryForeground: Color.lerp(
        a.secondaryForeground,
        b.secondaryForeground,
        t,
      )!,
      iconBackground: Color.lerp(a.iconBackground, b.iconBackground, t)!,
      skeletonColor: Color.lerp(a.skeletonColor, b.skeletonColor, t)!,
    );
  }
}

/// Semantic WCAG 2.1 AA (`>= 4.5:1` contrast) palettes for the Dashboard's
/// summary metric tiles and upcoming interview highlight card.
///
/// Mirrors the blue/violet identity of `apps/web`'s `DashboardPage.tsx` while
/// darkening the base fills slightly so white and tinted label text meets
/// WCAG AA contrast in both light and dark modes.
@immutable
class AppDashboardColors extends ThemeExtension<AppDashboardColors> {
  const AppDashboardColors({
    required this.totalApplications,
    required this.inProgress,
    required this.upcomingInterview,
  });

  final DashboardTilePalette totalApplications;
  final DashboardTilePalette inProgress;
  final DashboardTilePalette upcomingInterview;

  static const light = AppDashboardColors(
    totalApplications: DashboardTilePalette(
      background: Color(0xFF2563EB), // Blue 600 (5.17:1 vs #FFFFFF)
      foreground: Color(0xFFFFFFFF),
      secondaryForeground: Color(0xFFEFF6FF), // Blue 50 (4.75:1 vs #2563EB)
      iconBackground: Color(0x33FFFFFF),
      skeletonColor: Color(0x4DFFFFFF),
    ),
    inProgress: DashboardTilePalette(
      background: Color(0xFF6D28D9), // Violet 700 (7.10:1 vs #FFFFFF)
      foreground: Color(0xFFFFFFFF),
      secondaryForeground: Color(0xFFEDE9FE), // Violet 100 (5.92:1 vs #6D28D9)
      iconBackground: Color(0x33FFFFFF),
      skeletonColor: Color(0x4DFFFFFF),
    ),
    upcomingInterview: DashboardTilePalette(
      background: Color(0xFF6D28D9), // Violet 700 (7.10:1 vs #FFFFFF)
      foreground: Color(0xFFFFFFFF),
      secondaryForeground: Color(0xFFF5F3FF), // Violet 50 (6.52:1 vs #6D28D9)
      iconBackground: Color(0x33FFFFFF),
      skeletonColor: Color(0x4DFFFFFF),
    ),
  );

  static const dark = AppDashboardColors(
    totalApplications: DashboardTilePalette(
      background: Color(0xFF1D4ED8), // Blue 700 (6.70:1 vs #FFFFFF)
      foreground: Color(0xFFFFFFFF),
      secondaryForeground: Color(0xFFDBEAFE), // Blue 100 (5.43:1 vs #1D4ED8)
      iconBackground: Color(0x33FFFFFF),
      skeletonColor: Color(0x4DFFFFFF),
    ),
    inProgress: DashboardTilePalette(
      background: Color(0xFF5B21B6), // Violet 800 (8.98:1 vs #FFFFFF)
      foreground: Color(0xFFFFFFFF),
      secondaryForeground: Color(0xFFEDE9FE), // Violet 100 (7.49:1 vs #5B21B6)
      iconBackground: Color(0x33FFFFFF),
      skeletonColor: Color(0x4DFFFFFF),
    ),
    upcomingInterview: DashboardTilePalette(
      background: Color(0xFF5B21B6), // Violet 800 (8.98:1 vs #FFFFFF)
      foreground: Color(0xFFFFFFFF),
      secondaryForeground: Color(0xFFF5F3FF), // Violet 50 (8.25:1 vs #5B21B6)
      iconBackground: Color(0x33FFFFFF),
      skeletonColor: Color(0x4DFFFFFF),
    ),
  );

  @override
  AppDashboardColors copyWith({
    DashboardTilePalette? totalApplications,
    DashboardTilePalette? inProgress,
    DashboardTilePalette? upcomingInterview,
  }) {
    return AppDashboardColors(
      totalApplications: totalApplications ?? this.totalApplications,
      inProgress: inProgress ?? this.inProgress,
      upcomingInterview: upcomingInterview ?? this.upcomingInterview,
    );
  }

  @override
  AppDashboardColors lerp(ThemeExtension<AppDashboardColors>? other, double t) {
    if (other is! AppDashboardColors) return this;
    return AppDashboardColors(
      totalApplications: DashboardTilePalette.lerp(
        totalApplications,
        other.totalApplications,
        t,
      ),
      inProgress: DashboardTilePalette.lerp(inProgress, other.inProgress, t),
      upcomingInterview: DashboardTilePalette.lerp(
        upcomingInterview,
        other.upcomingInterview,
        t,
      ),
    );
  }
}
