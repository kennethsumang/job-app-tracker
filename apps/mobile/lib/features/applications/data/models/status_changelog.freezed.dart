// GENERATED CODE - DO NOT MODIFY BY HAND
// coverage:ignore-file
// ignore_for_file: type=lint, type=warning, deprecated_member_use, deprecated_member_use_from_same_package
// ignore_for_file: unused_element, deprecated_member_use, deprecated_member_use_from_same_package, use_function_type_syntax_for_parameters, unnecessary_const, avoid_init_to_null, invalid_override_different_default_values_named, prefer_expression_function_bodies, annotate_overrides, invalid_annotation_target, unnecessary_question_mark

part of 'status_changelog.dart';

// **************************************************************************
// FreezedGenerator
// **************************************************************************

// GENERATED CODE - DO NOT MODIFY BY HAND
// dart format off
T _$identity<T>(T value) => value;

/// @nodoc
mixin _$StatusChangelog {

 String get id; String get jobApplicationId; ApplicationStatus get oldStatus; ApplicationStatus get newStatus; DateTime get createdAt;
/// Create a copy of StatusChangelog
/// with the given fields replaced by the non-null parameter values.
@JsonKey(includeFromJson: false, includeToJson: false)
@pragma('vm:prefer-inline')
$StatusChangelogCopyWith<StatusChangelog> get copyWith => _$StatusChangelogCopyWithImpl<StatusChangelog>(this as StatusChangelog, _$identity);

  /// Serializes this StatusChangelog to a JSON map.
  Map<String, dynamic> toJson();


@override
bool operator ==(Object other) {
  final _this = this as StatusChangelog;
  return identical(this, other) || (other.runtimeType == runtimeType&&other is StatusChangelog&&(identical(other.id, _this.id) || other.id == _this.id)&&(identical(other.jobApplicationId, _this.jobApplicationId) || other.jobApplicationId == _this.jobApplicationId)&&(identical(other.oldStatus, _this.oldStatus) || other.oldStatus == _this.oldStatus)&&(identical(other.newStatus, _this.newStatus) || other.newStatus == _this.newStatus)&&(identical(other.createdAt, _this.createdAt) || other.createdAt == _this.createdAt));
}

@JsonKey(includeFromJson: false, includeToJson: false)
@override
int get hashCode {
  final _this = this as StatusChangelog;
  return Object.hash(runtimeType,_this.id,_this.jobApplicationId,_this.oldStatus,_this.newStatus,_this.createdAt);
}

@override
String toString() {
  final _this = this as StatusChangelog;
  return 'StatusChangelog(id: ${_this.id}, jobApplicationId: ${_this.jobApplicationId}, oldStatus: ${_this.oldStatus}, newStatus: ${_this.newStatus}, createdAt: ${_this.createdAt})';
}


}

/// @nodoc
abstract mixin class $StatusChangelogCopyWith<$Res>  {
  factory $StatusChangelogCopyWith(StatusChangelog value, $Res Function(StatusChangelog) _then) = _$StatusChangelogCopyWithImpl;
@useResult
$Res call({
 String id, String jobApplicationId, ApplicationStatus oldStatus, ApplicationStatus newStatus, DateTime createdAt
});




}
/// @nodoc
class _$StatusChangelogCopyWithImpl<$Res>
    implements $StatusChangelogCopyWith<$Res> {
  _$StatusChangelogCopyWithImpl(this._self, this._then);

  final StatusChangelog _self;
  final $Res Function(StatusChangelog) _then;

/// Create a copy of StatusChangelog
/// with the given fields replaced by the non-null parameter values.
@pragma('vm:prefer-inline') @override $Res call({Object? id = null,Object? jobApplicationId = null,Object? oldStatus = null,Object? newStatus = null,Object? createdAt = null,}) {
  return _then(StatusChangelog(
id: null == id ? _self.id : id // ignore: cast_nullable_to_non_nullable
as String,jobApplicationId: null == jobApplicationId ? _self.jobApplicationId : jobApplicationId // ignore: cast_nullable_to_non_nullable
as String,oldStatus: null == oldStatus ? _self.oldStatus : oldStatus // ignore: cast_nullable_to_non_nullable
as ApplicationStatus,newStatus: null == newStatus ? _self.newStatus : newStatus // ignore: cast_nullable_to_non_nullable
as ApplicationStatus,createdAt: null == createdAt ? _self.createdAt : createdAt // ignore: cast_nullable_to_non_nullable
as DateTime,
  ));
}

}


