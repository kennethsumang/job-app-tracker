import 'package:material_ui/material_ui.dart';
import 'package:mobile/core/theme/calendar_colors.dart';
import 'package:mobile/core/theme/dashboard_colors.dart';
import 'package:mobile/core/theme/status_colors.dart';

/// Application Material 3 themes mirroring `apps/web/src/app/providers/MuiProvider.tsx`:
/// - Light and dark color schemes driven by OS preference
/// - MUI primary blue seed (`#1976D2`)
/// - 8px base corner radius across interactive surfaces
abstract final class AppTheme {
  static const _seedColor = Color(0xFF1976D2);
  static const _borderRadius = 8.0;

  static ThemeData get light => _buildTheme(Brightness.light);
  static ThemeData get dark => _buildTheme(Brightness.dark);

  static ThemeData _buildTheme(Brightness brightness) {
    final colorScheme = ColorScheme.fromSeed(
      seedColor: _seedColor,
      brightness: brightness,
    );

    final shape = RoundedRectangleBorder(
      borderRadius: BorderRadius.circular(_borderRadius),
    );

    return ThemeData(
      useMaterial3: true,
      colorScheme: colorScheme,
      outlinedButtonTheme: OutlinedButtonThemeData(
        style: OutlinedButton.styleFrom(
          minimumSize: const Size.fromHeight(48),
          shape: shape,
          side: BorderSide(color: colorScheme.outlineVariant),
          padding: const EdgeInsets.symmetric(horizontal: 16, vertical: 14),
          textStyle: const TextStyle(fontSize: 15, fontWeight: FontWeight.w600),
        ),
      ),
      filledButtonTheme: FilledButtonThemeData(
        style: FilledButton.styleFrom(
          minimumSize: const Size.fromHeight(48),
          shape: shape,
          textStyle: const TextStyle(fontSize: 15, fontWeight: FontWeight.w600),
        ),
      ),
      cardTheme: CardThemeData(
        shape: shape,
        elevation: 0,
        color: colorScheme.surfaceContainerLow,
      ),
      inputDecorationTheme: InputDecorationTheme(
        border: OutlineInputBorder(
          borderRadius: BorderRadius.circular(_borderRadius),
        ),
      ),
      snackBarTheme: SnackBarThemeData(
        behavior: SnackBarBehavior.floating,
        shape: shape,
      ),
      extensions: [
        brightness == Brightness.dark
            ? AppStatusColors.dark
            : AppStatusColors.light,
        brightness == Brightness.dark
            ? AppDashboardColors.dark
            : AppDashboardColors.light,
        brightness == Brightness.dark
            ? AppCalendarColors.dark
            : AppCalendarColors.light,
      ],
    );
  }
}
