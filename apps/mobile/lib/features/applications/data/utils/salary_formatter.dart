import 'package:mobile/core/l10n/app_localizations.dart';
import 'package:mobile/features/applications/data/models/application_enums.dart';
import 'package:mobile/features/applications/data/models/job_application.dart';

/// Formats and normalizes salary amounts and ranges identically to React's
/// `salary.utils.ts`.
abstract final class SalaryFormatter {
  /// Converts [amount] from [from] period to [to] period via an annual basis.
  static double convert(double amount, SalaryPeriod from, SalaryPeriod to) {
    if (from == to) return amount;
    final annual = amount * from.annualMultiplier;
    return annual / to.annualMultiplier;
  }

  /// Compacts a salary into `k` / `M` notation for large numbers, preserving
  /// up to 2 decimal places for fractional amounts below 1,000 (e.g. `22.5` ->
  /// `22.50`, `80000` -> `80k`, `1440000` -> `1.44M`).
  static String formatAmount(double value) {
    if (value < 1000) {
      return value % 1 == 0
          ? value.toStringAsFixed(0)
          : value.toStringAsFixed(2);
    }

    if (value >= 1000000) {
      final millions = value / 1000000;
      if (millions % 1 == 0) {
        return '${millions.toStringAsFixed(0)}M';
      }
      final trimmed = millions
          .toStringAsFixed(2)
          .replaceFirst(RegExp(r'\.?0+$'), '');
      return '${trimmed}M';
    }

    final thousands = value / 1000;
    final formatted = thousands % 1 == 0
        ? thousands.toStringAsFixed(0)
        : thousands.toStringAsFixed(1);
    return '${formatted}k';
  }

  static String? _buildRange(
    String currency,
    String? min,
    String? max,
    String periodSuffix,
    AppLocalizations l10n,
  ) {
    if (min == null && max == null) return null;

    final raw = min != null && max != null
        ? l10n.applicationDetailSalaryRange(currency, min, max)
        : min != null
        ? l10n.applicationDetailSalaryFrom(currency, min)
        : l10n.applicationDetailSalaryUpTo(currency, max!);

    final collapsed = raw.replaceAll(RegExp(r'\s{2,}'), ' ').trim();
    return periodSuffix.isNotEmpty ? '$collapsed $periodSuffix' : collapsed;
  }

  /// Formats the posted salary range of [application], including its period
  /// suffix when `salaryPeriod` is set.
  static String? formatRange(
    JobApplication application,
    AppLocalizations l10n,
  ) {
    final currency = (application.salaryCurrency ?? '').trim();
    final min = application.salaryMin != null
        ? formatAmount(application.salaryMin!)
        : null;
    final max = application.salaryMax != null
        ? formatAmount(application.salaryMax!)
        : null;
    final suffix = application.salaryPeriod?.localizedShortLabel(l10n) ?? '';

    return _buildRange(currency, min, max, suffix, l10n);
  }

  /// Formats an approximate salary range converted to [preferredPeriod].
  ///
  /// Returns `null` when the application has no salary, has no posted period,
  /// or already matches [preferredPeriod].
  static String? formatNormalizedRange(
    JobApplication application,
    SalaryPeriod preferredPeriod,
    AppLocalizations l10n,
  ) {
    final postedPeriod = application.salaryPeriod;
    if (postedPeriod == null || postedPeriod == preferredPeriod) {
      return null;
    }

    final currency = (application.salaryCurrency ?? '').trim();
    final min = application.salaryMin != null
        ? formatAmount(
            convert(application.salaryMin!, postedPeriod, preferredPeriod),
          )
        : null;
    final max = application.salaryMax != null
        ? formatAmount(
            convert(application.salaryMax!, postedPeriod, preferredPeriod),
          )
        : null;
    final suffix = preferredPeriod.localizedShortLabel(l10n);
    final range = _buildRange(currency, min, max, suffix, l10n);
    return range != null ? l10n.applicationDetailSalaryNormalized(range) : null;
  }
}
