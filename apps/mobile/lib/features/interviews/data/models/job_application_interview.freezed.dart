// GENERATED CODE - DO NOT MODIFY BY HAND
// coverage:ignore-file
// ignore_for_file: type=lint, type=warning, deprecated_member_use, deprecated_member_use_from_same_package
// ignore_for_file: unused_element, deprecated_member_use, deprecated_member_use_from_same_package, use_function_type_syntax_for_parameters, unnecessary_const, avoid_init_to_null, invalid_override_different_default_values_named, prefer_expression_function_bodies, annotate_overrides, invalid_annotation_target, unnecessary_question_mark

part of 'job_application_interview.dart';

// **************************************************************************
// FreezedGenerator
// **************************************************************************

// GENERATED CODE - DO NOT MODIFY BY HAND
// dart format off
T _$identity<T>(T value) => value;

/// @nodoc
mixin _$JobApplicationInterview {

 String get id; String get applicationId; InterviewType get type; DateTime? get scheduledAt; String? get timezone; String? get location; String? get notes; DateTime get createdAt; DateTime? get updatedAt;
/// Create a copy of JobApplicationInterview
/// with the given fields replaced by the non-null parameter values.
@JsonKey(includeFromJson: false, includeToJson: false)
@pragma('vm:prefer-inline')
$JobApplicationInterviewCopyWith<JobApplicationInterview> get copyWith => _$JobApplicationInterviewCopyWithImpl<JobApplicationInterview>(this as JobApplicationInterview, _$identity);

  /// Serializes this JobApplicationInterview to a JSON map.
  Map<String, dynamic> toJson();


@override
bool operator ==(Object other) {
  final _this = this as JobApplicationInterview;
  return identical(this, other) || (other.runtimeType == runtimeType&&other is JobApplicationInterview&&(identical(other.id, _this.id) || other.id == _this.id)&&(identical(other.applicationId, _this.applicationId) || other.applicationId == _this.applicationId)&&(identical(other.type, _this.type) || other.type == _this.type)&&(identical(other.scheduledAt, _this.scheduledAt) || other.scheduledAt == _this.scheduledAt)&&(identical(other.timezone, _this.timezone) || other.timezone == _this.timezone)&&(identical(other.location, _this.location) || other.location == _this.location)&&(identical(other.notes, _this.notes) || other.notes == _this.notes)&&(identical(other.createdAt, _this.createdAt) || other.createdAt == _this.createdAt)&&(identical(other.updatedAt, _this.updatedAt) || other.updatedAt == _this.updatedAt));
}

@JsonKey(includeFromJson: false, includeToJson: false)
@override
int get hashCode {
  final _this = this as JobApplicationInterview;
  return Object.hash(runtimeType,_this.id,_this.applicationId,_this.type,_this.scheduledAt,_this.timezone,_this.location,_this.notes,_this.createdAt,_this.updatedAt);
}

@override
String toString() {
  final _this = this as JobApplicationInterview;
  return 'JobApplicationInterview(id: ${_this.id}, applicationId: ${_this.applicationId}, type: ${_this.type}, scheduledAt: ${_this.scheduledAt}, timezone: ${_this.timezone}, location: ${_this.location}, notes: ${_this.notes}, createdAt: ${_this.createdAt}, updatedAt: ${_this.updatedAt})';
}


}

