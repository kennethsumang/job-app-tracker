import 'dart:async';

import 'package:connectivity_plus/connectivity_plus.dart';
import 'package:flutter_riverpod/flutter_riverpod.dart';
import 'package:internet_connection_checker_plus/internet_connection_checker_plus.dart';

/// Reactive connectivity state for the online-first UX layer.
enum ConnectivityStatus {
  online,
  offline,

  /// Brief transient state shown after recovering from [offline] so the
  /// global banner can display a "Back online" confirmation pill.
  reconnected,
}

/// Injectable stream of OS network interface changes (`connectivity_plus`).
final connectivityChangesProvider = Provider<Stream<List<ConnectivityResult>>>(
  (ref) => Connectivity().onConnectivityChanged,
);

/// Injectable active internet reachability probe
/// (`internet_connection_checker_plus`).
final internetReachabilityCheckProvider = Provider<Future<bool> Function()>(
  (ref) =>
      () => InternetConnection().hasInternetAccess,
);

class ConnectivityNotifier extends Notifier<ConnectivityStatus> {
  StreamSubscription<List<ConnectivityResult>>? _subscription;
  Timer? _reconnectedTimer;

  @override
  ConnectivityStatus build() {
    final changes = ref.watch(connectivityChangesProvider);
    _subscription?.cancel();
    _subscription = changes.listen(_handleInterfaceChange);

    ref.onDispose(() {
      _subscription?.cancel();
      _reconnectedTimer?.cancel();
    });

    // Trigger an initial non-blocking reachability verification on startup.
    unawaited(recheck());
    return ConnectivityStatus.online;
  }

  Future<void> _handleInterfaceChange(List<ConnectivityResult> results) async {
    final hasAnyInterface =
        results.isNotEmpty &&
        results.any((result) => result != ConnectivityResult.none);

    if (!hasAnyInterface) {
      _markOffline();
      return;
    }

    await recheck();
  }

  /// Verifies real internet reachability (avoiding captive-portal false
  /// positives from `connectivity_plus` alone).
  Future<bool> recheck() async {
    final checkInternet = ref.read(internetReachabilityCheckProvider);
    bool hasAccess;
    try {
      hasAccess = await checkInternet();
    } catch (_) {
      hasAccess = false;
    }

    if (!ref.mounted) return hasAccess;

    if (hasAccess) {
      _markOnline();
    } else {
      _markOffline();
    }
    return hasAccess;
  }

  /// Called reactively when a `Dio` request fails with a connection error.
  void reportNetworkFailure() {
    _markOffline();
  }

  void _markOffline() {
    _reconnectedTimer?.cancel();
    if (state != ConnectivityStatus.offline) {
      state = ConnectivityStatus.offline;
    }
  }

  void _markOnline() {
    if (state == ConnectivityStatus.offline) {
      state = ConnectivityStatus.reconnected;
      _reconnectedTimer?.cancel();
      _reconnectedTimer = Timer(const Duration(seconds: 2), () {
        if (ref.mounted && state == ConnectivityStatus.reconnected) {
          state = ConnectivityStatus.online;
        }
      });
    } else if (state != ConnectivityStatus.reconnected) {
      state = ConnectivityStatus.online;
    }
  }
}

final connectivityProvider =
    NotifierProvider<ConnectivityNotifier, ConnectivityStatus>(
      ConnectivityNotifier.new,
    );

final isOnlineProvider = Provider<bool>(
  (ref) => ref.watch(connectivityProvider) != ConnectivityStatus.offline,
);
