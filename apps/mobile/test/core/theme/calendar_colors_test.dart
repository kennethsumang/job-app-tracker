import 'dart:math' as math;

import 'package:flutter_test/flutter_test.dart';
import 'package:material_ui/material_ui.dart';
import 'package:mobile/core/theme/calendar_colors.dart';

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
  void verifyPalette(String name, CalendarEventPalette palette) {
    final badgeRatio = _contrastRatio(
      palette.badgeForeground,
      palette.badgeBackground,
    );
    final pillRatio = _contrastRatio(
      palette.pillForeground,
      palette.pillBackground,
    );

    expect(
      badgeRatio,
      greaterThanOrEqualTo(4.5),
      reason: '$name badge contrast was ${badgeRatio.toStringAsFixed(2)}:1',
    );
    expect(
      pillRatio,
      greaterThanOrEqualTo(4.5),
      reason: '$name pill contrast was ${pillRatio.toStringAsFixed(2)}:1',
    );
  }

  group('AppCalendarColors WCAG 2.1 AA contrast', () {
    test('light theme palettes meet >= 4.5:1 contrast', () {
      verifyPalette('light.interview', AppCalendarColors.light.interview);
      verifyPalette('light.applied', AppCalendarColors.light.applied);
    });

    test('dark theme palettes meet >= 4.5:1 contrast', () {
      verifyPalette('dark.interview', AppCalendarColors.dark.interview);
      verifyPalette('dark.applied', AppCalendarColors.dark.applied);
    });
  });
}
