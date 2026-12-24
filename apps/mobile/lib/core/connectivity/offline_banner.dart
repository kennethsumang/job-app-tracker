import 'package:flutter_riverpod/flutter_riverpod.dart';
import 'package:material_ui/material_ui.dart';
import 'package:mobile/core/connectivity/connectivity_provider.dart';
import 'package:mobile/core/l10n/l10n_extension.dart';

/// Persistent, non-blocking top banner rendered above app content when the
/// device loses internet connectivity, flashing a brief confirmation pill when
/// connectivity returns.
class OfflineBanner extends ConsumerWidget {
  const OfflineBanner({super.key});

  @override
  Widget build(BuildContext context, WidgetRef ref) {
    final status = ref.watch(connectivityProvider);
    final isVisible = status != ConnectivityStatus.online;
    final colorScheme = Theme.of(context).colorScheme;
    final l10n = context.l10n;

    final isOffline = status == ConnectivityStatus.offline;
    final backgroundColor = isOffline
        ? colorScheme.errorContainer
        : colorScheme.primaryContainer;
    final foregroundColor = isOffline
        ? colorScheme.onErrorContainer
        : colorScheme.onPrimaryContainer;

    return AnimatedSize(
      duration: const Duration(milliseconds: 220),
      curve: Curves.easeInOut,
      child: isVisible
          ? Material(
              color: backgroundColor,
              child: SafeArea(
                bottom: false,
                child: Semantics(
                  liveRegion: true,
                  child: Container(
                    width: double.infinity,
                    padding: const EdgeInsets.symmetric(
                      horizontal: 16,
                      vertical: 10,
                    ),
                    child: Row(
                      children: [
                        Icon(
                          isOffline
                              ? Icons.wifi_off_rounded
                              : Icons.wifi_rounded,
                          size: 18,
                          color: foregroundColor,
                        ),
                        const SizedBox(width: 10),
                        Expanded(
                          child: Text(
                            isOffline
                                ? l10n.offlineBannerMessage
                                : l10n.onlineBannerRestored,
                            style: Theme.of(context).textTheme.bodySmall
                                ?.copyWith(
                                  color: foregroundColor,
                                  fontWeight: FontWeight.w600,
                                ),
                          ),
                        ),
                        if (isOffline)
                          TextButton(
                            onPressed: () => ref
                                .read(connectivityProvider.notifier)
                                .recheck(),
                            style: TextButton.styleFrom(
                              foregroundColor: foregroundColor,
                              padding: const EdgeInsets.symmetric(
                                horizontal: 10,
                                vertical: 4,
                              ),
                              minimumSize: Size.zero,
                              tapTargetSize: MaterialTapTargetSize.shrinkWrap,
                            ),
                            child: Text(l10n.retryAction),
                          ),
                      ],
                    ),
                  ),
                ),
              ),
            )
          : const SizedBox.shrink(),
    );
  }
}
