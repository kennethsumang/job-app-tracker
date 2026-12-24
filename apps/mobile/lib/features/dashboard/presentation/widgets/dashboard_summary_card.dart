import 'package:material_ui/material_ui.dart';
import 'package:mobile/core/theme/dashboard_colors.dart';

/// Colored Dashboard summary tile displaying an icon, a metric count (or
/// loading skeleton / unavailable em-dash), and a label.
///
/// Mirrors `DashboardSummaryCard.tsx` with WCAG 2.1 AA contrast palettes and
/// reduced-motion-aware loading skeletons.
class DashboardSummaryCard extends StatelessWidget {
  const DashboardSummaryCard({
    super.key,
    required this.icon,
    required this.label,
    required this.count,
    required this.isLoading,
    required this.palette,
    required this.semanticLabel,
    this.onTap,
  });

  final IconData icon;
  final String label;
  final int? count;
  final bool isLoading;
  final DashboardTilePalette palette;
  final String semanticLabel;
  final VoidCallback? onTap;

  @override
  Widget build(BuildContext context) {
    final theme = Theme.of(context);
    final showSkeleton = isLoading && count == null;
    final showUnavailable = !isLoading && count == null;

    return Semantics(
      container: true,
      button: true,
      enabled: onTap != null,
      label: semanticLabel,
      excludeSemantics: true,
      child: Material(
        color: palette.background,
        borderRadius: BorderRadius.circular(12),
        clipBehavior: Clip.antiAlias,
        child: InkWell(
          onTap: onTap,
          child: Padding(
            padding: const EdgeInsets.all(16),
            child: Column(
              crossAxisAlignment: CrossAxisAlignment.start,
              mainAxisAlignment: MainAxisAlignment.center,
              children: [
                ExcludeSemantics(
                  child: Icon(icon, size: 28, color: palette.foreground),
                ),
                const SizedBox(height: 10),
                if (showSkeleton)
                  _CountSkeleton(color: palette.skeletonColor)
                else
                  Text(
                    showUnavailable ? '—' : '$count',
                    style: theme.textTheme.headlineMedium?.copyWith(
                      color: palette.foreground,
                      fontWeight: FontWeight.w700,
                      height: 1.1,
                    ),
                  ),
                const SizedBox(height: 6),
                Text(
                  label,
                  style: theme.textTheme.bodyMedium?.copyWith(
                    color: palette.secondaryForeground,
                    fontWeight: FontWeight.w500,
                  ),
                ),
              ],
            ),
          ),
        ),
      ),
    );
  }
}

class _CountSkeleton extends StatefulWidget {
  const _CountSkeleton({required this.color});

  final Color color;

  @override
  State<_CountSkeleton> createState() => _CountSkeletonState();
}

class _CountSkeletonState extends State<_CountSkeleton>
    with SingleTickerProviderStateMixin {
  AnimationController? _controller;
  Animation<double>? _opacity;

  @override
  void didChangeDependencies() {
    super.didChangeDependencies();
    final disableAnimations = MediaQuery.disableAnimationsOf(context);
    if (disableAnimations) {
      _controller?.dispose();
      _controller = null;
      _opacity = null;
    } else if (_controller == null) {
      final controller = AnimationController(
        vsync: this,
        duration: const Duration(milliseconds: 900),
      )..repeat(reverse: true);
      _controller = controller;
      _opacity = Tween<double>(begin: 0.45, end: 0.9).animate(
        CurvedAnimation(parent: controller, curve: Curves.easeInOut),
      );
    }
  }

  @override
  void dispose() {
    _controller?.dispose();
    super.dispose();
  }

  @override
  Widget build(BuildContext context) {
    final placeholder = DecoratedBox(
      decoration: BoxDecoration(
        color: widget.color,
        borderRadius: BorderRadius.circular(6),
      ),
      child: const SizedBox(width: 48, height: 32),
    );

    final opacity = _opacity;
    if (opacity == null) {
      return placeholder;
    }

    return FadeTransition(opacity: opacity, child: placeholder);
  }
}
