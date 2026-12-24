import 'package:mobile/core/l10n/app_localizations.dart';
import 'package:mobile/features/applications/data/models/job_application.dart';

/// Formats salary amounts and ranges identically to React's
/// `ApplicationDetailInfo.tsx`.
abstract final class SalaryFormatter {
  /// Compacts a salary into `k` notation (e.g. `80000` -> `80k`,
  /// `85500` -> `85.5k`, `850` -> `850`).
  static String formatAmount(int value) {
    if (value < 1000) return value.toString();

    final thousands = value / 1000;
    final formatted = thousands % 1 == 0
        ? thousands.toStringAsFixed(0)
        : thousands.toStringAsFixed(1);
    return '${formatted}k';
  }

  /// Formats the salary range of [application], returning `null` when neither
  /// `salaryMin` nor `salaryMax` is set.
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

    if (min == null && max == null) return null;

    final raw = min != null && max != null
        ? l10n.applicationDetailSalaryRange(currency, min, max)
        : min != null
        ? l10n.applicationDetailSalaryFrom(currency, min)
        : l10n.applicationDetailSalaryUpTo(currency, max!);

    // Collapse extra whitespace left behind when currency is empty.
    return raw.replaceAll(RegExp(r'\s{2,}'), ' ').trim();
  }
}