/// Adds pattern-matching-related methods to [StatusChangelog].
extension StatusChangelogPatterns on StatusChangelog {
/// A variant of `map` that fallback to returning `orElse`.
///
/// It is equivalent to doing:
/// ```dart
/// switch (sealedClass) {
///   case final Subclass value:
///     return ...;
///   case _:
///     return orElse();
/// }
/// ```

@optionalTypeArgs TResult maybeMap<TResult extends Object?>(TResult Function( _StatusChangelog value)?  $default,{required TResult orElse(),}){
final _that = this;
switch (_that) {
case _StatusChangelog() when $default != null:
return $default(_that);case _:
  return orElse();

}
}
/// A `switch`-like method, using callbacks.
///
/// Callbacks receives the raw object, upcasted.
/// It is equivalent to doing:
/// ```dart
/// switch (sealedClass) {
///   case final Subclass value:
///     return ...;
///   case final Subclass2 value:
///     return ...;
/// }
/// ```

@optionalTypeArgs TResult map<TResult extends Object?>(TResult Function( _StatusChangelog value)  $default,){
final _that = this;
switch (_that) {
case _StatusChangelog():
return $default(_that);case _:
  throw StateError('Unexpected subclass');

}
}
/// A variant of `map` that fallback to returning `null`.
///
/// It is equivalent to doing:
/// ```dart
/// switch (sealedClass) {
///   case final Subclass value:
///     return ...;
///   case _:
///     return null;
/// }
/// ```

@optionalTypeArgs TResult? mapOrNull<TResult extends Object?>(TResult? Function( _StatusChangelog value)?  $default,){
final _that = this;
switch (_that) {
case _StatusChangelog() when $default != null:
return $default(_that);case _:
  return null;

}
}
/// A variant of `when` that fallback to an `orElse` callback.
///
/// It is equivalent to doing:
/// ```dart
/// switch (sealedClass) {
///   case Subclass(:final field):
///     return ...;
///   case _:
///     return orElse();
/// }
/// ```

@optionalTypeArgs TResult maybeWhen<TResult extends Object?>(TResult Function( String id,  String jobApplicationId,  ApplicationStatus oldStatus,  ApplicationStatus newStatus,  DateTime createdAt)?  $default,{required TResult orElse(),}) {final _that = this;
switch (_that) {
case _StatusChangelog() when $default != null:
return $default(_that.id,_that.jobApplicationId,_that.oldStatus,_that.newStatus,_that.createdAt);case _:
  return orElse();

}
}
/// A `switch`-like method, using callbacks.
///
/// As opposed to `map`, this offers destructuring.
/// It is equivalent to doing:
/// ```dart
/// switch (sealedClass) {
///   case Subclass(:final field):
///     return ...;
///   case Subclass2(:final field2):
///     return ...;
/// }
/// ```

@optionalTypeArgs TResult when<TResult extends Object?>(TResult Function( String id,  String jobApplicationId,  ApplicationStatus oldStatus,  ApplicationStatus newStatus,  DateTime createdAt)  $default,) {final _that = this;
switch (_that) {
case _StatusChangelog():
return $default(_that.id,_that.jobApplicationId,_that.oldStatus,_that.newStatus,_that.createdAt);case _:
  throw StateError('Unexpected subclass');

}
}
/// A variant of `when` that fallback to returning `null`
///
/// It is equivalent to doing:
/// ```dart
/// switch (sealedClass) {
///   case Subclass(:final field):
///     return ...;
///   case _:
///     return null;
/// }
/// ```

@optionalTypeArgs TResult? whenOrNull<TResult extends Object?>(TResult? Function( String id,  String jobApplicationId,  ApplicationStatus oldStatus,  ApplicationStatus newStatus,  DateTime createdAt)?  $default,) {final _that = this;
switch (_that) {
case _StatusChangelog() when $default != null:
return $default(_that.id,_that.jobApplicationId,_that.oldStatus,_that.newStatus,_that.createdAt);case _:
  return null;

}
}

}

