import 'dart:math' as math;

import 'package:flutter_test/flutter_test.dart';
import 'package:material_ui/material_ui.dart';
import 'package:mobile/core/theme/dashboard_colors.dart';

double _channelLuminance(double value) {
  return value <= 0.03928
      ? value / 12.92
      : math.pow((value + 0.055) / 1.055, 2.4).toDouble();
}

double _relativeLuminance(Color color) {
  final r = _channelLuminance(color.r);
  final g = _channelLuminance(color.g);
  final b = _channelLuminance(color.b);
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
}

double _contrastRatio(Color a, Color b) {
  final l1 = _relativeLuminance(a);
  final l2 = _relativeLuminance(b);
  final lighter = math.max(l1, l2);
  final darker = math.min(l1, l2);
  return (lighter + 0.05) / (darker + 0.05);
}

void main() {
  void verifyPalette(String name, DashboardTilePalette palette) {
    final fgRatio = _contrastRatio(palette.foreground, palette.background);
    final secRatio = _contrastRatio(
      palette.secondaryForeground,
      palette.background,
    );

    expect(
      fgRatio,
      greaterThanOrEqualTo(4.5),
      reason: '$name foreground contrast was ${fgRatio.toStringAsFixed(2)}:1',
    );
    expect(
      secRatio,
      greaterThanOrEqualTo(4.5),
      reason:
          '$name secondaryForeground contrast was '
          '${secRatio.toStringAsFixed(2)}:1',
    );
  }

  group('AppDashboardColors WCAG 2.1 AA contrast', () {
    test('light theme palettes meet >= 4.5:1 contrast', () {
      verifyPalette(
        'light.totalApplications',
        AppDashboardColors.light.totalApplications,
      );
      verifyPalette('light.inProgress', AppDashboardColors.light.inProgress);
      verifyPalette(
        'light.upcomingInterview',
        AppDashboardColors.light.upcomingInterview,
      );
    });

    test('dark theme palettes meet >= 4.5:1 contrast', () {
      verifyPalette(
        'dark.totalApplications',
        AppDashboardColors.dark.totalApplications,
      );
      verifyPalette('dark.inProgress', AppDashboardColors.dark.inProgress);
      verifyPalette(
        'dark.upcomingInterview',
        AppDashboardColors.dark.upcomingInterview,
      );
    });
  });
}