/// @nodoc
abstract mixin class $JobApplicationInterviewCopyWith<$Res>  {
  factory $JobApplicationInterviewCopyWith(JobApplicationInterview value, $Res Function(JobApplicationInterview) _then) = _$JobApplicationInterviewCopyWithImpl;
@useResult
$Res call({
 String id, String applicationId, InterviewType type, DateTime? scheduledAt, String? timezone, String? location, String? notes, DateTime createdAt, DateTime? updatedAt
});




}
/// @nodoc
class _$JobApplicationInterviewCopyWithImpl<$Res>
    implements $JobApplicationInterviewCopyWith<$Res> {
  _$JobApplicationInterviewCopyWithImpl(this._self, this._then);

  final JobApplicationInterview _self;
  final $Res Function(JobApplicationInterview) _then;

/// Create a copy of JobApplicationInterview
/// with the given fields replaced by the non-null parameter values.
@pragma('vm:prefer-inline') @override $Res call({Object? id = null,Object? applicationId = null,Object? type = null,Object? scheduledAt = freezed,Object? timezone = freezed,Object? location = freezed,Object? notes = freezed,Object? createdAt = null,Object? updatedAt = freezed,}) {
  return _then(JobApplicationInterview(
id: null == id ? _self.id : id // ignore: cast_nullable_to_non_nullable
as String,applicationId: null == applicationId ? _self.applicationId : applicationId // ignore: cast_nullable_to_non_nullable
as String,type: null == type ? _self.type : type // ignore: cast_nullable_to_non_nullable
as InterviewType,scheduledAt: freezed == scheduledAt ? _self.scheduledAt : scheduledAt // ignore: cast_nullable_to_non_nullable
as DateTime?,timezone: freezed == timezone ? _self.timezone : timezone // ignore: cast_nullable_to_non_nullable
as String?,location: freezed == location ? _self.location : location // ignore: cast_nullable_to_non_nullable
as String?,notes: freezed == notes ? _self.notes : notes // ignore: cast_nullable_to_non_nullable
as String?,createdAt: null == createdAt ? _self.createdAt : createdAt // ignore: cast_nullable_to_non_nullable
as DateTime,updatedAt: freezed == updatedAt ? _self.updatedAt : updatedAt // ignore: cast_nullable_to_non_nullable
as DateTime?,
  ));
}

}