/// @nodoc
@JsonSerializable()

class _StatusChangelog implements StatusChangelog {
  const _StatusChangelog({required this.id, required this.jobApplicationId, required this.oldStatus, required this.newStatus, required this.createdAt});
  factory _StatusChangelog.fromJson(Map<String, dynamic> json) => _$StatusChangelogFromJson(json);

@override final  String id;
@override final  String jobApplicationId;
@override final  ApplicationStatus oldStatus;
@override final  ApplicationStatus newStatus;
@override final  DateTime createdAt;

/// Create a copy of StatusChangelog
/// with the given fields replaced by the non-null parameter values.
@override @JsonKey(includeFromJson: false, includeToJson: false)
@pragma('vm:prefer-inline')
_$StatusChangelogCopyWith<_StatusChangelog> get copyWith => __$StatusChangelogCopyWithImpl<_StatusChangelog>(this, _$identity);

@override
Map<String, dynamic> toJson() {
  return _$StatusChangelogToJson(this, );
}

@override
bool operator ==(Object other) {
    return identical(this, other) || (other.runtimeType == runtimeType&&other is _StatusChangelog&&(identical(other.id, id) || other.id == id)&&(identical(other.jobApplicationId, jobApplicationId) || other.jobApplicationId == jobApplicationId)&&(identical(other.oldStatus, oldStatus) || other.oldStatus == oldStatus)&&(identical(other.newStatus, newStatus) || other.newStatus == newStatus)&&(identical(other.createdAt, createdAt) || other.createdAt == createdAt));
}

@JsonKey(includeFromJson: false, includeToJson: false)
@override
int get hashCode {
    return Object.hash(runtimeType,id,jobApplicationId,oldStatus,newStatus,createdAt);
}

@override
String toString() {
    return 'StatusChangelog(id: $id, jobApplicationId: $jobApplicationId, oldStatus: $oldStatus, newStatus: $newStatus, createdAt: $createdAt)';
}


}

/// @nodoc
abstract mixin class _$StatusChangelogCopyWith<$Res> implements $StatusChangelogCopyWith<$Res> {
  factory _$StatusChangelogCopyWith(_StatusChangelog value, $Res Function(_StatusChangelog) _then) = __$StatusChangelogCopyWithImpl;
@override @useResult
$Res call({
 String id, String jobApplicationId, ApplicationStatus oldStatus, ApplicationStatus newStatus, DateTime createdAt
});




}
/// @nodoc
class __$StatusChangelogCopyWithImpl<$Res>
    implements _$StatusChangelogCopyWith<$Res> {
  __$StatusChangelogCopyWithImpl(this._self, this._then);

  final _StatusChangelog _self;
  final $Res Function(_StatusChangelog) _then;

/// Create a copy of StatusChangelog
/// with the given fields replaced by the non-null parameter values.
@override @pragma('vm:prefer-inline') $Res call({Object? id = null,Object? jobApplicationId = null,Object? oldStatus = null,Object? newStatus = null,Object? createdAt = null,}) {
  return _then(_StatusChangelog(
id: null == id ? _self.id : id // ignore: cast_nullable_to_non_nullable
as String,jobApplicationId: null == jobApplicationId ? _self.jobApplicationId : jobApplicationId // ignore: cast_nullable_to_non_nullable
as String,oldStatus: null == oldStatus ? _self.oldStatus : oldStatus // ignore: cast_nullable_to_non_nullable
as ApplicationStatus,newStatus: null == newStatus ? _self.newStatus : newStatus // ignore: cast_nullable_to_non_nullable
as ApplicationStatus,createdAt: null == createdAt ? _self.createdAt : createdAt // ignore: cast_nullable_to_non_nullable
as DateTime,
  ));
}


}

// dart format on
