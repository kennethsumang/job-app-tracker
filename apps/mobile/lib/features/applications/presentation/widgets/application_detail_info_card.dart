import 'package:material_ui/material_ui.dart';
import 'package:mobile/core/l10n/l10n_extension.dart';
import 'package:mobile/core/utils/date_formatter.dart';
import 'package:mobile/core/utils/safe_url_launcher.dart';
import 'package:mobile/features/applications/data/models/application_enums.dart';
import 'package:mobile/features/applications/data/models/job_application.dart';
import 'package:mobile/features/applications/data/utils/salary_formatter.dart';

/// Information card of the application detail screen: applied/created dates,
/// location, company website, and salary range. Optional rows without a value
/// are omitted.
///
/// Mirrors `ApplicationDetailInfo.tsx` in the React web application.
class ApplicationDetailInfoCard extends StatelessWidget {
  const ApplicationDetailInfoCard({
    super.key,
    required this.application,
    required this.deviceTimezone,
    required this.onOpenWebsite,
    this.preferredSalaryPeriod = kDefaultSalaryPeriod,
  });

  final JobApplication application;
  final String deviceTimezone;
  final ValueChanged<Uri> onOpenWebsite;
  final SalaryPeriod preferredSalaryPeriod;

  @override
  Widget build(BuildContext context) {
    final l10n = context.l10n;
    final theme = Theme.of(context);
    final colorScheme = theme.colorScheme;
    final locale = Localizations.localeOf(context).languageCode;

    final salaryLabel = SalaryFormatter.formatRange(application, l10n);
    final normalizedSalaryLabel = SalaryFormatter.formatNormalizedRange(
      application,
      preferredSalaryPeriod,
      l10n,
    );
    final website = application.companyWebsite?.trim();
    final websiteUri = SafeUrlLauncher.tryParseExternalHttpUri(website);

    final rows = <_DetailRowData>[
      _DetailRowData(
        icon: Icons.send_outlined,
        label: l10n.applicationDetailApplied,
        value: application.appliedAt != null
            ? DateFormatter.formatDateInTimezone(
                application.appliedAt!,
                deviceTimezone,
                locale: locale,
              )
            : '—',
      ),
      _DetailRowData(
        icon: Icons.calendar_today_outlined,
        label: l10n.applicationDetailCreated,
        value: DateFormatter.formatDateInTimezone(
          application.createdAt,
          deviceTimezone,
          locale: locale,
        ),
      ),
      if (application.jobLocation != null &&
          application.jobLocation!.trim().isNotEmpty)
        _DetailRowData(
          icon: Icons.place_outlined,
          label: l10n.applicationDetailLocation,
          value: application.jobLocation!.trim(),
        ),
      if (website != null && website.isNotEmpty)
        _DetailRowData(
          icon: Icons.link_outlined,
          label: l10n.applicationDetailWebsite,
          value: website,
          externalUri: websiteUri,
        ),
      if (salaryLabel != null)
        _DetailRowData(
          icon: Icons.payments_outlined,
          label: l10n.applicationDetailSalary,
          value: salaryLabel,
          secondaryValue: normalizedSalaryLabel,
        ),
    ];

    return Card(
      margin: EdgeInsets.zero,
      shape: RoundedRectangleBorder(
        borderRadius: BorderRadius.circular(12),
        side: BorderSide(color: colorScheme.outlineVariant),
      ),
      color: colorScheme.surface,
      child: Column(
        children: [
          for (var i = 0; i < rows.length; i++) ...[
            _DetailRow(data: rows[i], onOpenWebsite: onOpenWebsite),
            if (i < rows.length - 1)
              Divider(
                height: 1,
                indent: 16,
                endIndent: 16,
                color: colorScheme.outlineVariant,
              ),
          ],
        ],
      ),
    );
  }
}

class _DetailRowData {
  const _DetailRowData({
    required this.icon,
    required this.label,
    required this.value,
    this.secondaryValue,
    this.externalUri,
  });

  final IconData icon;
  final String label;
  final String value;
  final String? secondaryValue;
  final Uri? externalUri;
}

class _DetailRow extends StatelessWidget {
  const _DetailRow({required this.data, required this.onOpenWebsite});

  final _DetailRowData data;
  final ValueChanged<Uri> onOpenWebsite;

  @override
  Widget build(BuildContext context) {
    final theme = Theme.of(context);
    final colorScheme = theme.colorScheme;
    final isLargeText = MediaQuery.textScalerOf(context).scale(1) >= 1.35;

    final labelStyle = theme.textTheme.labelMedium?.copyWith(
      fontWeight: FontWeight.w500,
      color: colorScheme.onSurfaceVariant,
    );

    Widget buildValue() {
      final uri = data.externalUri;
      if (uri != null) {
        return Semantics(
          link: true,
          label: '${data.label}: ${data.value}',
          child: InkWell(
            onTap: () => onOpenWebsite(uri),
            borderRadius: BorderRadius.circular(4),
            child: Padding(
              padding: const EdgeInsets.symmetric(vertical: 2),
              child: Row(
                crossAxisAlignment: CrossAxisAlignment.center,
                children: [
                  Flexible(
                    child: Text(
                      data.value,
                      style: theme.textTheme.bodyMedium?.copyWith(
                        color: colorScheme.primary,
                        decoration: TextDecoration.underline,
                        decorationColor: colorScheme.primary,
                      ),
                    ),
                  ),
                  const SizedBox(width: 4),
                  ExcludeSemantics(
                    child: Icon(
                      Icons.open_in_new_rounded,
                      size: 16,
                      color: colorScheme.primary,
                    ),
                  ),
                ],
              ),
            ),
          ),
        );
      }

      final secondary = data.secondaryValue;
      if (secondary != null) {
        return Column(
          crossAxisAlignment: CrossAxisAlignment.start,
          children: [
            Text(
              data.value,
              style: theme.textTheme.bodyMedium?.copyWith(
                color: colorScheme.onSurface,
              ),
            ),
            const SizedBox(height: 2),
            Text(
              secondary,
              style: theme.textTheme.bodySmall?.copyWith(
                color: colorScheme.onSurfaceVariant,
              ),
            ),
          ],
        );
      }

      return Text(
        data.value,
        style: theme.textTheme.bodyMedium?.copyWith(
          color: colorScheme.onSurface,
        ),
      );
    }

    return ConstrainedBox(
      constraints: const BoxConstraints(minHeight: 48),
      child: Padding(
        padding: const EdgeInsets.symmetric(horizontal: 16, vertical: 12),
        child: Row(
          crossAxisAlignment: CrossAxisAlignment.start,
          children: [
            ExcludeSemantics(
              child: Padding(
                padding: const EdgeInsets.only(top: 2),
                child: Icon(
                  data.icon,
                  size: 20,
                  color: colorScheme.onSurfaceVariant,
                ),
              ),
            ),
            const SizedBox(width: 14),
            if (isLargeText)
              Expanded(
                child: Column(
                  crossAxisAlignment: CrossAxisAlignment.start,
                  children: [
                    Text(data.label, style: labelStyle),
                    const SizedBox(height: 2),
                    buildValue(),
                  ],
                ),
              )
            else ...[
              SizedBox(
                width: 84,
                child: Padding(
                  padding: const EdgeInsets.only(top: 2),
                  child: Text(data.label, style: labelStyle),
                ),
              ),
              const SizedBox(width: 12),
              Expanded(child: buildValue()),
            ],
          ],
        ),
      ),
    );
  }
}
