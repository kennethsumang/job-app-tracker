import 'package:freezed_annotation/freezed_annotation.dart';
import 'package:mobile/features/applications/data/models/application_enums.dart';

part 'status_changelog.freezed.dart';
part 'status_changelog.g.dart';

/// A recorded transition between two application statuses returned by
/// `GET /api/applications/:id/status-changelogs`.
@freezed
abstract class StatusChangelog with _$StatusChangelog {
  const factory StatusChangelog({
    required String id,
    required String jobApplicationId,
    required ApplicationStatus oldStatus,
    required ApplicationStatus newStatus,
    required DateTime createdAt,
  }) = _StatusChangelog;

  factory StatusChangelog.fromJson(Map<String, dynamic> json) =>
      _$StatusChangelogFromJson(json);
}