/// Adds pattern-matching-related methods to [JobApplicationInterview].
extension JobApplicationInterviewPatterns on JobApplicationInterview {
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

@optionalTypeArgs TResult maybeMap<TResult extends Object?>(TResult Function( _JobApplicationInterview value)?  $default,{required TResult orElse(),}){
final _that = this;
switch (_that) {
case _JobApplicationInterview() when $default != null:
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

@optionalTypeArgs TResult map<TResult extends Object?>(TResult Function( _JobApplicationInterview value)  $default,){
final _that = this;
switch (_that) {
case _JobApplicationInterview():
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

@optionalTypeArgs TResult? mapOrNull<TResult extends Object?>(TResult? Function( _JobApplicationInterview value)?  $default,){
final _that = this;
switch (_that) {
case _JobApplicationInterview() when $default != null:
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

@optionalTypeArgs TResult maybeWhen<TResult extends Object?>(TResult Function( String id,  String applicationId,  InterviewType type,  DateTime? scheduledAt,  String? timezone,  String? location,  String? notes,  DateTime createdAt,  DateTime? updatedAt)?  $default,{required TResult orElse(),}) {final _that = this;
switch (_that) {
case _JobApplicationInterview() when $default != null:
return $default(_that.id,_that.applicationId,_that.type,_that.scheduledAt,_that.timezone,_that.location,_that.notes,_that.createdAt,_that.updatedAt);case _:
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

@optionalTypeArgs TResult when<TResult extends Object?>(TResult Function( String id,  String applicationId,  InterviewType type,  DateTime? scheduledAt,  String? timezone,  String? location,  String? notes,  DateTime createdAt,  DateTime? updatedAt)  $default,) {final _that = this;
switch (_that) {
case _JobApplicationInterview():
return $default(_that.id,_that.applicationId,_that.type,_that.scheduledAt,_that.timezone,_that.location,_that.notes,_that.createdAt,_that.updatedAt);case _:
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

@optionalTypeArgs TResult? whenOrNull<TResult extends Object?>(TResult? Function( String id,  String applicationId,  InterviewType type,  DateTime? scheduledAt,  String? timezone,  String? location,  String? notes,  DateTime createdAt,  DateTime? updatedAt)?  $default,) {final _that = this;
switch (_that) {
case _JobApplicationInterview() when $default != null:
return $default(_that.id,_that.applicationId,_that.type,_that.scheduledAt,_that.timezone,_that.location,_that.notes,_that.createdAt,_that.updatedAt);case _:
  return null;

}
}

}

/// @nodoc
@JsonSerializable()

class _JobApplicationInterview implements JobApplicationInterview {
  const _JobApplicationInterview({required this.id, required this.applicationId, required this.type, this.scheduledAt, this.timezone, this.location, this.notes, required this.createdAt, this.updatedAt});
  factory _JobApplicationInterview.fromJson(Map<String, dynamic> json) => _$JobApplicationInterviewFromJson(json);

@override final  String id;
@override final  String applicationId;
@override final  InterviewType type;
@override final  DateTime? scheduledAt;
@override final  String? timezone;
@override final  String? location;
@override final  String? notes;
@override final  DateTime createdAt;
@override final  DateTime? updatedAt;

/// Create a copy of JobApplicationInterview
/// with the given fields replaced by the non-null parameter values.
@override @JsonKey(includeFromJson: false, includeToJson: false)
@pragma('vm:prefer-inline')
_$JobApplicationInterviewCopyWith<_JobApplicationInterview> get copyWith => __$JobApplicationInterviewCopyWithImpl<_JobApplicationInterview>(this, _$identity);

@override
Map<String, dynamic> toJson() {
  return _$JobApplicationInterviewToJson(this, );
}

@override
bool operator ==(Object other) {
    return identical(this, other) || (other.runtimeType == runtimeType&&other is _JobApplicationInterview&&(identical(other.id, id) || other.id == id)&&(identical(other.applicationId, applicationId) || other.applicationId == applicationId)&&(identical(other.type, type) || other.type == type)&&(identical(other.scheduledAt, scheduledAt) || other.scheduledAt == scheduledAt)&&(identical(other.timezone, timezone) || other.timezone == timezone)&&(identical(other.location, location) || other.location == location)&&(identical(other.notes, notes) || other.notes == notes)&&(identical(other.createdAt, createdAt) || other.createdAt == createdAt)&&(identical(other.updatedAt, updatedAt) || other.updatedAt == updatedAt));
}

@JsonKey(includeFromJson: false, includeToJson: false)
@override
int get hashCode {
    return Object.hash(runtimeType,id,applicationId,type,scheduledAt,timezone,location,notes,createdAt,updatedAt);
}

@override
String toString() {
    return 'JobApplicationInterview(id: $id, applicationId: $applicationId, type: $type, scheduledAt: $scheduledAt, timezone: $timezone, location: $location, notes: $notes, createdAt: $createdAt, updatedAt: $updatedAt)';
}


}

/// @nodoc
abstract mixin class _$JobApplicationInterviewCopyWith<$Res> implements $JobApplicationInterviewCopyWith<$Res> {
  factory _$JobApplicationInterviewCopyWith(_JobApplicationInterview value, $Res Function(_JobApplicationInterview) _then) = __$JobApplicationInterviewCopyWithImpl;
@override @useResult
$Res call({
 String id, String applicationId, InterviewType type, DateTime? scheduledAt, String? timezone, String? location, String? notes, DateTime createdAt, DateTime? updatedAt
});




}
/// @nodoc
class __$JobApplicationInterviewCopyWithImpl<$Res>
    implements _$JobApplicationInterviewCopyWith<$Res> {
  __$JobApplicationInterviewCopyWithImpl(this._self, this._then);

  final _JobApplicationInterview _self;
  final $Res Function(_JobApplicationInterview) _then;

/// Create a copy of JobApplicationInterview
/// with the given fields replaced by the non-null parameter values.
@override @pragma('vm:prefer-inline') $Res call({Object? id = null,Object? applicationId = null,Object? type = null,Object? scheduledAt = freezed,Object? timezone = freezed,Object? location = freezed,Object? notes = freezed,Object? createdAt = null,Object? updatedAt = freezed,}) {
  return _then(_JobApplicationInterview(
id: null == id ? _self.id : id // ignore: cast_nullable_to_non_nullable
as String,applicationId: null == applicationId ? _self.applicationId : applicationId // ignore: cast_nullable_to_non_nullable
as String,type: null == type ? _self.type : type // ignore: cast_nullable_to_non_nullable
as InterviewType,scheduledAt: freezed == scheduledAt ? _self.scheduledAt : scheduledAt // ignore: cast_nullable_to_non_nullable
as DateTime?,timezone: freezed == timezone ? _self.timezone : timezone // ignore: cast_nullable_to_non_nullable
as String?,location: freezed == location ? _self.location : location // ignore: cast_nullable_to_non_nullable
as String?,notes: freezed == notes ? _self.notes : notes // ignore: cast_nullable_to_non_nullable
as String?,createdAt: null == createdAt ? _self.createdAt : createdAt // ignore: cast_nullable_to_non_nullable
as DateTime,updatedAt: freezed == updatedAt ? _self.updatedAt : updatedAt // ignore: cast_nullable_to_non_nullable
as DateTime?,
  ));
}


}


/// @nodoc
mixin _$CreateInterviewRequest {

 InterviewType get type; String get scheduledAt; String get timezone;@JsonKey(includeIfNull: false) String? get location;@JsonKey(includeIfNull: false) String? get notes;
/// Create a copy of CreateInterviewRequest
/// with the given fields replaced by the non-null parameter values.
@JsonKey(includeFromJson: false, includeToJson: false)
@pragma('vm:prefer-inline')
$CreateInterviewRequestCopyWith<CreateInterviewRequest> get copyWith => _$CreateInterviewRequestCopyWithImpl<CreateInterviewRequest>(this as CreateInterviewRequest, _$identity);

  /// Serializes this CreateInterviewRequest to a JSON map.
  Map<String, dynamic> toJson();


@override
bool operator ==(Object other) {
  final _this = this as CreateInterviewRequest;
  return identical(this, other) || (other.runtimeType == runtimeType&&other is CreateInterviewRequest&&(identical(other.type, _this.type) || other.type == _this.type)&&(identical(other.scheduledAt, _this.scheduledAt) || other.scheduledAt == _this.scheduledAt)&&(identical(other.timezone, _this.timezone) || other.timezone == _this.timezone)&&(identical(other.location, _this.location) || other.location == _this.location)&&(identical(other.notes, _this.notes) || other.notes == _this.notes));
}

@JsonKey(includeFromJson: false, includeToJson: false)
@override
int get hashCode {
  final _this = this as CreateInterviewRequest;
  return Object.hash(runtimeType,_this.type,_this.scheduledAt,_this.timezone,_this.location,_this.notes);
}

@override
String toString() {
  final _this = this as CreateInterviewRequest;
  return 'CreateInterviewRequest(type: ${_this.type}, scheduledAt: ${_this.scheduledAt}, timezone: ${_this.timezone}, location: ${_this.location}, notes: ${_this.notes})';
}


}

/// @nodoc
abstract mixin class $CreateInterviewRequestCopyWith<$Res>  {
  factory $CreateInterviewRequestCopyWith(CreateInterviewRequest value, $Res Function(CreateInterviewRequest) _then) = _$CreateInterviewRequestCopyWithImpl;
@useResult
$Res call({
 InterviewType type, String scheduledAt, String timezone,@JsonKey(includeIfNull: false) String? location,@JsonKey(includeIfNull: false) String? notes
});




}
/// @nodoc
class _$CreateInterviewRequestCopyWithImpl<$Res>
    implements $CreateInterviewRequestCopyWith<$Res> {
  _$CreateInterviewRequestCopyWithImpl(this._self, this._then);

  final CreateInterviewRequest _self;
  final $Res Function(CreateInterviewRequest) _then;

/// Create a copy of CreateInterviewRequest
/// with the given fields replaced by the non-null parameter values.
@pragma('vm:prefer-inline') @override $Res call({Object? type = null,Object? scheduledAt = null,Object? timezone = null,Object? location = freezed,Object? notes = freezed,}) {
  return _then(CreateInterviewRequest(
type: null == type ? _self.type : type // ignore: cast_nullable_to_non_nullable
as InterviewType,scheduledAt: null == scheduledAt ? _self.scheduledAt : scheduledAt // ignore: cast_nullable_to_non_nullable
as String,timezone: null == timezone ? _self.timezone : timezone // ignore: cast_nullable_to_non_nullable
as String,location: freezed == location ? _self.location : location // ignore: cast_nullable_to_non_nullable
as String?,notes: freezed == notes ? _self.notes : notes // ignore: cast_nullable_to_non_nullable
as String?,
  ));
}

}


/// Adds pattern-matching-related methods to [CreateInterviewRequest].
extension CreateInterviewRequestPatterns on CreateInterviewRequest {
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

@optionalTypeArgs TResult maybeMap<TResult extends Object?>(TResult Function( _CreateInterviewRequest value)?  $default,{required TResult orElse(),}){
final _that = this;
switch (_that) {
case _CreateInterviewRequest() when $default != null:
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

@optionalTypeArgs TResult map<TResult extends Object?>(TResult Function( _CreateInterviewRequest value)  $default,){
final _that = this;
switch (_that) {
case _CreateInterviewRequest():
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

@optionalTypeArgs TResult? mapOrNull<TResult extends Object?>(TResult? Function( _CreateInterviewRequest value)?  $default,){
final _that = this;
switch (_that) {
case _CreateInterviewRequest() when $default != null:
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

@optionalTypeArgs TResult maybeWhen<TResult extends Object?>(TResult Function( InterviewType type,  String scheduledAt,  String timezone, @JsonKey(includeIfNull: false)  String? location, @JsonKey(includeIfNull: false)  String? notes)?  $default,{required TResult orElse(),}) {final _that = this;
switch (_that) {
case _CreateInterviewRequest() when $default != null:
return $default(_that.type,_that.scheduledAt,_that.timezone,_that.location,_that.notes);case _:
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

@optionalTypeArgs TResult when<TResult extends Object?>(TResult Function( InterviewType type,  String scheduledAt,  String timezone, @JsonKey(includeIfNull: false)  String? location, @JsonKey(includeIfNull: false)  String? notes)  $default,) {final _that = this;
switch (_that) {
case _CreateInterviewRequest():
return $default(_that.type,_that.scheduledAt,_that.timezone,_that.location,_that.notes);case _:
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

@optionalTypeArgs TResult? whenOrNull<TResult extends Object?>(TResult? Function( InterviewType type,  String scheduledAt,  String timezone, @JsonKey(includeIfNull: false)  String? location, @JsonKey(includeIfNull: false)  String? notes)?  $default,) {final _that = this;
switch (_that) {
case _CreateInterviewRequest() when $default != null:
return $default(_that.type,_that.scheduledAt,_that.timezone,_that.location,_that.notes);case _:
  return null;

}
}

}

/// @nodoc
@JsonSerializable()

class _CreateInterviewRequest implements CreateInterviewRequest {
  const _CreateInterviewRequest({required this.type, required this.scheduledAt, required this.timezone, @JsonKey(includeIfNull: false) this.location, @JsonKey(includeIfNull: false) this.notes});
  factory _CreateInterviewRequest.fromJson(Map<String, dynamic> json) => _$CreateInterviewRequestFromJson(json);

@override final  InterviewType type;
@override final  String scheduledAt;
@override final  String timezone;
@override@JsonKey(includeIfNull: false) final  String? location;
@override@JsonKey(includeIfNull: false) final  String? notes;

/// Create a copy of CreateInterviewRequest
/// with the given fields replaced by the non-null parameter values.
@override @JsonKey(includeFromJson: false, includeToJson: false)
@pragma('vm:prefer-inline')
_$CreateInterviewRequestCopyWith<_CreateInterviewRequest> get copyWith => __$CreateInterviewRequestCopyWithImpl<_CreateInterviewRequest>(this, _$identity);

@override
Map<String, dynamic> toJson() {
  return _$CreateInterviewRequestToJson(this, );
}

@override
bool operator ==(Object other) {
    return identical(this, other) || (other.runtimeType == runtimeType&&other is _CreateInterviewRequest&&(identical(other.type, type) || other.type == type)&&(identical(other.scheduledAt, scheduledAt) || other.scheduledAt == scheduledAt)&&(identical(other.timezone, timezone) || other.timezone == timezone)&&(identical(other.location, location) || other.location == location)&&(identical(other.notes, notes) || other.notes == notes));
}

@JsonKey(includeFromJson: false, includeToJson: false)
@override
int get hashCode {
    return Object.hash(runtimeType,type,scheduledAt,timezone,location,notes);
}

@override
String toString() {
    return 'CreateInterviewRequest(type: $type, scheduledAt: $scheduledAt, timezone: $timezone, location: $location, notes: $notes)';
}


}

/// @nodoc
abstract mixin class _$CreateInterviewRequestCopyWith<$Res> implements $CreateInterviewRequestCopyWith<$Res> {
  factory _$CreateInterviewRequestCopyWith(_CreateInterviewRequest value, $Res Function(_CreateInterviewRequest) _then) = __$CreateInterviewRequestCopyWithImpl;
@override @useResult
$Res call({
 InterviewType type, String scheduledAt, String timezone,@JsonKey(includeIfNull: false) String? location,@JsonKey(includeIfNull: false) String? notes
});




}
/// @nodoc
class __$CreateInterviewRequestCopyWithImpl<$Res>
    implements _$CreateInterviewRequestCopyWith<$Res> {
  __$CreateInterviewRequestCopyWithImpl(this._self, this._then);

  final _CreateInterviewRequest _self;
  final $Res Function(_CreateInterviewRequest) _then;

/// Create a copy of CreateInterviewRequest
/// with the given fields replaced by the non-null parameter values.
@override @pragma('vm:prefer-inline') $Res call({Object? type = null,Object? scheduledAt = null,Object? timezone = null,Object? location = freezed,Object? notes = freezed,}) {
  return _then(_CreateInterviewRequest(
type: null == type ? _self.type : type // ignore: cast_nullable_to_non_nullable
as InterviewType,scheduledAt: null == scheduledAt ? _self.scheduledAt : scheduledAt // ignore: cast_nullable_to_non_nullable
as String,timezone: null == timezone ? _self.timezone : timezone // ignore: cast_nullable_to_non_nullable
as String,location: freezed == location ? _self.location : location // ignore: cast_nullable_to_non_nullable
as String?,notes: freezed == notes ? _self.notes : notes // ignore: cast_nullable_to_non_nullable
as String?,
  ));
}


}


/// @nodoc
mixin _$UpdateInterviewRequest {

@JsonKey(includeIfNull: false) InterviewType? get type;@JsonKey(includeIfNull: false) String? get scheduledAt;@JsonKey(includeIfNull: false) String? get timezone;@JsonKey(includeIfNull: false) String? get location;@JsonKey(includeIfNull: false) String? get notes;
/// Create a copy of UpdateInterviewRequest
/// with the given fields replaced by the non-null parameter values.
@JsonKey(includeFromJson: false, includeToJson: false)
@pragma('vm:prefer-inline')
$UpdateInterviewRequestCopyWith<UpdateInterviewRequest> get copyWith => _$UpdateInterviewRequestCopyWithImpl<UpdateInterviewRequest>(this as UpdateInterviewRequest, _$identity);

  /// Serializes this UpdateInterviewRequest to a JSON map.
  Map<String, dynamic> toJson();


@override
bool operator ==(Object other) {
  final _this = this as UpdateInterviewRequest;
  return identical(this, other) || (other.runtimeType == runtimeType&&other is UpdateInterviewRequest&&(identical(other.type, _this.type) || other.type == _this.type)&&(identical(other.scheduledAt, _this.scheduledAt) || other.scheduledAt == _this.scheduledAt)&&(identical(other.timezone, _this.timezone) || other.timezone == _this.timezone)&&(identical(other.location, _this.location) || other.location == _this.location)&&(identical(other.notes, _this.notes) || other.notes == _this.notes));
}

@JsonKey(includeFromJson: false, includeToJson: false)
@override
int get hashCode {
  final _this = this as UpdateInterviewRequest;
  return Object.hash(runtimeType,_this.type,_this.scheduledAt,_this.timezone,_this.location,_this.notes);
}

@override
String toString() {
  final _this = this as UpdateInterviewRequest;
  return 'UpdateInterviewRequest(type: ${_this.type}, scheduledAt: ${_this.scheduledAt}, timezone: ${_this.timezone}, location: ${_this.location}, notes: ${_this.notes})';
}


}

/// @nodoc
abstract mixin class $UpdateInterviewRequestCopyWith<$Res>  {
  factory $UpdateInterviewRequestCopyWith(UpdateInterviewRequest value, $Res Function(UpdateInterviewRequest) _then) = _$UpdateInterviewRequestCopyWithImpl;
@useResult
$Res call({
@JsonKey(includeIfNull: false) InterviewType? type,@JsonKey(includeIfNull: false) String? scheduledAt,@JsonKey(includeIfNull: false) String? timezone,@JsonKey(includeIfNull: false) String? location,@JsonKey(includeIfNull: false) String? notes
});




}
/// @nodoc
class _$UpdateInterviewRequestCopyWithImpl<$Res>
    implements $UpdateInterviewRequestCopyWith<$Res> {
  _$UpdateInterviewRequestCopyWithImpl(this._self, this._then);

  final UpdateInterviewRequest _self;
  final $Res Function(UpdateInterviewRequest) _then;

/// Create a copy of UpdateInterviewRequest
/// with the given fields replaced by the non-null parameter values.
@pragma('vm:prefer-inline') @override $Res call({Object? type = freezed,Object? scheduledAt = freezed,Object? timezone = freezed,Object? location = freezed,Object? notes = freezed,}) {
  return _then(UpdateInterviewRequest(
type: freezed == type ? _self.type : type // ignore: cast_nullable_to_non_nullable
as InterviewType?,scheduledAt: freezed == scheduledAt ? _self.scheduledAt : scheduledAt // ignore: cast_nullable_to_non_nullable
as String?,timezone: freezed == timezone ? _self.timezone : timezone // ignore: cast_nullable_to_non_nullable
as String?,location: freezed == location ? _self.location : location // ignore: cast_nullable_to_non_nullable
as String?,notes: freezed == notes ? _self.notes : notes // ignore: cast_nullable_to_non_nullable
as String?,
  ));
}

}


/// Adds pattern-matching-related methods to [UpdateInterviewRequest].
extension UpdateInterviewRequestPatterns on UpdateInterviewRequest {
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

@optionalTypeArgs TResult maybeMap<TResult extends Object?>(TResult Function( _UpdateInterviewRequest value)?  $default,{required TResult orElse(),}){
final _that = this;
switch (_that) {
case _UpdateInterviewRequest() when $default != null:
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

@optionalTypeArgs TResult map<TResult extends Object?>(TResult Function( _UpdateInterviewRequest value)  $default,){
final _that = this;
switch (_that) {
case _UpdateInterviewRequest():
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

@optionalTypeArgs TResult? mapOrNull<TResult extends Object?>(TResult? Function( _UpdateInterviewRequest value)?  $default,){
final _that = this;
switch (_that) {
case _UpdateInterviewRequest() when $default != null:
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

@optionalTypeArgs TResult maybeWhen<TResult extends Object?>(TResult Function(@JsonKey(includeIfNull: false)  InterviewType? type, @JsonKey(includeIfNull: false)  String? scheduledAt, @JsonKey(includeIfNull: false)  String? timezone, @JsonKey(includeIfNull: false)  String? location, @JsonKey(includeIfNull: false)  String? notes)?  $default,{required TResult orElse(),}) {final _that = this;
switch (_that) {
case _UpdateInterviewRequest() when $default != null:
return $default(_that.type,_that.scheduledAt,_that.timezone,_that.location,_that.notes);case _:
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

@optionalTypeArgs TResult when<TResult extends Object?>(TResult Function(@JsonKey(includeIfNull: false)  InterviewType? type, @JsonKey(includeIfNull: false)  String? scheduledAt, @JsonKey(includeIfNull: false)  String? timezone, @JsonKey(includeIfNull: false)  String? location, @JsonKey(includeIfNull: false)  String? notes)  $default,) {final _that = this;
switch (_that) {
case _UpdateInterviewRequest():
return $default(_that.type,_that.scheduledAt,_that.timezone,_that.location,_that.notes);case _:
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

@optionalTypeArgs TResult? whenOrNull<TResult extends Object?>(TResult? Function(@JsonKey(includeIfNull: false)  InterviewType? type, @JsonKey(includeIfNull: false)  String? scheduledAt, @JsonKey(includeIfNull: false)  String? timezone, @JsonKey(includeIfNull: false)  String? location, @JsonKey(includeIfNull: false)  String? notes)?  $default,) {final _that = this;
switch (_that) {
case _UpdateInterviewRequest() when $default != null:
return $default(_that.type,_that.scheduledAt,_that.timezone,_that.location,_that.notes);case _:
  return null;

}
}

}

/// @nodoc
@JsonSerializable()

class _UpdateInterviewRequest implements UpdateInterviewRequest {
  const _UpdateInterviewRequest({@JsonKey(includeIfNull: false) this.type, @JsonKey(includeIfNull: false) this.scheduledAt, @JsonKey(includeIfNull: false) this.timezone, @JsonKey(includeIfNull: false) this.location, @JsonKey(includeIfNull: false) this.notes});
  factory _UpdateInterviewRequest.fromJson(Map<String, dynamic> json) => _$UpdateInterviewRequestFromJson(json);

@override@JsonKey(includeIfNull: false) final  InterviewType? type;
@override@JsonKey(includeIfNull: false) final  String? scheduledAt;
@override@JsonKey(includeIfNull: false) final  String? timezone;
@override@JsonKey(includeIfNull: false) final  String? location;
@override@JsonKey(includeIfNull: false) final  String? notes;

/// Create a copy of UpdateInterviewRequest
/// with the given fields replaced by the non-null parameter values.
@override @JsonKey(includeFromJson: false, includeToJson: false)
@pragma('vm:prefer-inline')
_$UpdateInterviewRequestCopyWith<_UpdateInterviewRequest> get copyWith => __$UpdateInterviewRequestCopyWithImpl<_UpdateInterviewRequest>(this, _$identity);

@override
Map<String, dynamic> toJson() {
  return _$UpdateInterviewRequestToJson(this, );
}

@override
bool operator ==(Object other) {
    return identical(this, other) || (other.runtimeType == runtimeType&&other is _UpdateInterviewRequest&&(identical(other.type, type) || other.type == type)&&(identical(other.scheduledAt, scheduledAt) || other.scheduledAt == scheduledAt)&&(identical(other.timezone, timezone) || other.timezone == timezone)&&(identical(other.location, location) || other.location == location)&&(identical(other.notes, notes) || other.notes == notes));
}

@JsonKey(includeFromJson: false, includeToJson: false)
@override
int get hashCode {
    return Object.hash(runtimeType,type,scheduledAt,timezone,location,notes);
}

@override
String toString() {
    return 'UpdateInterviewRequest(type: $type, scheduledAt: $scheduledAt, timezone: $timezone, location: $location, notes: $notes)';
}


}

/// @nodoc
abstract mixin class _$UpdateInterviewRequestCopyWith<$Res> implements $UpdateInterviewRequestCopyWith<$Res> {
  factory _$UpdateInterviewRequestCopyWith(_UpdateInterviewRequest value, $Res Function(_UpdateInterviewRequest) _then) = __$UpdateInterviewRequestCopyWithImpl;
@override @useResult
$Res call({
@JsonKey(includeIfNull: false) InterviewType? type,@JsonKey(includeIfNull: false) String? scheduledAt,@JsonKey(includeIfNull: false) String? timezone,@JsonKey(includeIfNull: false) String? location,@JsonKey(includeIfNull: false) String? notes
});




}
/// @nodoc
class __$UpdateInterviewRequestCopyWithImpl<$Res>
    implements _$UpdateInterviewRequestCopyWith<$Res> {
  __$UpdateInterviewRequestCopyWithImpl(this._self, this._then);

  final _UpdateInterviewRequest _self;
  final $Res Function(_UpdateInterviewRequest) _then;

/// Create a copy of UpdateInterviewRequest
/// with the given fields replaced by the non-null parameter values.
@override @pragma('vm:prefer-inline') $Res call({Object? type = freezed,Object? scheduledAt = freezed,Object? timezone = freezed,Object? location = freezed,Object? notes = freezed,}) {
  return _then(_UpdateInterviewRequest(
type: freezed == type ? _self.type : type // ignore: cast_nullable_to_non_nullable
as InterviewType?,scheduledAt: freezed == scheduledAt ? _self.scheduledAt : scheduledAt // ignore: cast_nullable_to_non_nullable
as String?,timezone: freezed == timezone ? _self.timezone : timezone // ignore: cast_nullable_to_non_nullable
as String?,location: freezed == location ? _self.location : location // ignore: cast_nullable_to_non_nullable
as String?,notes: freezed == notes ? _self.notes : notes // ignore: cast_nullable_to_non_nullable
as String?,
  ));
}


}

// dart format on
