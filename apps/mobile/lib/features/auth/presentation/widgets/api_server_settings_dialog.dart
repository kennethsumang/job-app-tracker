import 'dart:async';

import 'package:dio/dio.dart';
import 'package:flutter_riverpod/flutter_riverpod.dart';
import 'package:material_ui/material_ui.dart';
import 'package:mobile/core/config/api_server_config_provider.dart';
import 'package:mobile/core/config/api_server_url_validator.dart';
import 'package:mobile/core/l10n/app_localizations.dart';
import 'package:mobile/core/l10n/l10n_extension.dart';

enum _ConnectionTestStatus { idle, testing, success, error }

/// Modal dialog allowing users on the Sign-In screen to configure, test, or
/// reset the API server URL used by all mobile app requests.
class ApiServerSettingsDialog extends ConsumerStatefulWidget {
  const ApiServerSettingsDialog({super.key});

  static Future<bool?> show(BuildContext context) {
    return showDialog<bool>(
      context: context,
      builder: (_) => const ApiServerSettingsDialog(),
    );
  }

  @override
  ConsumerState<ApiServerSettingsDialog> createState() =>
      _ApiServerSettingsDialogState();
}

class _ApiServerSettingsDialogState
    extends ConsumerState<ApiServerSettingsDialog> {
  late final TextEditingController _controller;
  CancelToken? _activeTestCancelToken;
  ApiServerUrlValidationError? _validationError;
  _ConnectionTestStatus _testStatus = _ConnectionTestStatus.idle;
  String? _testedOrigin;
  ApiServerConnectionErrorCode? _testErrorCode;
  bool _isSaving = false;

  @override
  void initState() {
    super.initState();
    final currentCustomUrl = ref.read(customApiServerUrlProvider);
    _controller = TextEditingController(text: currentCustomUrl ?? '');
  }

  @override
  void dispose() {
    _activeTestCancelToken?.cancel();
    _controller.dispose();
    super.dispose();
  }

  bool get _isBusy =>
      _isSaving || _testStatus == _ConnectionTestStatus.testing;

  String? _localizeValidationError(
    ApiServerUrlValidationError? error,
    AppLocalizations l10n,
  ) {
    return switch (error) {
      null => null,
      ApiServerUrlValidationError.empty => l10n.apiServerErrorEmpty,
      ApiServerUrlValidationError.tooLong => l10n.apiServerErrorTooLong,
      ApiServerUrlValidationError.invalidUrl => l10n.apiServerErrorInvalidUrl,
      ApiServerUrlValidationError.invalidProtocol =>
        l10n.apiServerErrorInvalidProtocol,
      ApiServerUrlValidationError.insecureHttp =>
        l10n.apiServerErrorInsecureHttp,
      ApiServerUrlValidationError.credentialsNotAllowed =>
        l10n.apiServerErrorCredentialsNotAllowed,
      ApiServerUrlValidationError.queryOrFragmentNotAllowed =>
        l10n.apiServerErrorQueryOrFragmentNotAllowed,
      ApiServerUrlValidationError.pathNotAllowed =>
        l10n.apiServerErrorPathNotAllowed,
    };
  }

  String _localizeConnectionError(
    ApiServerConnectionErrorCode? code,
    AppLocalizations l10n,
  ) {
    return switch (code) {
      ApiServerConnectionErrorCode.timeout => l10n.apiServerConnectionTimeout,
      ApiServerConnectionErrorCode.invalidResponse =>
        l10n.apiServerConnectionInvalidResponse,
      ApiServerConnectionErrorCode.unreachable ||
      ApiServerConnectionErrorCode.cancelled ||
      null => l10n.apiServerConnectionUnreachable,
    };
  }

  void _handleInputChanged(String _) {
    setState(() {
      if (_validationError != null) _validationError = null;
      if (_testStatus != _ConnectionTestStatus.idle) {
        _testStatus = _ConnectionTestStatus.idle;
        _testedOrigin = null;
        _testErrorCode = null;
      }
    });
  }

  Future<void> _handleTestConnection() async {
    final validation = ApiServerUrlValidator.validate(_controller.text);
    if (!validation.isValid) {
      setState(() {
        _validationError = validation.error;
        _testStatus = _ConnectionTestStatus.idle;
        _testedOrigin = null;
        _testErrorCode = null;
      });
      return;
    }

    _activeTestCancelToken?.cancel();
    final cancelToken = CancelToken();
    _activeTestCancelToken = cancelToken;

    setState(() {
      _validationError = null;
      _testStatus = _ConnectionTestStatus.testing;
      _testedOrigin = null;
      _testErrorCode = null;
    });

    try {
      final tester = ref.read(apiServerConnectionTesterProvider);
      final origin = await tester(
        validation.normalizedUrl!,
        cancelToken: cancelToken,
      );
      if (!mounted || cancelToken.isCancelled) return;
      setState(() {
        _testStatus = _ConnectionTestStatus.success;
        _testedOrigin = origin;
      });
    } on ApiServerConnectionException catch (error) {
      if (!mounted || cancelToken.isCancelled) return;
      if (error.code == ApiServerConnectionErrorCode.cancelled) {
        setState(() => _testStatus = _ConnectionTestStatus.idle);
        return;
      }
      setState(() {
        _testStatus = _ConnectionTestStatus.error;
        _testErrorCode = error.code;
      });
    } catch (_) {
      if (!mounted || cancelToken.isCancelled) return;
      setState(() {
        _testStatus = _ConnectionTestStatus.error;
        _testErrorCode = ApiServerConnectionErrorCode.unreachable;
      });
    } finally {
      if (_activeTestCancelToken == cancelToken) {
        _activeTestCancelToken = null;
      }
    }
  }

  Future<void> _handleSave() async {
    if (_isBusy) return;
    final validation = ApiServerUrlValidator.validate(_controller.text);
    if (!validation.isValid) {
      setState(() => _validationError = validation.error);
      return;
    }

    _activeTestCancelToken?.cancel();
    setState(() {
      _validationError = null;
      _isSaving = true;
    });

    try {
      await ref
          .read(customApiServerUrlProvider.notifier)
          .setCustomUrl(validation.normalizedUrl!);
      if (!mounted) return;
      Navigator.of(context).pop(true);
    } on ApiServerUrlValidationException catch (error) {
      if (!mounted) return;
      setState(() {
        _isSaving = false;
        _validationError = error.error;
      });
    } catch (_) {
      if (!mounted) return;
      setState(() => _isSaving = false);
    }
  }

  Future<void> _handleReset() async {
    if (_isBusy) return;
    _activeTestCancelToken?.cancel();
    setState(() => _isSaving = true);

    try {
      await ref.read(customApiServerUrlProvider.notifier).resetToDefault();
      if (!mounted) return;
      Navigator.of(context).pop(true);
    } catch (_) {
      if (!mounted) return;
      setState(() => _isSaving = false);
    }
  }

  void _handleCancel() {
    _activeTestCancelToken?.cancel();
    Navigator.of(context).pop(false);
  }

  @override
  Widget build(BuildContext context) {
    final l10n = context.l10n;
    final theme = Theme.of(context);
    final colorScheme = theme.colorScheme;
    final currentCustomUrl = ref.watch(customApiServerUrlProvider);
    final validationMessage = _localizeValidationError(_validationError, l10n);
    final hasInput = _controller.text.trim().isNotEmpty;
    final canReset = currentCustomUrl != null || hasInput;

    return PopScope(
      canPop: !_isSaving,
      child: AlertDialog(
        title: Text(l10n.apiServerDialogTitle),
        content: SingleChildScrollView(
          child: Column(
            mainAxisSize: MainAxisSize.min,
            crossAxisAlignment: CrossAxisAlignment.stretch,
            children: [
              Text(
                l10n.apiServerDialogDescription,
                style: theme.textTheme.bodyMedium?.copyWith(
                  color: colorScheme.onSurfaceVariant,
                ),
              ),
              const SizedBox(height: 8),
              Text(
                currentCustomUrl != null
                    ? l10n.apiServerCurrentCustom(currentCustomUrl)
                    : l10n.apiServerCurrentDefault,
                style: theme.textTheme.bodySmall?.copyWith(
                  color: colorScheme.onSurfaceVariant,
                ),
              ),
              const SizedBox(height: 16),
              TextField(
                controller: _controller,
                enabled: !_isBusy,
                autofocus: true,
                keyboardType: TextInputType.url,
                autocorrect: false,
                enableSuggestions: false,
                maxLength: ApiServerUrlValidator.maxLength,
                textInputAction: TextInputAction.done,
                onChanged: _handleInputChanged,
                onSubmitted: (_) => unawaited(_handleSave()),
                decoration: InputDecoration(
                  labelText: l10n.apiServerUrlLabel,
                  hintText: l10n.apiServerUrlPlaceholder,
                  helperText: validationMessage == null
                      ? l10n.apiServerUrlHelper
                      : null,
                  helperMaxLines: 3,
                  errorText: validationMessage,
                  errorMaxLines: 3,
                  counterText: '',
                  suffixIcon: _controller.text.isNotEmpty && !_isBusy
                      ? IconButton(
                          tooltip: l10n.apiServerClearUrlTooltip,
                          onPressed: () {
                            _controller.clear();
                            _handleInputChanged('');
                          },
                          icon: const Icon(Icons.clear_rounded),
                        )
                      : null,
                ),
              ),
              const SizedBox(height: 12),
              Wrap(
                alignment: WrapAlignment.spaceBetween,
                crossAxisAlignment: WrapCrossAlignment.center,
                spacing: 8,
                runSpacing: 8,
                children: [
                  OutlinedButton.icon(
                    onPressed: _isBusy || !hasInput
                        ? null
                        : () => unawaited(_handleTestConnection()),
                    icon: _testStatus == _ConnectionTestStatus.testing
                        ? const SizedBox(
                            width: 16,
                            height: 16,
                            child: CircularProgressIndicator(strokeWidth: 2),
                          )
                        : const Icon(Icons.wifi_tethering_rounded, size: 18),
                    label: Text(
                      _testStatus == _ConnectionTestStatus.testing
                          ? l10n.apiServerTestingConnection
                          : l10n.apiServerTestConnection,
                    ),
                  ),
                  TextButton(
                    onPressed: _isBusy || !canReset
                        ? null
                        : () => unawaited(_handleReset()),
                    child: Text(l10n.apiServerResetToDefault),
                  ),
                ],
              ),
              if (_testStatus == _ConnectionTestStatus.success &&
                  _testedOrigin != null) ...[
                const SizedBox(height: 12),
                Semantics(
                  liveRegion: true,
                  child: DecoratedBox(
                    decoration: BoxDecoration(
                      color: colorScheme.primaryContainer,
                      borderRadius: BorderRadius.circular(8),
                    ),
                    child: Padding(
                      padding: const EdgeInsets.symmetric(
                        horizontal: 12,
                        vertical: 10,
                      ),
                      child: Row(
                        children: [
                          Icon(
                            Icons.check_circle_outline_rounded,
                            size: 18,
                            color: colorScheme.onPrimaryContainer,
                          ),
                          const SizedBox(width: 8),
                          Expanded(
                            child: Text(
                              l10n.apiServerConnectionSuccess(_testedOrigin!),
                              style: theme.textTheme.bodySmall?.copyWith(
                                color: colorScheme.onPrimaryContainer,
                              ),
                            ),
                          ),
                        ],
                      ),
                    ),
                  ),
                ),
              ],
              if (_testStatus == _ConnectionTestStatus.error) ...[
                const SizedBox(height: 12),
                Semantics(
                  liveRegion: true,
                  child: DecoratedBox(
                    decoration: BoxDecoration(
                      color: colorScheme.errorContainer,
                      borderRadius: BorderRadius.circular(8),
                    ),
                    child: Padding(
                      padding: const EdgeInsets.symmetric(
                        horizontal: 12,
                        vertical: 10,
                      ),
                      child: Row(
                        children: [
                          Icon(
                            Icons.error_outline_rounded,
                            size: 18,
                            color: colorScheme.onErrorContainer,
                          ),
                          const SizedBox(width: 8),
                          Expanded(
                            child: Text(
                              _localizeConnectionError(_testErrorCode, l10n),
                              style: theme.textTheme.bodySmall?.copyWith(
                                color: colorScheme.onErrorContainer,
                              ),
                            ),
                          ),
                        ],
                      ),
                    ),
                  ),
                ),
              ],
            ],
          ),
        ),
        actions: [
          Row(
            children: [
              Expanded(
                child: OutlinedButton(
                  onPressed: _isSaving ? null : _handleCancel,
                  child: Text(l10n.apiServerCancel),
                ),
              ),
              const SizedBox(width: 12),
              Expanded(
                child: FilledButton(
                  onPressed: _isBusy ? null : () => unawaited(_handleSave()),
                  child: _isSaving
                      ? const SizedBox(
                          width: 20,
                          height: 20,
                          child: CircularProgressIndicator(
                            strokeWidth: 2,
                            color: Colors.white,
                          ),
                        )
                      : Text(l10n.apiServerSave),
                ),
              ),
            ],
          ),
        ],
      ),
    );
  }
}
