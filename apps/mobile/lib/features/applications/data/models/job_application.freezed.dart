// GENERATED CODE - DO NOT MODIFY BY HAND
// coverage:ignore-file
// ignore_for_file: type=lint, type=warning, deprecated_member_use, deprecated_member_use_from_same_package
// ignore_for_file: unused_element, deprecated_member_use, deprecated_member_use_from_same_package, use_function_type_syntax_for_parameters, unnecessary_const, avoid_init_to_null, invalid_override_different_default_values_named, prefer_expression_function_bodies, annotate_overrides, invalid_annotation_target, unnecessary_question_mark

part of 'job_application.dart';

// **************************************************************************
// FreezedGenerator
// **************************************************************************

// GENERATED CODE - DO NOT MODIFY BY HAND
// dart format off
T _$identity<T>(T value) => value;

/// @nodoc
mixin _$JobApplication {

 String get id; String get userId; String get companyName; String? get companyWebsite; String get positionTitle; String? get jobLocation; EmploymentType? get employmentType; WorkplaceType? get workplaceType; double? get salaryMin; double? get salaryMax; String? get salaryCurrency; SalaryPeriod? get salaryPeriod; ApplicationStatus get status; DateTime? get appliedAt; DateTime? get lastContactedAt; DateTime? get offerDeadline; DateTime? get rejectedAt; String? get recruiterName; String? get recruiterEmail; String? get recruiterPhone; String? get jobPostingUrl; String? get coverLetterUrl; String? get source; String? get notes; DateTime get createdAt; DateTime get updatedAt; DateTime? get deletedAt;
/// Create a copy of JobApplication
/// with the given fields replaced by the non-null parameter values.
@JsonKey(includeFromJson: false, includeToJson: false)
@pragma('vm:prefer-inline')
$JobApplicationCopyWith<JobApplication> get copyWith => _$JobApplicationCopyWithImpl<JobApplication>(this as JobApplication, _$identity);

  /// Serializes this JobApplication to a JSON map.
  Map<String, dynamic> toJson();


@override
bool operator ==(Object other) {
  final _this = this as JobApplication;
  return identical(this, other) || (other.runtimeType == runtimeType&&other is JobApplication&&(identical(other.id, _this.id) || other.id == _this.id)&&(identical(other.userId, _this.userId) || other.userId == _this.userId)&&(identical(other.companyName, _this.companyName) || other.companyName == _this.companyName)&&(identical(other.companyWebsite, _this.companyWebsite) || other.companyWebsite == _this.companyWebsite)&&(identical(other.positionTitle, _this.positionTitle) || other.positionTitle == _this.positionTitle)&&(identical(other.jobLocation, _this.jobLocation) || other.jobLocation == _this.jobLocation)&&(identical(other.employmentType, _this.employmentType) || other.employmentType == _this.employmentType)&&(identical(other.workplaceType, _this.workplaceType) || other.workplaceType == _this.workplaceType)&&(identical(other.salaryMin, _this.salaryMin) || other.salaryMin == _this.salaryMin)&&(identical(other.salaryMax, _this.salaryMax) || other.salaryMax == _this.salaryMax)&&(identical(other.salaryCurrency, _this.salaryCurrency) || other.salaryCurrency == _this.salaryCurrency)&&(identical(other.salaryPeriod, _this.salaryPeriod) || other.salaryPeriod == _this.salaryPeriod)&&(identical(other.status, _this.status) || other.status == _this.status)&&(identical(other.appliedAt, _this.appliedAt) || other.appliedAt == _this.appliedAt)&&(identical(other.lastContactedAt, _this.lastContactedAt) || other.lastContactedAt == _this.lastContactedAt)&&(identical(other.offerDeadline, _this.offerDeadline) || other.offerDeadline == _this.offerDeadline)&&(identical(other.rejectedAt, _this.rejectedAt) || other.rejectedAt == _this.rejectedAt)&&(identical(other.recruiterName, _this.recruiterName) || other.recruiterName == _this.recruiterName)&&(identical(other.recruiterEmail, _this.recruiterEmail) || other.recruiterEmail == _this.recruiterEmail)&&(identical(other.recruiterPhone, _this.recruiterPhone) || other.recruiterPhone == _this.recruiterPhone)&&(identical(other.jobPostingUrl, _this.jobPostingUrl) || other.jobPostingUrl == _this.jobPostingUrl)&&(identical(other.coverLetterUrl, _this.coverLetterUrl) || other.coverLetterUrl == _this.coverLetterUrl)&&(identical(other.source, _this.source) || other.source == _this.source)&&(identical(other.notes, _this.notes) || other.notes == _this.notes)&&(identical(other.createdAt, _this.createdAt) || other.createdAt == _this.createdAt)&&(identical(other.updatedAt, _this.updatedAt) || other.updatedAt == _this.updatedAt)&&(identical(other.deletedAt, _this.deletedAt) || other.deletedAt == _this.deletedAt));
}

@JsonKey(includeFromJson: false, includeToJson: false)
@override
int get hashCode {
  final _this = this as JobApplication;
  return Object.hashAll([runtimeType,_this.id,_this.userId,_this.companyName,_this.companyWebsite,_this.positionTitle,_this.jobLocation,_this.employmentType,_this.workplaceType,_this.salaryMin,_this.salaryMax,_this.salaryCurrency,_this.salaryPeriod,_this.status,_this.appliedAt,_this.lastContactedAt,_this.offerDeadline,_this.rejectedAt,_this.recruiterName,_this.recruiterEmail,_this.recruiterPhone,_this.jobPostingUrl,_this.coverLetterUrl,_this.source,_this.notes,_this.createdAt,_this.updatedAt,_this.deletedAt]);
}

@override
String toString() {
  final _this = this as JobApplication;
  return 'JobApplication(id: ${_this.id}, userId: ${_this.userId}, companyName: ${_this.companyName}, companyWebsite: ${_this.companyWebsite}, positionTitle: ${_this.positionTitle}, jobLocation: ${_this.jobLocation}, employmentType: ${_this.employmentType}, workplaceType: ${_this.workplaceType}, salaryMin: ${_this.salaryMin}, salaryMax: ${_this.salaryMax}, salaryCurrency: ${_this.salaryCurrency}, salaryPeriod: ${_this.salaryPeriod}, status: ${_this.status}, appliedAt: ${_this.appliedAt}, lastContactedAt: ${_this.lastContactedAt}, offerDeadline: ${_this.offerDeadline}, rejectedAt: ${_this.rejectedAt}, recruiterName: ${_this.recruiterName}, recruiterEmail: ${_this.recruiterEmail}, recruiterPhone: ${_this.recruiterPhone}, jobPostingUrl: ${_this.jobPostingUrl}, coverLetterUrl: ${_this.coverLetterUrl}, source: ${_this.source}, notes: ${_this.notes}, createdAt: ${_this.createdAt}, updatedAt: ${_this.updatedAt}, deletedAt: ${_this.deletedAt})';
}


}

/// @nodoc
abstract mixin class $JobApplicationCopyWith<$Res>  {
  factory $JobApplicationCopyWith(JobApplication value, $Res Function(JobApplication) _then) = _$JobApplicationCopyWithImpl;
@useResult
$Res call({
 String id, String userId, String companyName, String? companyWebsite, String positionTitle, String? jobLocation, EmploymentType? employmentType, WorkplaceType? workplaceType, double? salaryMin, double? salaryMax, String? salaryCurrency, SalaryPeriod? salaryPeriod, ApplicationStatus status, DateTime? appliedAt, DateTime? lastContactedAt, DateTime? offerDeadline, DateTime? rejectedAt, String? recruiterName, String? recruiterEmail, String? recruiterPhone, String? jobPostingUrl, String? coverLetterUrl, String? source, String? notes, DateTime createdAt, DateTime updatedAt, DateTime? deletedAt
});




}
/// @nodoc
class _$JobApplicationCopyWithImpl<$Res>
    implements $JobApplicationCopyWith<$Res> {
  _$JobApplicationCopyWithImpl(this._self, this._then);

  final JobApplication _self;
  final $Res Function(JobApplication) _then;

/// Create a copy of JobApplication
/// with the given fields replaced by the non-null parameter values.
@pragma('vm:prefer-inline') @override $Res call({Object? id = null,Object? userId = null,Object? companyName = null,Object? companyWebsite = freezed,Object? positionTitle = null,Object? jobLocation = freezed,Object? employmentType = freezed,Object? workplaceType = freezed,Object? salaryMin = freezed,Object? salaryMax = freezed,Object? salaryCurrency = freezed,Object? salaryPeriod = freezed,Object? status = null,Object? appliedAt = freezed,Object? lastContactedAt = freezed,Object? offerDeadline = freezed,Object? rejectedAt = freezed,Object? recruiterName = freezed,Object? recruiterEmail = freezed,Object? recruiterPhone = freezed,Object? jobPostingUrl = freezed,Object? coverLetterUrl = freezed,Object? source = freezed,Object? notes = freezed,Object? createdAt = null,Object? updatedAt = null,Object? deletedAt = freezed,}) {
  return _then(JobApplication(
id: null == id ? _self.id : id // ignore: cast_nullable_to_non_nullable
as String,userId: null == userId ? _self.userId : userId // ignore: cast_nullable_to_non_nullable
as String,companyName: null == companyName ? _self.companyName : companyName // ignore: cast_nullable_to_non_nullable
as String,companyWebsite: freezed == companyWebsite ? _self.companyWebsite : companyWebsite // ignore: cast_nullable_to_non_nullable
as String?,positionTitle: null == positionTitle ? _self.positionTitle : positionTitle // ignore: cast_nullable_to_non_nullable
as String,jobLocation: freezed == jobLocation ? _self.jobLocation : jobLocation // ignore: cast_nullable_to_non_nullable
as String?,employmentType: freezed == employmentType ? _self.employmentType : employmentType // ignore: cast_nullable_to_non_nullable
as EmploymentType?,workplaceType: freezed == workplaceType ? _self.workplaceType : workplaceType // ignore: cast_nullable_to_non_nullable
as WorkplaceType?,salaryMin: freezed == salaryMin ? _self.salaryMin : salaryMin // ignore: cast_nullable_to_non_nullable
as double?,salaryMax: freezed == salaryMax ? _self.salaryMax : salaryMax // ignore: cast_nullable_to_non_nullable
as double?,salaryCurrency: freezed == salaryCurrency ? _self.salaryCurrency : salaryCurrency // ignore: cast_nullable_to_non_nullable
as String?,salaryPeriod: freezed == salaryPeriod ? _self.salaryPeriod : salaryPeriod // ignore: cast_nullable_to_non_nullable
as SalaryPeriod?,status: null == status ? _self.status : status // ignore: cast_nullable_to_non_nullable
as ApplicationStatus,appliedAt: freezed == appliedAt ? _self.appliedAt : appliedAt // ignore: cast_nullable_to_non_nullable
as DateTime?,lastContactedAt: freezed == lastContactedAt ? _self.lastContactedAt : lastContactedAt // ignore: cast_nullable_to_non_nullable
as DateTime?,offerDeadline: freezed == offerDeadline ? _self.offerDeadline : offerDeadline // ignore: cast_nullable_to_non_nullable
as DateTime?,rejectedAt: freezed == rejectedAt ? _self.rejectedAt : rejectedAt // ignore: cast_nullable_to_non_nullable
as DateTime?,recruiterName: freezed == recruiterName ? _self.recruiterName : recruiterName // ignore: cast_nullable_to_non_nullable
as String?,recruiterEmail: freezed == recruiterEmail ? _self.recruiterEmail : recruiterEmail // ignore: cast_nullable_to_non_nullable
as String?,recruiterPhone: freezed == recruiterPhone ? _self.recruiterPhone : recruiterPhone // ignore: cast_nullable_to_non_nullable
as String?,jobPostingUrl: freezed == jobPostingUrl ? _self.jobPostingUrl : jobPostingUrl // ignore: cast_nullable_to_non_nullable
as String?,coverLetterUrl: freezed == coverLetterUrl ? _self.coverLetterUrl : coverLetterUrl // ignore: cast_nullable_to_non_nullable
as String?,source: freezed == source ? _self.source : source // ignore: cast_nullable_to_non_nullable
as String?,notes: freezed == notes ? _self.notes : notes // ignore: cast_nullable_to_non_nullable
as String?,createdAt: null == createdAt ? _self.createdAt : createdAt // ignore: cast_nullable_to_non_nullable
as DateTime,updatedAt: null == updatedAt ? _self.updatedAt : updatedAt // ignore: cast_nullable_to_non_nullable
as DateTime,deletedAt: freezed == deletedAt ? _self.deletedAt : deletedAt // ignore: cast_nullable_to_non_nullable
as DateTime?,
  ));
}

}


/// Adds pattern-matching-related methods to [JobApplication].
extension JobApplicationPatterns on JobApplication {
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

@optionalTypeArgs TResult maybeMap<TResult extends Object?>(TResult Function( _JobApplication value)?  $default,{required TResult orElse(),}){
final _that = this;
switch (_that) {
case _JobApplication() when $default != null:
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

@optionalTypeArgs TResult map<TResult extends Object?>(TResult Function( _JobApplication value)  $default,){
final _that = this;
switch (_that) {
case _JobApplication():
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

@optionalTypeArgs TResult? mapOrNull<TResult extends Object?>(TResult? Function( _JobApplication value)?  $default,){
final _that = this;
switch (_that) {
case _JobApplication() when $default != null:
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

@optionalTypeArgs TResult maybeWhen<TResult extends Object?>(TResult Function( String id,  String userId,  String companyName,  String? companyWebsite,  String positionTitle,  String? jobLocation,  EmploymentType? employmentType,  WorkplaceType? workplaceType,  double? salaryMin,  double? salaryMax,  String? salaryCurrency,  SalaryPeriod? salaryPeriod,  ApplicationStatus status,  DateTime? appliedAt,  DateTime? lastContactedAt,  DateTime? offerDeadline,  DateTime? rejectedAt,  String? recruiterName,  String? recruiterEmail,  String? recruiterPhone,  String? jobPostingUrl,  String? coverLetterUrl,  String? source,  String? notes,  DateTime createdAt,  DateTime updatedAt,  DateTime? deletedAt)?  $default,{required TResult orElse(),}) {final _that = this;
switch (_that) {
case _JobApplication() when $default != null:
return $default(_that.id,_that.userId,_that.companyName,_that.companyWebsite,_that.positionTitle,_that.jobLocation,_that.employmentType,_that.workplaceType,_that.salaryMin,_that.salaryMax,_that.salaryCurrency,_that.salaryPeriod,_that.status,_that.appliedAt,_that.lastContactedAt,_that.offerDeadline,_that.rejectedAt,_that.recruiterName,_that.recruiterEmail,_that.recruiterPhone,_that.jobPostingUrl,_that.coverLetterUrl,_that.source,_that.notes,_that.createdAt,_that.updatedAt,_that.deletedAt);case _:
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

@optionalTypeArgs TResult when<TResult extends Object?>(TResult Function( String id,  String userId,  String companyName,  String? companyWebsite,  String positionTitle,  String? jobLocation,  EmploymentType? employmentType,  WorkplaceType? workplaceType,  double? salaryMin,  double? salaryMax,  String? salaryCurrency,  SalaryPeriod? salaryPeriod,  ApplicationStatus status,  DateTime? appliedAt,  DateTime? lastContactedAt,  DateTime? offerDeadline,  DateTime? rejectedAt,  String? recruiterName,  String? recruiterEmail,  String? recruiterPhone,  String? jobPostingUrl,  String? coverLetterUrl,  String? source,  String? notes,  DateTime createdAt,  DateTime updatedAt,  DateTime? deletedAt)  $default,) {final _that = this;
switch (_that) {
case _JobApplication():
return $default(_that.id,_that.userId,_that.companyName,_that.companyWebsite,_that.positionTitle,_that.jobLocation,_that.employmentType,_that.workplaceType,_that.salaryMin,_that.salaryMax,_that.salaryCurrency,_that.salaryPeriod,_that.status,_that.appliedAt,_that.lastContactedAt,_that.offerDeadline,_that.rejectedAt,_that.recruiterName,_that.recruiterEmail,_that.recruiterPhone,_that.jobPostingUrl,_that.coverLetterUrl,_that.source,_that.notes,_that.createdAt,_that.updatedAt,_that.deletedAt);case _:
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

@optionalTypeArgs TResult? whenOrNull<TResult extends Object?>(TResult? Function( String id,  String userId,  String companyName,  String? companyWebsite,  String positionTitle,  String? jobLocation,  EmploymentType? employmentType,  WorkplaceType? workplaceType,  double? salaryMin,  double? salaryMax,  String? salaryCurrency,  SalaryPeriod? salaryPeriod,  ApplicationStatus status,  DateTime? appliedAt,  DateTime? lastContactedAt,  DateTime? offerDeadline,  DateTime? rejectedAt,  String? recruiterName,  String? recruiterEmail,  String? recruiterPhone,  String? jobPostingUrl,  String? coverLetterUrl,  String? source,  String? notes,  DateTime createdAt,  DateTime updatedAt,  DateTime? deletedAt)?  $default,) {final _that = this;
switch (_that) {
case _JobApplication() when $default != null:
return $default(_that.id,_that.userId,_that.companyName,_that.companyWebsite,_that.positionTitle,_that.jobLocation,_that.employmentType,_that.workplaceType,_that.salaryMin,_that.salaryMax,_that.salaryCurrency,_that.salaryPeriod,_that.status,_that.appliedAt,_that.lastContactedAt,_that.offerDeadline,_that.rejectedAt,_that.recruiterName,_that.recruiterEmail,_that.recruiterPhone,_that.jobPostingUrl,_that.coverLetterUrl,_that.source,_that.notes,_that.createdAt,_that.updatedAt,_that.deletedAt);case _:
  return null;

}
}

}

/// @nodoc
@JsonSerializable()

class _JobApplication extends JobApplication {
  const _JobApplication({required this.id, required this.userId, required this.companyName, this.companyWebsite, required this.positionTitle, this.jobLocation, this.employmentType, this.workplaceType, this.salaryMin, this.salaryMax, this.salaryCurrency, this.salaryPeriod, required this.status, this.appliedAt, this.lastContactedAt, this.offerDeadline, this.rejectedAt, this.recruiterName, this.recruiterEmail, this.recruiterPhone, this.jobPostingUrl, this.coverLetterUrl, this.source, this.notes, required this.createdAt, required this.updatedAt, this.deletedAt}): super._();
  factory _JobApplication.fromJson(Map<String, dynamic> json) => _$JobApplicationFromJson(json);

@override final  String id;
@override final  String userId;
@override final  String companyName;
@override final  String? companyWebsite;
@override final  String positionTitle;
@override final  String? jobLocation;
@override final  EmploymentType? employmentType;
@override final  WorkplaceType? workplaceType;
@override final  double? salaryMin;
@override final  double? salaryMax;
@override final  String? salaryCurrency;
@override final  SalaryPeriod? salaryPeriod;
@override final  ApplicationStatus status;
@override final  DateTime? appliedAt;
@override final  DateTime? lastContactedAt;
@override final  DateTime? offerDeadline;
@override final  DateTime? rejectedAt;
@override final  String? recruiterName;
@override final  String? recruiterEmail;
@override final  String? recruiterPhone;
@override final  String? jobPostingUrl;
@override final  String? coverLetterUrl;
@override final  String? source;
@override final  String? notes;
@override final  DateTime createdAt;
@override final  DateTime updatedAt;
@override final  DateTime? deletedAt;

/// Create a copy of JobApplication
/// with the given fields replaced by the non-null parameter values.
@override @JsonKey(includeFromJson: false, includeToJson: false)
@pragma('vm:prefer-inline')
_$JobApplicationCopyWith<_JobApplication> get copyWith => __$JobApplicationCopyWithImpl<_JobApplication>(this, _$identity);

@override
Map<String, dynamic> toJson() {
  return _$JobApplicationToJson(this, );
}

@override
bool operator ==(Object other) {
    return identical(this, other) || (other.runtimeType == runtimeType&&other is _JobApplication&&(identical(other.id, id) || other.id == id)&&(identical(other.userId, userId) || other.userId == userId)&&(identical(other.companyName, companyName) || other.companyName == companyName)&&(identical(other.companyWebsite, companyWebsite) || other.companyWebsite == companyWebsite)&&(identical(other.positionTitle, positionTitle) || other.positionTitle == positionTitle)&&(identical(other.jobLocation, jobLocation) || other.jobLocation == jobLocation)&&(identical(other.employmentType, employmentType) || other.employmentType == employmentType)&&(identical(other.workplaceType, workplaceType) || other.workplaceType == workplaceType)&&(identical(other.salaryMin, salaryMin) || other.salaryMin == salaryMin)&&(identical(other.salaryMax, salaryMax) || other.salaryMax == salaryMax)&&(identical(other.salaryCurrency, salaryCurrency) || other.salaryCurrency == salaryCurrency)&&(identical(other.salaryPeriod, salaryPeriod) || other.salaryPeriod == salaryPeriod)&&(identical(other.status, status) || other.status == status)&&(identical(other.appliedAt, appliedAt) || other.appliedAt == appliedAt)&&(identical(other.lastContactedAt, lastContactedAt) || other.lastContactedAt == lastContactedAt)&&(identical(other.offerDeadline, offerDeadline) || other.offerDeadline == offerDeadline)&&(identical(other.rejectedAt, rejectedAt) || other.rejectedAt == rejectedAt)&&(identical(other.recruiterName, recruiterName) || other.recruiterName == recruiterName)&&(identical(other.recruiterEmail, recruiterEmail) || other.recruiterEmail == recruiterEmail)&&(identical(other.recruiterPhone, recruiterPhone) || other.recruiterPhone == recruiterPhone)&&(identical(other.jobPostingUrl, jobPostingUrl) || other.jobPostingUrl == jobPostingUrl)&&(identical(other.coverLetterUrl, coverLetterUrl) || other.coverLetterUrl == coverLetterUrl)&&(identical(other.source, source) || other.source == source)&&(identical(other.notes, notes) || other.notes == notes)&&(identical(other.createdAt, createdAt) || other.createdAt == createdAt)&&(identical(other.updatedAt, updatedAt) || other.updatedAt == updatedAt)&&(identical(other.deletedAt, deletedAt) || other.deletedAt == deletedAt));
}

@JsonKey(includeFromJson: false, includeToJson: false)
@override
int get hashCode {
    return Object.hashAll([runtimeType,id,userId,companyName,companyWebsite,positionTitle,jobLocation,employmentType,workplaceType,salaryMin,salaryMax,salaryCurrency,salaryPeriod,status,appliedAt,lastContactedAt,offerDeadline,rejectedAt,recruiterName,recruiterEmail,recruiterPhone,jobPostingUrl,coverLetterUrl,source,notes,createdAt,updatedAt,deletedAt]);
}

@override
String toString() {
    return 'JobApplication(id: $id, userId: $userId, companyName: $companyName, companyWebsite: $companyWebsite, positionTitle: $positionTitle, jobLocation: $jobLocation, employmentType: $employmentType, workplaceType: $workplaceType, salaryMin: $salaryMin, salaryMax: $salaryMax, salaryCurrency: $salaryCurrency, salaryPeriod: $salaryPeriod, status: $status, appliedAt: $appliedAt, lastContactedAt: $lastContactedAt, offerDeadline: $offerDeadline, rejectedAt: $rejectedAt, recruiterName: $recruiterName, recruiterEmail: $recruiterEmail, recruiterPhone: $recruiterPhone, jobPostingUrl: $jobPostingUrl, coverLetterUrl: $coverLetterUrl, source: $source, notes: $notes, createdAt: $createdAt, updatedAt: $updatedAt, deletedAt: $deletedAt)';
}


}

/// @nodoc
abstract mixin class _$JobApplicationCopyWith<$Res> implements $JobApplicationCopyWith<$Res> {
  factory _$JobApplicationCopyWith(_JobApplication value, $Res Function(_JobApplication) _then) = __$JobApplicationCopyWithImpl;
@override @useResult
$Res call({
 String id, String userId, String companyName, String? companyWebsite, String positionTitle, String? jobLocation, EmploymentType? employmentType, WorkplaceType? workplaceType, double? salaryMin, double? salaryMax, String? salaryCurrency, SalaryPeriod? salaryPeriod, ApplicationStatus status, DateTime? appliedAt, DateTime? lastContactedAt, DateTime? offerDeadline, DateTime? rejectedAt, String? recruiterName, String? recruiterEmail, String? recruiterPhone, String? jobPostingUrl, String? coverLetterUrl, String? source, String? notes, DateTime createdAt, DateTime updatedAt, DateTime? deletedAt
});




}
/// @nodoc
class __$JobApplicationCopyWithImpl<$Res>
    implements _$JobApplicationCopyWith<$Res> {
  __$JobApplicationCopyWithImpl(this._self, this._then);

  final _JobApplication _self;
  final $Res Function(_JobApplication) _then;

/// Create a copy of JobApplication
/// with the given fields replaced by the non-null parameter values.
@override @pragma('vm:prefer-inline') $Res call({Object? id = null,Object? userId = null,Object? companyName = null,Object? companyWebsite = freezed,Object? positionTitle = null,Object? jobLocation = freezed,Object? employmentType = freezed,Object? workplaceType = freezed,Object? salaryMin = freezed,Object? salaryMax = freezed,Object? salaryCurrency = freezed,Object? salaryPeriod = freezed,Object? status = null,Object? appliedAt = freezed,Object? lastContactedAt = freezed,Object? offerDeadline = freezed,Object? rejectedAt = freezed,Object? recruiterName = freezed,Object? recruiterEmail = freezed,Object? recruiterPhone = freezed,Object? jobPostingUrl = freezed,Object? coverLetterUrl = freezed,Object? source = freezed,Object? notes = freezed,Object? createdAt = null,Object? updatedAt = null,Object? deletedAt = freezed,}) {
  return _then(_JobApplication(
id: null == id ? _self.id : id // ignore: cast_nullable_to_non_nullable
as String,userId: null == userId ? _self.userId : userId // ignore: cast_nullable_to_non_nullable
as String,companyName: null == companyName ? _self.companyName : companyName // ignore: cast_nullable_to_non_nullable
as String,companyWebsite: freezed == companyWebsite ? _self.companyWebsite : companyWebsite // ignore: cast_nullable_to_non_nullable
as String?,positionTitle: null == positionTitle ? _self.positionTitle : positionTitle // ignore: cast_nullable_to_non_nullable
as String,jobLocation: freezed == jobLocation ? _self.jobLocation : jobLocation // ignore: cast_nullable_to_non_nullable
as String?,employmentType: freezed == employmentType ? _self.employmentType : employmentType // ignore: cast_nullable_to_non_nullable
as EmploymentType?,workplaceType: freezed == workplaceType ? _self.workplaceType : workplaceType // ignore: cast_nullable_to_non_nullable
as WorkplaceType?,salaryMin: freezed == salaryMin ? _self.salaryMin : salaryMin // ignore: cast_nullable_to_non_nullable
as double?,salaryMax: freezed == salaryMax ? _self.salaryMax : salaryMax // ignore: cast_nullable_to_non_nullable
as double?,salaryCurrency: freezed == salaryCurrency ? _self.salaryCurrency : salaryCurrency // ignore: cast_nullable_to_non_nullable
as String?,salaryPeriod: freezed == salaryPeriod ? _self.salaryPeriod : salaryPeriod // ignore: cast_nullable_to_non_nullable
as SalaryPeriod?,status: null == status ? _self.status : status // ignore: cast_nullable_to_non_nullable
as ApplicationStatus,appliedAt: freezed == appliedAt ? _self.appliedAt : appliedAt // ignore: cast_nullable_to_non_nullable
as DateTime?,lastContactedAt: freezed == lastContactedAt ? _self.lastContactedAt : lastContactedAt // ignore: cast_nullable_to_non_nullable
as DateTime?,offerDeadline: freezed == offerDeadline ? _self.offerDeadline : offerDeadline // ignore: cast_nullable_to_non_nullable
as DateTime?,rejectedAt: freezed == rejectedAt ? _self.rejectedAt : rejectedAt // ignore: cast_nullable_to_non_nullable
as DateTime?,recruiterName: freezed == recruiterName ? _self.recruiterName : recruiterName // ignore: cast_nullable_to_non_nullable
as String?,recruiterEmail: freezed == recruiterEmail ? _self.recruiterEmail : recruiterEmail // ignore: cast_nullable_to_non_nullable
as String?,recruiterPhone: freezed == recruiterPhone ? _self.recruiterPhone : recruiterPhone // ignore: cast_nullable_to_non_nullable
as String?,jobPostingUrl: freezed == jobPostingUrl ? _self.jobPostingUrl : jobPostingUrl // ignore: cast_nullable_to_non_nullable
as String?,coverLetterUrl: freezed == coverLetterUrl ? _self.coverLetterUrl : coverLetterUrl // ignore: cast_nullable_to_non_nullable
as String?,source: freezed == source ? _self.source : source // ignore: cast_nullable_to_non_nullable
as String?,notes: freezed == notes ? _self.notes : notes // ignore: cast_nullable_to_non_nullable
as String?,createdAt: null == createdAt ? _self.createdAt : createdAt // ignore: cast_nullable_to_non_nullable
as DateTime,updatedAt: null == updatedAt ? _self.updatedAt : updatedAt // ignore: cast_nullable_to_non_nullable
as DateTime,deletedAt: freezed == deletedAt ? _self.deletedAt : deletedAt // ignore: cast_nullable_to_non_nullable
as DateTime?,
  ));
}


}


/// @nodoc
mixin _$PaginatedApplications {

 List<JobApplication> get data; int get count;
/// Create a copy of PaginatedApplications
/// with the given fields replaced by the non-null parameter values.
@JsonKey(includeFromJson: false, includeToJson: false)
@pragma('vm:prefer-inline')
$PaginatedApplicationsCopyWith<PaginatedApplications> get copyWith => _$PaginatedApplicationsCopyWithImpl<PaginatedApplications>(this as PaginatedApplications, _$identity);

  /// Serializes this PaginatedApplications to a JSON map.
  Map<String, dynamic> toJson();


@override
bool operator ==(Object other) {
  final _this = this as PaginatedApplications;
  return identical(this, other) || (other.runtimeType == runtimeType&&other is PaginatedApplications&&const DeepCollectionEquality().equals(other.data, _this.data)&&(identical(other.count, _this.count) || other.count == _this.count));
}

@JsonKey(includeFromJson: false, includeToJson: false)
@override
int get hashCode {
  final _this = this as PaginatedApplications;
  return Object.hash(runtimeType,const DeepCollectionEquality().hash(_this.data),_this.count);
}

@override
String toString() {
  final _this = this as PaginatedApplications;
  return 'PaginatedApplications(data: ${_this.data}, count: ${_this.count})';
}


}

/// @nodoc
abstract mixin class $PaginatedApplicationsCopyWith<$Res>  {
  factory $PaginatedApplicationsCopyWith(PaginatedApplications value, $Res Function(PaginatedApplications) _then) = _$PaginatedApplicationsCopyWithImpl;
@useResult
$Res call({
 List<JobApplication> data, int count
});




}
/// @nodoc
class _$PaginatedApplicationsCopyWithImpl<$Res>
    implements $PaginatedApplicationsCopyWith<$Res> {
  _$PaginatedApplicationsCopyWithImpl(this._self, this._then);

  final PaginatedApplications _self;
  final $Res Function(PaginatedApplications) _then;

/// Create a copy of PaginatedApplications
/// with the given fields replaced by the non-null parameter values.
@pragma('vm:prefer-inline') @override $Res call({Object? data = null,Object? count = null,}) {
  return _then(PaginatedApplications(
data: null == data ? _self.data : data // ignore: cast_nullable_to_non_nullable
as List<JobApplication>,count: null == count ? _self.count : count // ignore: cast_nullable_to_non_nullable
as int,
  ));
}

}


/// Adds pattern-matching-related methods to [PaginatedApplications].
extension PaginatedApplicationsPatterns on PaginatedApplications {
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

@optionalTypeArgs TResult maybeMap<TResult extends Object?>(TResult Function( _PaginatedApplications value)?  $default,{required TResult orElse(),}){
final _that = this;
switch (_that) {
case _PaginatedApplications() when $default != null:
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

@optionalTypeArgs TResult map<TResult extends Object?>(TResult Function( _PaginatedApplications value)  $default,){
final _that = this;
switch (_that) {
case _PaginatedApplications():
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

@optionalTypeArgs TResult? mapOrNull<TResult extends Object?>(TResult? Function( _PaginatedApplications value)?  $default,){
final _that = this;
switch (_that) {
case _PaginatedApplications() when $default != null:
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

@optionalTypeArgs TResult maybeWhen<TResult extends Object?>(TResult Function( List<JobApplication> data,  int count)?  $default,{required TResult orElse(),}) {final _that = this;
switch (_that) {
case _PaginatedApplications() when $default != null:
return $default(_that.data,_that.count);case _:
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

@optionalTypeArgs TResult when<TResult extends Object?>(TResult Function( List<JobApplication> data,  int count)  $default,) {final _that = this;
switch (_that) {
case _PaginatedApplications():
return $default(_that.data,_that.count);case _:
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

@optionalTypeArgs TResult? whenOrNull<TResult extends Object?>(TResult? Function( List<JobApplication> data,  int count)?  $default,) {final _that = this;
switch (_that) {
case _PaginatedApplications() when $default != null:
return $default(_that.data,_that.count);case _:
  return null;

}
}

}

/// @nodoc
@JsonSerializable()

class _PaginatedApplications implements PaginatedApplications {
  const _PaginatedApplications({required  List<JobApplication> data, required this.count}): _data = data;
  factory _PaginatedApplications.fromJson(Map<String, dynamic> json) => _$PaginatedApplicationsFromJson(json);

 final  List<JobApplication> _data;
@override List<JobApplication> get data {
  if (_data is EqualUnmodifiableListView) return _data;
  // ignore: implicit_dynamic_type
  return EqualUnmodifiableListView(_data);
}

@override final  int count;

/// Create a copy of PaginatedApplications
/// with the given fields replaced by the non-null parameter values.
@override @JsonKey(includeFromJson: false, includeToJson: false)
@pragma('vm:prefer-inline')
_$PaginatedApplicationsCopyWith<_PaginatedApplications> get copyWith => __$PaginatedApplicationsCopyWithImpl<_PaginatedApplications>(this, _$identity);

@override
Map<String, dynamic> toJson() {
  return _$PaginatedApplicationsToJson(this, );
}

@override
bool operator ==(Object other) {
    return identical(this, other) || (other.runtimeType == runtimeType&&other is _PaginatedApplications&&const DeepCollectionEquality().equals(other.data, _data)&&(identical(other.count, count) || other.count == count));
}

@JsonKey(includeFromJson: false, includeToJson: false)
@override
int get hashCode {
    return Object.hash(runtimeType,const DeepCollectionEquality().hash(_data),count);
}

@override
String toString() {
    return 'PaginatedApplications(data: $data, count: $count)';
}


}

/// @nodoc
abstract mixin class _$PaginatedApplicationsCopyWith<$Res> implements $PaginatedApplicationsCopyWith<$Res> {
  factory _$PaginatedApplicationsCopyWith(_PaginatedApplications value, $Res Function(_PaginatedApplications) _then) = __$PaginatedApplicationsCopyWithImpl;
@override @useResult
$Res call({
 List<JobApplication> data, int count
});




}
/// @nodoc
class __$PaginatedApplicationsCopyWithImpl<$Res>
    implements _$PaginatedApplicationsCopyWith<$Res> {
  __$PaginatedApplicationsCopyWithImpl(this._self, this._then);

  final _PaginatedApplications _self;
  final $Res Function(_PaginatedApplications) _then;

/// Create a copy of PaginatedApplications
/// with the given fields replaced by the non-null parameter values.
@override @pragma('vm:prefer-inline') $Res call({Object? data = null,Object? count = null,}) {
  return _then(_PaginatedApplications(
data: null == data ? _self._data : data // ignore: cast_nullable_to_non_nullable
as List<JobApplication>,count: null == count ? _self.count : count // ignore: cast_nullable_to_non_nullable
as int,
  ));
}


}

/// @nodoc
mixin _$ApplicationFilters {

 String? get search; List<ApplicationStatus> get statuses; bool get showDeleted;
/// Create a copy of ApplicationFilters
/// with the given fields replaced by the non-null parameter values.
@JsonKey(includeFromJson: false, includeToJson: false)
@pragma('vm:prefer-inline')
$ApplicationFiltersCopyWith<ApplicationFilters> get copyWith => _$ApplicationFiltersCopyWithImpl<ApplicationFilters>(this as ApplicationFilters, _$identity);



@override
bool operator ==(Object other) {
  final _this = this as ApplicationFilters;
  return identical(this, other) || (other.runtimeType == runtimeType&&other is ApplicationFilters&&(identical(other.search, _this.search) || other.search == _this.search)&&const DeepCollectionEquality().equals(other.statuses, _this.statuses)&&(identical(other.showDeleted, _this.showDeleted) || other.showDeleted == _this.showDeleted));
}


@override
int get hashCode {
  final _this = this as ApplicationFilters;
  return Object.hash(runtimeType,_this.search,const DeepCollectionEquality().hash(_this.statuses),_this.showDeleted);
}

@override
String toString() {
  final _this = this as ApplicationFilters;
  return 'ApplicationFilters(search: ${_this.search}, statuses: ${_this.statuses}, showDeleted: ${_this.showDeleted})';
}


}

/// @nodoc
abstract mixin class $ApplicationFiltersCopyWith<$Res>  {
  factory $ApplicationFiltersCopyWith(ApplicationFilters value, $Res Function(ApplicationFilters) _then) = _$ApplicationFiltersCopyWithImpl;
@useResult
$Res call({
 String? search, List<ApplicationStatus> statuses, bool showDeleted
});




}
/// @nodoc
class _$ApplicationFiltersCopyWithImpl<$Res>
    implements $ApplicationFiltersCopyWith<$Res> {
  _$ApplicationFiltersCopyWithImpl(this._self, this._then);

  final ApplicationFilters _self;
  final $Res Function(ApplicationFilters) _then;

/// Create a copy of ApplicationFilters
/// with the given fields replaced by the non-null parameter values.
@pragma('vm:prefer-inline') @override $Res call({Object? search = freezed,Object? statuses = null,Object? showDeleted = null,}) {
  return _then(ApplicationFilters(
search: freezed == search ? _self.search : search // ignore: cast_nullable_to_non_nullable
as String?,statuses: null == statuses ? _self.statuses : statuses // ignore: cast_nullable_to_non_nullable
as List<ApplicationStatus>,showDeleted: null == showDeleted ? _self.showDeleted : showDeleted // ignore: cast_nullable_to_non_nullable
as bool,
  ));
}

}


/// Adds pattern-matching-related methods to [ApplicationFilters].
extension ApplicationFiltersPatterns on ApplicationFilters {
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

@optionalTypeArgs TResult maybeMap<TResult extends Object?>(TResult Function( _ApplicationFilters value)?  $default,{required TResult orElse(),}){
final _that = this;
switch (_that) {
case _ApplicationFilters() when $default != null:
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

@optionalTypeArgs TResult map<TResult extends Object?>(TResult Function( _ApplicationFilters value)  $default,){
final _that = this;
switch (_that) {
case _ApplicationFilters():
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

@optionalTypeArgs TResult? mapOrNull<TResult extends Object?>(TResult? Function( _ApplicationFilters value)?  $default,){
final _that = this;
switch (_that) {
case _ApplicationFilters() when $default != null:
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

@optionalTypeArgs TResult maybeWhen<TResult extends Object?>(TResult Function( String? search,  List<ApplicationStatus> statuses,  bool showDeleted)?  $default,{required TResult orElse(),}) {final _that = this;
switch (_that) {
case _ApplicationFilters() when $default != null:
return $default(_that.search,_that.statuses,_that.showDeleted);case _:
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

@optionalTypeArgs TResult when<TResult extends Object?>(TResult Function( String? search,  List<ApplicationStatus> statuses,  bool showDeleted)  $default,) {final _that = this;
switch (_that) {
case _ApplicationFilters():
return $default(_that.search,_that.statuses,_that.showDeleted);case _:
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

@optionalTypeArgs TResult? whenOrNull<TResult extends Object?>(TResult? Function( String? search,  List<ApplicationStatus> statuses,  bool showDeleted)?  $default,) {final _that = this;
switch (_that) {
case _ApplicationFilters() when $default != null:
return $default(_that.search,_that.statuses,_that.showDeleted);case _:
  return null;

}
}

}

/// @nodoc


class _ApplicationFilters extends ApplicationFilters {
  const _ApplicationFilters({this.search,  List<ApplicationStatus> statuses = const <ApplicationStatus>[], this.showDeleted = false}): _statuses = statuses,super._();
  

@override final  String? search;
 final  List<ApplicationStatus> _statuses;
@override@JsonKey() List<ApplicationStatus> get statuses {
  if (_statuses is EqualUnmodifiableListView) return _statuses;
  // ignore: implicit_dynamic_type
  return EqualUnmodifiableListView(_statuses);
}

@override@JsonKey() final  bool showDeleted;

/// Create a copy of ApplicationFilters
/// with the given fields replaced by the non-null parameter values.
@override @JsonKey(includeFromJson: false, includeToJson: false)
@pragma('vm:prefer-inline')
_$ApplicationFiltersCopyWith<_ApplicationFilters> get copyWith => __$ApplicationFiltersCopyWithImpl<_ApplicationFilters>(this, _$identity);



@override
bool operator ==(Object other) {
    return identical(this, other) || (other.runtimeType == runtimeType&&other is _ApplicationFilters&&(identical(other.search, search) || other.search == search)&&const DeepCollectionEquality().equals(other.statuses, _statuses)&&(identical(other.showDeleted, showDeleted) || other.showDeleted == showDeleted));
}


@override
int get hashCode {
    return Object.hash(runtimeType,search,const DeepCollectionEquality().hash(_statuses),showDeleted);
}

@override
String toString() {
    return 'ApplicationFilters(search: $search, statuses: $statuses, showDeleted: $showDeleted)';
}


}

/// @nodoc
abstract mixin class _$ApplicationFiltersCopyWith<$Res> implements $ApplicationFiltersCopyWith<$Res> {
  factory _$ApplicationFiltersCopyWith(_ApplicationFilters value, $Res Function(_ApplicationFilters) _then) = __$ApplicationFiltersCopyWithImpl;
@override @useResult
$Res call({
 String? search, List<ApplicationStatus> statuses, bool showDeleted
});




}
/// @nodoc
class __$ApplicationFiltersCopyWithImpl<$Res>
    implements _$ApplicationFiltersCopyWith<$Res> {
  __$ApplicationFiltersCopyWithImpl(this._self, this._then);

  final _ApplicationFilters _self;
  final $Res Function(_ApplicationFilters) _then;

/// Create a copy of ApplicationFilters
/// with the given fields replaced by the non-null parameter values.
@override @pragma('vm:prefer-inline') $Res call({Object? search = freezed,Object? statuses = null,Object? showDeleted = null,}) {
  return _then(_ApplicationFilters(
search: freezed == search ? _self.search : search // ignore: cast_nullable_to_non_nullable
as String?,statuses: null == statuses ? _self._statuses : statuses // ignore: cast_nullable_to_non_nullable
as List<ApplicationStatus>,showDeleted: null == showDeleted ? _self.showDeleted : showDeleted // ignore: cast_nullable_to_non_nullable
as bool,
  ));
}


}


/// @nodoc
mixin _$CreateApplicationRequest {

 String get companyName; String get positionTitle; ApplicationStatus get status;@JsonKey(includeIfNull: false) EmploymentType? get employmentType;@JsonKey(includeIfNull: false) WorkplaceType? get workplaceType;@JsonKey(includeIfNull: false) String? get jobLocation;@JsonKey(includeIfNull: false) String? get companyWebsite;@JsonKey(includeIfNull: false) double? get salaryMin;@JsonKey(includeIfNull: false) double? get salaryMax;@JsonKey(includeIfNull: false) String? get salaryCurrency;@JsonKey(includeIfNull: false) SalaryPeriod? get salaryPeriod;@JsonKey(includeIfNull: false) String? get notes;
/// Create a copy of CreateApplicationRequest
/// with the given fields replaced by the non-null parameter values.
@JsonKey(includeFromJson: false, includeToJson: false)
@pragma('vm:prefer-inline')
$CreateApplicationRequestCopyWith<CreateApplicationRequest> get copyWith => _$CreateApplicationRequestCopyWithImpl<CreateApplicationRequest>(this as CreateApplicationRequest, _$identity);

  /// Serializes this CreateApplicationRequest to a JSON map.
  Map<String, dynamic> toJson();


@override
bool operator ==(Object other) {
  final _this = this as CreateApplicationRequest;
  return identical(this, other) || (other.runtimeType == runtimeType&&other is CreateApplicationRequest&&(identical(other.companyName, _this.companyName) || other.companyName == _this.companyName)&&(identical(other.positionTitle, _this.positionTitle) || other.positionTitle == _this.positionTitle)&&(identical(other.status, _this.status) || other.status == _this.status)&&(identical(other.employmentType, _this.employmentType) || other.employmentType == _this.employmentType)&&(identical(other.workplaceType, _this.workplaceType) || other.workplaceType == _this.workplaceType)&&(identical(other.jobLocation, _this.jobLocation) || other.jobLocation == _this.jobLocation)&&(identical(other.companyWebsite, _this.companyWebsite) || other.companyWebsite == _this.companyWebsite)&&(identical(other.salaryMin, _this.salaryMin) || other.salaryMin == _this.salaryMin)&&(identical(other.salaryMax, _this.salaryMax) || other.salaryMax == _this.salaryMax)&&(identical(other.salaryCurrency, _this.salaryCurrency) || other.salaryCurrency == _this.salaryCurrency)&&(identical(other.salaryPeriod, _this.salaryPeriod) || other.salaryPeriod == _this.salaryPeriod)&&(identical(other.notes, _this.notes) || other.notes == _this.notes));
}

@JsonKey(includeFromJson: false, includeToJson: false)
@override
int get hashCode {
  final _this = this as CreateApplicationRequest;
  return Object.hash(runtimeType,_this.companyName,_this.positionTitle,_this.status,_this.employmentType,_this.workplaceType,_this.jobLocation,_this.companyWebsite,_this.salaryMin,_this.salaryMax,_this.salaryCurrency,_this.salaryPeriod,_this.notes);
}

@override
String toString() {
  final _this = this as CreateApplicationRequest;
  return 'CreateApplicationRequest(companyName: ${_this.companyName}, positionTitle: ${_this.positionTitle}, status: ${_this.status}, employmentType: ${_this.employmentType}, workplaceType: ${_this.workplaceType}, jobLocation: ${_this.jobLocation}, companyWebsite: ${_this.companyWebsite}, salaryMin: ${_this.salaryMin}, salaryMax: ${_this.salaryMax}, salaryCurrency: ${_this.salaryCurrency}, salaryPeriod: ${_this.salaryPeriod}, notes: ${_this.notes})';
}


}

/// @nodoc
abstract mixin class $CreateApplicationRequestCopyWith<$Res>  {
  factory $CreateApplicationRequestCopyWith(CreateApplicationRequest value, $Res Function(CreateApplicationRequest) _then) = _$CreateApplicationRequestCopyWithImpl;
@useResult
$Res call({
 String companyName, String positionTitle, ApplicationStatus status,@JsonKey(includeIfNull: false) EmploymentType? employmentType,@JsonKey(includeIfNull: false) WorkplaceType? workplaceType,@JsonKey(includeIfNull: false) String? jobLocation,@JsonKey(includeIfNull: false) String? companyWebsite,@JsonKey(includeIfNull: false) double? salaryMin,@JsonKey(includeIfNull: false) double? salaryMax,@JsonKey(includeIfNull: false) String? salaryCurrency,@JsonKey(includeIfNull: false) SalaryPeriod? salaryPeriod,@JsonKey(includeIfNull: false) String? notes
});




}
/// @nodoc
class _$CreateApplicationRequestCopyWithImpl<$Res>
    implements $CreateApplicationRequestCopyWith<$Res> {
  _$CreateApplicationRequestCopyWithImpl(this._self, this._then);

  final CreateApplicationRequest _self;
  final $Res Function(CreateApplicationRequest) _then;

/// Create a copy of CreateApplicationRequest
/// with the given fields replaced by the non-null parameter values.
@pragma('vm:prefer-inline') @override $Res call({Object? companyName = null,Object? positionTitle = null,Object? status = null,Object? employmentType = freezed,Object? workplaceType = freezed,Object? jobLocation = freezed,Object? companyWebsite = freezed,Object? salaryMin = freezed,Object? salaryMax = freezed,Object? salaryCurrency = freezed,Object? salaryPeriod = freezed,Object? notes = freezed,}) {
  return _then(CreateApplicationRequest(
companyName: null == companyName ? _self.companyName : companyName // ignore: cast_nullable_to_non_nullable
as String,positionTitle: null == positionTitle ? _self.positionTitle : positionTitle // ignore: cast_nullable_to_non_nullable
as String,status: null == status ? _self.status : status // ignore: cast_nullable_to_non_nullable
as ApplicationStatus,employmentType: freezed == employmentType ? _self.employmentType : employmentType // ignore: cast_nullable_to_non_nullable
as EmploymentType?,workplaceType: freezed == workplaceType ? _self.workplaceType : workplaceType // ignore: cast_nullable_to_non_nullable
as WorkplaceType?,jobLocation: freezed == jobLocation ? _self.jobLocation : jobLocation // ignore: cast_nullable_to_non_nullable
as String?,companyWebsite: freezed == companyWebsite ? _self.companyWebsite : companyWebsite // ignore: cast_nullable_to_non_nullable
as String?,salaryMin: freezed == salaryMin ? _self.salaryMin : salaryMin // ignore: cast_nullable_to_non_nullable
as double?,salaryMax: freezed == salaryMax ? _self.salaryMax : salaryMax // ignore: cast_nullable_to_non_nullable
as double?,salaryCurrency: freezed == salaryCurrency ? _self.salaryCurrency : salaryCurrency // ignore: cast_nullable_to_non_nullable
as String?,salaryPeriod: freezed == salaryPeriod ? _self.salaryPeriod : salaryPeriod // ignore: cast_nullable_to_non_nullable
as SalaryPeriod?,notes: freezed == notes ? _self.notes : notes // ignore: cast_nullable_to_non_nullable
as String?,
  ));
}

}


/// Adds pattern-matching-related methods to [CreateApplicationRequest].
extension CreateApplicationRequestPatterns on CreateApplicationRequest {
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

@optionalTypeArgs TResult maybeMap<TResult extends Object?>(TResult Function( _CreateApplicationRequest value)?  $default,{required TResult orElse(),}){
final _that = this;
switch (_that) {
case _CreateApplicationRequest() when $default != null:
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

@optionalTypeArgs TResult map<TResult extends Object?>(TResult Function( _CreateApplicationRequest value)  $default,){
final _that = this;
switch (_that) {
case _CreateApplicationRequest():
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

@optionalTypeArgs TResult? mapOrNull<TResult extends Object?>(TResult? Function( _CreateApplicationRequest value)?  $default,){
final _that = this;
switch (_that) {
case _CreateApplicationRequest() when $default != null:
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

@optionalTypeArgs TResult maybeWhen<TResult extends Object?>(TResult Function( String companyName,  String positionTitle,  ApplicationStatus status, @JsonKey(includeIfNull: false)  EmploymentType? employmentType, @JsonKey(includeIfNull: false)  WorkplaceType? workplaceType, @JsonKey(includeIfNull: false)  String? jobLocation, @JsonKey(includeIfNull: false)  String? companyWebsite, @JsonKey(includeIfNull: false)  double? salaryMin, @JsonKey(includeIfNull: false)  double? salaryMax, @JsonKey(includeIfNull: false)  String? salaryCurrency, @JsonKey(includeIfNull: false)  SalaryPeriod? salaryPeriod, @JsonKey(includeIfNull: false)  String? notes)?  $default,{required TResult orElse(),}) {final _that = this;
switch (_that) {
case _CreateApplicationRequest() when $default != null:
return $default(_that.companyName,_that.positionTitle,_that.status,_that.employmentType,_that.workplaceType,_that.jobLocation,_that.companyWebsite,_that.salaryMin,_that.salaryMax,_that.salaryCurrency,_that.salaryPeriod,_that.notes);case _:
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

@optionalTypeArgs TResult when<TResult extends Object?>(TResult Function( String companyName,  String positionTitle,  ApplicationStatus status, @JsonKey(includeIfNull: false)  EmploymentType? employmentType, @JsonKey(includeIfNull: false)  WorkplaceType? workplaceType, @JsonKey(includeIfNull: false)  String? jobLocation, @JsonKey(includeIfNull: false)  String? companyWebsite, @JsonKey(includeIfNull: false)  double? salaryMin, @JsonKey(includeIfNull: false)  double? salaryMax, @JsonKey(includeIfNull: false)  String? salaryCurrency, @JsonKey(includeIfNull: false)  SalaryPeriod? salaryPeriod, @JsonKey(includeIfNull: false)  String? notes)  $default,) {final _that = this;
switch (_that) {
case _CreateApplicationRequest():
return $default(_that.companyName,_that.positionTitle,_that.status,_that.employmentType,_that.workplaceType,_that.jobLocation,_that.companyWebsite,_that.salaryMin,_that.salaryMax,_that.salaryCurrency,_that.salaryPeriod,_that.notes);case _:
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

@optionalTypeArgs TResult? whenOrNull<TResult extends Object?>(TResult? Function( String companyName,  String positionTitle,  ApplicationStatus status, @JsonKey(includeIfNull: false)  EmploymentType? employmentType, @JsonKey(includeIfNull: false)  WorkplaceType? workplaceType, @JsonKey(includeIfNull: false)  String? jobLocation, @JsonKey(includeIfNull: false)  String? companyWebsite, @JsonKey(includeIfNull: false)  double? salaryMin, @JsonKey(includeIfNull: false)  double? salaryMax, @JsonKey(includeIfNull: false)  String? salaryCurrency, @JsonKey(includeIfNull: false)  SalaryPeriod? salaryPeriod, @JsonKey(includeIfNull: false)  String? notes)?  $default,) {final _that = this;
switch (_that) {
case _CreateApplicationRequest() when $default != null:
return $default(_that.companyName,_that.positionTitle,_that.status,_that.employmentType,_that.workplaceType,_that.jobLocation,_that.companyWebsite,_that.salaryMin,_that.salaryMax,_that.salaryCurrency,_that.salaryPeriod,_that.notes);case _:
  return null;

}
}

}

/// @nodoc
@JsonSerializable()

class _CreateApplicationRequest implements CreateApplicationRequest {
  const _CreateApplicationRequest({required this.companyName, required this.positionTitle, this.status = ApplicationStatus.draft, @JsonKey(includeIfNull: false) this.employmentType, @JsonKey(includeIfNull: false) this.workplaceType, @JsonKey(includeIfNull: false) this.jobLocation, @JsonKey(includeIfNull: false) this.companyWebsite, @JsonKey(includeIfNull: false) this.salaryMin, @JsonKey(includeIfNull: false) this.salaryMax, @JsonKey(includeIfNull: false) this.salaryCurrency, @JsonKey(includeIfNull: false) this.salaryPeriod, @JsonKey(includeIfNull: false) this.notes});
  factory _CreateApplicationRequest.fromJson(Map<String, dynamic> json) => _$CreateApplicationRequestFromJson(json);

@override final  String companyName;
@override final  String positionTitle;
@override@JsonKey() final  ApplicationStatus status;
@override@JsonKey(includeIfNull: false) final  EmploymentType? employmentType;
@override@JsonKey(includeIfNull: false) final  WorkplaceType? workplaceType;
@override@JsonKey(includeIfNull: false) final  String? jobLocation;
@override@JsonKey(includeIfNull: false) final  String? companyWebsite;
@override@JsonKey(includeIfNull: false) final  double? salaryMin;
@override@JsonKey(includeIfNull: false) final  double? salaryMax;
@override@JsonKey(includeIfNull: false) final  String? salaryCurrency;
@override@JsonKey(includeIfNull: false) final  SalaryPeriod? salaryPeriod;
@override@JsonKey(includeIfNull: false) final  String? notes;

/// Create a copy of CreateApplicationRequest
/// with the given fields replaced by the non-null parameter values.
@override @JsonKey(includeFromJson: false, includeToJson: false)
@pragma('vm:prefer-inline')
_$CreateApplicationRequestCopyWith<_CreateApplicationRequest> get copyWith => __$CreateApplicationRequestCopyWithImpl<_CreateApplicationRequest>(this, _$identity);

@override
Map<String, dynamic> toJson() {
  return _$CreateApplicationRequestToJson(this, );
}

@override
bool operator ==(Object other) {
    return identical(this, other) || (other.runtimeType == runtimeType&&other is _CreateApplicationRequest&&(identical(other.companyName, companyName) || other.companyName == companyName)&&(identical(other.positionTitle, positionTitle) || other.positionTitle == positionTitle)&&(identical(other.status, status) || other.status == status)&&(identical(other.employmentType, employmentType) || other.employmentType == employmentType)&&(identical(other.workplaceType, workplaceType) || other.workplaceType == workplaceType)&&(identical(other.jobLocation, jobLocation) || other.jobLocation == jobLocation)&&(identical(other.companyWebsite, companyWebsite) || other.companyWebsite == companyWebsite)&&(identical(other.salaryMin, salaryMin) || other.salaryMin == salaryMin)&&(identical(other.salaryMax, salaryMax) || other.salaryMax == salaryMax)&&(identical(other.salaryCurrency, salaryCurrency) || other.salaryCurrency == salaryCurrency)&&(identical(other.salaryPeriod, salaryPeriod) || other.salaryPeriod == salaryPeriod)&&(identical(other.notes, notes) || other.notes == notes));
}

@JsonKey(includeFromJson: false, includeToJson: false)
@override
int get hashCode {
    return Object.hash(runtimeType,companyName,positionTitle,status,employmentType,workplaceType,jobLocation,companyWebsite,salaryMin,salaryMax,salaryCurrency,salaryPeriod,notes);
}

@override
String toString() {
    return 'CreateApplicationRequest(companyName: $companyName, positionTitle: $positionTitle, status: $status, employmentType: $employmentType, workplaceType: $workplaceType, jobLocation: $jobLocation, companyWebsite: $companyWebsite, salaryMin: $salaryMin, salaryMax: $salaryMax, salaryCurrency: $salaryCurrency, salaryPeriod: $salaryPeriod, notes: $notes)';
}


}

/// @nodoc
abstract mixin class _$CreateApplicationRequestCopyWith<$Res> implements $CreateApplicationRequestCopyWith<$Res> {
  factory _$CreateApplicationRequestCopyWith(_CreateApplicationRequest value, $Res Function(_CreateApplicationRequest) _then) = __$CreateApplicationRequestCopyWithImpl;
@override @useResult
$Res call({
 String companyName, String positionTitle, ApplicationStatus status,@JsonKey(includeIfNull: false) EmploymentType? employmentType,@JsonKey(includeIfNull: false) WorkplaceType? workplaceType,@JsonKey(includeIfNull: false) String? jobLocation,@JsonKey(includeIfNull: false) String? companyWebsite,@JsonKey(includeIfNull: false) double? salaryMin,@JsonKey(includeIfNull: false) double? salaryMax,@JsonKey(includeIfNull: false) String? salaryCurrency,@JsonKey(includeIfNull: false) SalaryPeriod? salaryPeriod,@JsonKey(includeIfNull: false) String? notes
});




}
/// @nodoc
class __$CreateApplicationRequestCopyWithImpl<$Res>
    implements _$CreateApplicationRequestCopyWith<$Res> {
  __$CreateApplicationRequestCopyWithImpl(this._self, this._then);

  final _CreateApplicationRequest _self;
  final $Res Function(_CreateApplicationRequest) _then;

/// Create a copy of CreateApplicationRequest
/// with the given fields replaced by the non-null parameter values.
@override @pragma('vm:prefer-inline') $Res call({Object? companyName = null,Object? positionTitle = null,Object? status = null,Object? employmentType = freezed,Object? workplaceType = freezed,Object? jobLocation = freezed,Object? companyWebsite = freezed,Object? salaryMin = freezed,Object? salaryMax = freezed,Object? salaryCurrency = freezed,Object? salaryPeriod = freezed,Object? notes = freezed,}) {
  return _then(_CreateApplicationRequest(
companyName: null == companyName ? _self.companyName : companyName // ignore: cast_nullable_to_non_nullable
as String,positionTitle: null == positionTitle ? _self.positionTitle : positionTitle // ignore: cast_nullable_to_non_nullable
as String,status: null == status ? _self.status : status // ignore: cast_nullable_to_non_nullable
as ApplicationStatus,employmentType: freezed == employmentType ? _self.employmentType : employmentType // ignore: cast_nullable_to_non_nullable
as EmploymentType?,workplaceType: freezed == workplaceType ? _self.workplaceType : workplaceType // ignore: cast_nullable_to_non_nullable
as WorkplaceType?,jobLocation: freezed == jobLocation ? _self.jobLocation : jobLocation // ignore: cast_nullable_to_non_nullable
as String?,companyWebsite: freezed == companyWebsite ? _self.companyWebsite : companyWebsite // ignore: cast_nullable_to_non_nullable
as String?,salaryMin: freezed == salaryMin ? _self.salaryMin : salaryMin // ignore: cast_nullable_to_non_nullable
as double?,salaryMax: freezed == salaryMax ? _self.salaryMax : salaryMax // ignore: cast_nullable_to_non_nullable
as double?,salaryCurrency: freezed == salaryCurrency ? _self.salaryCurrency : salaryCurrency // ignore: cast_nullable_to_non_nullable
as String?,salaryPeriod: freezed == salaryPeriod ? _self.salaryPeriod : salaryPeriod // ignore: cast_nullable_to_non_nullable
as SalaryPeriod?,notes: freezed == notes ? _self.notes : notes // ignore: cast_nullable_to_non_nullable
as String?,
  ));
}


}


/// @nodoc
mixin _$UpdateApplicationRequest {

@JsonKey(includeIfNull: false) String? get companyName;@JsonKey(includeIfNull: false) String? get positionTitle;@JsonKey(includeIfNull: false) ApplicationStatus? get status;@JsonKey(includeIfNull: false) EmploymentType? get employmentType;@JsonKey(includeIfNull: false) WorkplaceType? get workplaceType;@JsonKey(includeIfNull: false) String? get jobLocation;@JsonKey(includeIfNull: false) String? get companyWebsite;@JsonKey(includeIfNull: false) double? get salaryMin;@JsonKey(includeIfNull: false) double? get salaryMax;@JsonKey(includeIfNull: false) String? get salaryCurrency;@JsonKey(includeIfNull: false) SalaryPeriod? get salaryPeriod;@JsonKey(includeIfNull: false) String? get notes;
/// Create a copy of UpdateApplicationRequest
/// with the given fields replaced by the non-null parameter values.
@JsonKey(includeFromJson: false, includeToJson: false)
@pragma('vm:prefer-inline')
$UpdateApplicationRequestCopyWith<UpdateApplicationRequest> get copyWith => _$UpdateApplicationRequestCopyWithImpl<UpdateApplicationRequest>(this as UpdateApplicationRequest, _$identity);

  /// Serializes this UpdateApplicationRequest to a JSON map.
  Map<String, dynamic> toJson();


@override
bool operator ==(Object other) {
  final _this = this as UpdateApplicationRequest;
  return identical(this, other) || (other.runtimeType == runtimeType&&other is UpdateApplicationRequest&&(identical(other.companyName, _this.companyName) || other.companyName == _this.companyName)&&(identical(other.positionTitle, _this.positionTitle) || other.positionTitle == _this.positionTitle)&&(identical(other.status, _this.status) || other.status == _this.status)&&(identical(other.employmentType, _this.employmentType) || other.employmentType == _this.employmentType)&&(identical(other.workplaceType, _this.workplaceType) || other.workplaceType == _this.workplaceType)&&(identical(other.jobLocation, _this.jobLocation) || other.jobLocation == _this.jobLocation)&&(identical(other.companyWebsite, _this.companyWebsite) || other.companyWebsite == _this.companyWebsite)&&(identical(other.salaryMin, _this.salaryMin) || other.salaryMin == _this.salaryMin)&&(identical(other.salaryMax, _this.salaryMax) || other.salaryMax == _this.salaryMax)&&(identical(other.salaryCurrency, _this.salaryCurrency) || other.salaryCurrency == _this.salaryCurrency)&&(identical(other.salaryPeriod, _this.salaryPeriod) || other.salaryPeriod == _this.salaryPeriod)&&(identical(other.notes, _this.notes) || other.notes == _this.notes));
}

@JsonKey(includeFromJson: false, includeToJson: false)
@override
int get hashCode {
  final _this = this as UpdateApplicationRequest;
  return Object.hash(runtimeType,_this.companyName,_this.positionTitle,_this.status,_this.employmentType,_this.workplaceType,_this.jobLocation,_this.companyWebsite,_this.salaryMin,_this.salaryMax,_this.salaryCurrency,_this.salaryPeriod,_this.notes);
}

@override
String toString() {
  final _this = this as UpdateApplicationRequest;
  return 'UpdateApplicationRequest(companyName: ${_this.companyName}, positionTitle: ${_this.positionTitle}, status: ${_this.status}, employmentType: ${_this.employmentType}, workplaceType: ${_this.workplaceType}, jobLocation: ${_this.jobLocation}, companyWebsite: ${_this.companyWebsite}, salaryMin: ${_this.salaryMin}, salaryMax: ${_this.salaryMax}, salaryCurrency: ${_this.salaryCurrency}, salaryPeriod: ${_this.salaryPeriod}, notes: ${_this.notes})';
}


}

/// @nodoc
abstract mixin class $UpdateApplicationRequestCopyWith<$Res>  {
  factory $UpdateApplicationRequestCopyWith(UpdateApplicationRequest value, $Res Function(UpdateApplicationRequest) _then) = _$UpdateApplicationRequestCopyWithImpl;
@useResult
$Res call({
@JsonKey(includeIfNull: false) String? companyName,@JsonKey(includeIfNull: false) String? positionTitle,@JsonKey(includeIfNull: false) ApplicationStatus? status,@JsonKey(includeIfNull: false) EmploymentType? employmentType,@JsonKey(includeIfNull: false) WorkplaceType? workplaceType,@JsonKey(includeIfNull: false) String? jobLocation,@JsonKey(includeIfNull: false) String? companyWebsite,@JsonKey(includeIfNull: false) double? salaryMin,@JsonKey(includeIfNull: false) double? salaryMax,@JsonKey(includeIfNull: false) String? salaryCurrency,@JsonKey(includeIfNull: false) SalaryPeriod? salaryPeriod,@JsonKey(includeIfNull: false) String? notes
});




}
/// @nodoc
class _$UpdateApplicationRequestCopyWithImpl<$Res>
    implements $UpdateApplicationRequestCopyWith<$Res> {
  _$UpdateApplicationRequestCopyWithImpl(this._self, this._then);

  final UpdateApplicationRequest _self;
  final $Res Function(UpdateApplicationRequest) _then;

/// Create a copy of UpdateApplicationRequest
/// with the given fields replaced by the non-null parameter values.
@pragma('vm:prefer-inline') @override $Res call({Object? companyName = freezed,Object? positionTitle = freezed,Object? status = freezed,Object? employmentType = freezed,Object? workplaceType = freezed,Object? jobLocation = freezed,Object? companyWebsite = freezed,Object? salaryMin = freezed,Object? salaryMax = freezed,Object? salaryCurrency = freezed,Object? salaryPeriod = freezed,Object? notes = freezed,}) {
  return _then(UpdateApplicationRequest(
companyName: freezed == companyName ? _self.companyName : companyName // ignore: cast_nullable_to_non_nullable
as String?,positionTitle: freezed == positionTitle ? _self.positionTitle : positionTitle // ignore: cast_nullable_to_non_nullable
as String?,status: freezed == status ? _self.status : status // ignore: cast_nullable_to_non_nullable
as ApplicationStatus?,employmentType: freezed == employmentType ? _self.employmentType : employmentType // ignore: cast_nullable_to_non_nullable
as EmploymentType?,workplaceType: freezed == workplaceType ? _self.workplaceType : workplaceType // ignore: cast_nullable_to_non_nullable
as WorkplaceType?,jobLocation: freezed == jobLocation ? _self.jobLocation : jobLocation // ignore: cast_nullable_to_non_nullable
as String?,companyWebsite: freezed == companyWebsite ? _self.companyWebsite : companyWebsite // ignore: cast_nullable_to_non_nullable
as String?,salaryMin: freezed == salaryMin ? _self.salaryMin : salaryMin // ignore: cast_nullable_to_non_nullable
as double?,salaryMax: freezed == salaryMax ? _self.salaryMax : salaryMax // ignore: cast_nullable_to_non_nullable
as double?,salaryCurrency: freezed == salaryCurrency ? _self.salaryCurrency : salaryCurrency // ignore: cast_nullable_to_non_nullable
as String?,salaryPeriod: freezed == salaryPeriod ? _self.salaryPeriod : salaryPeriod // ignore: cast_nullable_to_non_nullable
as SalaryPeriod?,notes: freezed == notes ? _self.notes : notes // ignore: cast_nullable_to_non_nullable
as String?,
  ));
}

}


/// Adds pattern-matching-related methods to [UpdateApplicationRequest].
extension UpdateApplicationRequestPatterns on UpdateApplicationRequest {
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

@optionalTypeArgs TResult maybeMap<TResult extends Object?>(TResult Function( _UpdateApplicationRequest value)?  $default,{required TResult orElse(),}){
final _that = this;
switch (_that) {
case _UpdateApplicationRequest() when $default != null:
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

@optionalTypeArgs TResult map<TResult extends Object?>(TResult Function( _UpdateApplicationRequest value)  $default,){
final _that = this;
switch (_that) {
case _UpdateApplicationRequest():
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

@optionalTypeArgs TResult? mapOrNull<TResult extends Object?>(TResult? Function( _UpdateApplicationRequest value)?  $default,){
final _that = this;
switch (_that) {
case _UpdateApplicationRequest() when $default != null:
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

@optionalTypeArgs TResult maybeWhen<TResult extends Object?>(TResult Function(@JsonKey(includeIfNull: false)  String? companyName, @JsonKey(includeIfNull: false)  String? positionTitle, @JsonKey(includeIfNull: false)  ApplicationStatus? status, @JsonKey(includeIfNull: false)  EmploymentType? employmentType, @JsonKey(includeIfNull: false)  WorkplaceType? workplaceType, @JsonKey(includeIfNull: false)  String? jobLocation, @JsonKey(includeIfNull: false)  String? companyWebsite, @JsonKey(includeIfNull: false)  double? salaryMin, @JsonKey(includeIfNull: false)  double? salaryMax, @JsonKey(includeIfNull: false)  String? salaryCurrency, @JsonKey(includeIfNull: false)  SalaryPeriod? salaryPeriod, @JsonKey(includeIfNull: false)  String? notes)?  $default,{required TResult orElse(),}) {final _that = this;
switch (_that) {
case _UpdateApplicationRequest() when $default != null:
return $default(_that.companyName,_that.positionTitle,_that.status,_that.employmentType,_that.workplaceType,_that.jobLocation,_that.companyWebsite,_that.salaryMin,_that.salaryMax,_that.salaryCurrency,_that.salaryPeriod,_that.notes);case _:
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

@optionalTypeArgs TResult when<TResult extends Object?>(TResult Function(@JsonKey(includeIfNull: false)  String? companyName, @JsonKey(includeIfNull: false)  String? positionTitle, @JsonKey(includeIfNull: false)  ApplicationStatus? status, @JsonKey(includeIfNull: false)  EmploymentType? employmentType, @JsonKey(includeIfNull: false)  WorkplaceType? workplaceType, @JsonKey(includeIfNull: false)  String? jobLocation, @JsonKey(includeIfNull: false)  String? companyWebsite, @JsonKey(includeIfNull: false)  double? salaryMin, @JsonKey(includeIfNull: false)  double? salaryMax, @JsonKey(includeIfNull: false)  String? salaryCurrency, @JsonKey(includeIfNull: false)  SalaryPeriod? salaryPeriod, @JsonKey(includeIfNull: false)  String? notes)  $default,) {final _that = this;
switch (_that) {
case _UpdateApplicationRequest():
return $default(_that.companyName,_that.positionTitle,_that.status,_that.employmentType,_that.workplaceType,_that.jobLocation,_that.companyWebsite,_that.salaryMin,_that.salaryMax,_that.salaryCurrency,_that.salaryPeriod,_that.notes);case _:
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

@optionalTypeArgs TResult? whenOrNull<TResult extends Object?>(TResult? Function(@JsonKey(includeIfNull: false)  String? companyName, @JsonKey(includeIfNull: false)  String? positionTitle, @JsonKey(includeIfNull: false)  ApplicationStatus? status, @JsonKey(includeIfNull: false)  EmploymentType? employmentType, @JsonKey(includeIfNull: false)  WorkplaceType? workplaceType, @JsonKey(includeIfNull: false)  String? jobLocation, @JsonKey(includeIfNull: false)  String? companyWebsite, @JsonKey(includeIfNull: false)  double? salaryMin, @JsonKey(includeIfNull: false)  double? salaryMax, @JsonKey(includeIfNull: false)  String? salaryCurrency, @JsonKey(includeIfNull: false)  SalaryPeriod? salaryPeriod, @JsonKey(includeIfNull: false)  String? notes)?  $default,) {final _that = this;
switch (_that) {
case _UpdateApplicationRequest() when $default != null:
return $default(_that.companyName,_that.positionTitle,_that.status,_that.employmentType,_that.workplaceType,_that.jobLocation,_that.companyWebsite,_that.salaryMin,_that.salaryMax,_that.salaryCurrency,_that.salaryPeriod,_that.notes);case _:
  return null;

}
}

}

/// @nodoc
@JsonSerializable()

class _UpdateApplicationRequest implements UpdateApplicationRequest {
  const _UpdateApplicationRequest({@JsonKey(includeIfNull: false) this.companyName, @JsonKey(includeIfNull: false) this.positionTitle, @JsonKey(includeIfNull: false) this.status, @JsonKey(includeIfNull: false) this.employmentType, @JsonKey(includeIfNull: false) this.workplaceType, @JsonKey(includeIfNull: false) this.jobLocation, @JsonKey(includeIfNull: false) this.companyWebsite, @JsonKey(includeIfNull: false) this.salaryMin, @JsonKey(includeIfNull: false) this.salaryMax, @JsonKey(includeIfNull: false) this.salaryCurrency, @JsonKey(includeIfNull: false) this.salaryPeriod, @JsonKey(includeIfNull: false) this.notes});
  factory _UpdateApplicationRequest.fromJson(Map<String, dynamic> json) => _$UpdateApplicationRequestFromJson(json);

@override@JsonKey(includeIfNull: false) final  String? companyName;
@override@JsonKey(includeIfNull: false) final  String? positionTitle;
@override@JsonKey(includeIfNull: false) final  ApplicationStatus? status;
@override@JsonKey(includeIfNull: false) final  EmploymentType? employmentType;
@override@JsonKey(includeIfNull: false) final  WorkplaceType? workplaceType;
@override@JsonKey(includeIfNull: false) final  String? jobLocation;
@override@JsonKey(includeIfNull: false) final  String? companyWebsite;
@override@JsonKey(includeIfNull: false) final  double? salaryMin;
@override@JsonKey(includeIfNull: false) final  double? salaryMax;
@override@JsonKey(includeIfNull: false) final  String? salaryCurrency;
@override@JsonKey(includeIfNull: false) final  SalaryPeriod? salaryPeriod;
@override@JsonKey(includeIfNull: false) final  String? notes;

/// Create a copy of UpdateApplicationRequest
/// with the given fields replaced by the non-null parameter values.
@override @JsonKey(includeFromJson: false, includeToJson: false)
@pragma('vm:prefer-inline')
_$UpdateApplicationRequestCopyWith<_UpdateApplicationRequest> get copyWith => __$UpdateApplicationRequestCopyWithImpl<_UpdateApplicationRequest>(this, _$identity);

@override
Map<String, dynamic> toJson() {
  return _$UpdateApplicationRequestToJson(this, );
}

@override
bool operator ==(Object other) {
    return identical(this, other) || (other.runtimeType == runtimeType&&other is _UpdateApplicationRequest&&(identical(other.companyName, companyName) || other.companyName == companyName)&&(identical(other.positionTitle, positionTitle) || other.positionTitle == positionTitle)&&(identical(other.status, status) || other.status == status)&&(identical(other.employmentType, employmentType) || other.employmentType == employmentType)&&(identical(other.workplaceType, workplaceType) || other.workplaceType == workplaceType)&&(identical(other.jobLocation, jobLocation) || other.jobLocation == jobLocation)&&(identical(other.companyWebsite, companyWebsite) || other.companyWebsite == companyWebsite)&&(identical(other.salaryMin, salaryMin) || other.salaryMin == salaryMin)&&(identical(other.salaryMax, salaryMax) || other.salaryMax == salaryMax)&&(identical(other.salaryCurrency, salaryCurrency) || other.salaryCurrency == salaryCurrency)&&(identical(other.salaryPeriod, salaryPeriod) || other.salaryPeriod == salaryPeriod)&&(identical(other.notes, notes) || other.notes == notes));
}

@JsonKey(includeFromJson: false, includeToJson: false)
@override
int get hashCode {
    return Object.hash(runtimeType,companyName,positionTitle,status,employmentType,workplaceType,jobLocation,companyWebsite,salaryMin,salaryMax,salaryCurrency,salaryPeriod,notes);
}

@override
String toString() {
    return 'UpdateApplicationRequest(companyName: $companyName, positionTitle: $positionTitle, status: $status, employmentType: $employmentType, workplaceType: $workplaceType, jobLocation: $jobLocation, companyWebsite: $companyWebsite, salaryMin: $salaryMin, salaryMax: $salaryMax, salaryCurrency: $salaryCurrency, salaryPeriod: $salaryPeriod, notes: $notes)';
}


}

/// @nodoc
abstract mixin class _$UpdateApplicationRequestCopyWith<$Res> implements $UpdateApplicationRequestCopyWith<$Res> {
  factory _$UpdateApplicationRequestCopyWith(_UpdateApplicationRequest value, $Res Function(_UpdateApplicationRequest) _then) = __$UpdateApplicationRequestCopyWithImpl;
@override @useResult
$Res call({
@JsonKey(includeIfNull: false) String? companyName,@JsonKey(includeIfNull: false) String? positionTitle,@JsonKey(includeIfNull: false) ApplicationStatus? status,@JsonKey(includeIfNull: false) EmploymentType? employmentType,@JsonKey(includeIfNull: false) WorkplaceType? workplaceType,@JsonKey(includeIfNull: false) String? jobLocation,@JsonKey(includeIfNull: false) String? companyWebsite,@JsonKey(includeIfNull: false) double? salaryMin,@JsonKey(includeIfNull: false) double? salaryMax,@JsonKey(includeIfNull: false) String? salaryCurrency,@JsonKey(includeIfNull: false) SalaryPeriod? salaryPeriod,@JsonKey(includeIfNull: false) String? notes
});




}
/// @nodoc
class __$UpdateApplicationRequestCopyWithImpl<$Res>
    implements _$UpdateApplicationRequestCopyWith<$Res> {
  __$UpdateApplicationRequestCopyWithImpl(this._self, this._then);

  final _UpdateApplicationRequest _self;
  final $Res Function(_UpdateApplicationRequest) _then;

/// Create a copy of UpdateApplicationRequest
/// with the given fields replaced by the non-null parameter values.
@override @pragma('vm:prefer-inline') $Res call({Object? companyName = freezed,Object? positionTitle = freezed,Object? status = freezed,Object? employmentType = freezed,Object? workplaceType = freezed,Object? jobLocation = freezed,Object? companyWebsite = freezed,Object? salaryMin = freezed,Object? salaryMax = freezed,Object? salaryCurrency = freezed,Object? salaryPeriod = freezed,Object? notes = freezed,}) {
  return _then(_UpdateApplicationRequest(
companyName: freezed == companyName ? _self.companyName : companyName // ignore: cast_nullable_to_non_nullable
as String?,positionTitle: freezed == positionTitle ? _self.positionTitle : positionTitle // ignore: cast_nullable_to_non_nullable
as String?,status: freezed == status ? _self.status : status // ignore: cast_nullable_to_non_nullable
as ApplicationStatus?,employmentType: freezed == employmentType ? _self.employmentType : employmentType // ignore: cast_nullable_to_non_nullable
as EmploymentType?,workplaceType: freezed == workplaceType ? _self.workplaceType : workplaceType // ignore: cast_nullable_to_non_nullable
as WorkplaceType?,jobLocation: freezed == jobLocation ? _self.jobLocation : jobLocation // ignore: cast_nullable_to_non_nullable
as String?,companyWebsite: freezed == companyWebsite ? _self.companyWebsite : companyWebsite // ignore: cast_nullable_to_non_nullable
as String?,salaryMin: freezed == salaryMin ? _self.salaryMin : salaryMin // ignore: cast_nullable_to_non_nullable
as double?,salaryMax: freezed == salaryMax ? _self.salaryMax : salaryMax // ignore: cast_nullable_to_non_nullable
as double?,salaryCurrency: freezed == salaryCurrency ? _self.salaryCurrency : salaryCurrency // ignore: cast_nullable_to_non_nullable
as String?,salaryPeriod: freezed == salaryPeriod ? _self.salaryPeriod : salaryPeriod // ignore: cast_nullable_to_non_nullable
as SalaryPeriod?,notes: freezed == notes ? _self.notes : notes // ignore: cast_nullable_to_non_nullable
as String?,
  ));
}


}


/// @nodoc
mixin _$UpdateApplicationStatusRequest {

 ApplicationStatus get status;@JsonKey(includeIfNull: false) String? get changedAt;
/// Create a copy of UpdateApplicationStatusRequest
/// with the given fields replaced by the non-null parameter values.
@JsonKey(includeFromJson: false, includeToJson: false)
@pragma('vm:prefer-inline')
$UpdateApplicationStatusRequestCopyWith<UpdateApplicationStatusRequest> get copyWith => _$UpdateApplicationStatusRequestCopyWithImpl<UpdateApplicationStatusRequest>(this as UpdateApplicationStatusRequest, _$identity);

  /// Serializes this UpdateApplicationStatusRequest to a JSON map.
  Map<String, dynamic> toJson();


@override
bool operator ==(Object other) {
  final _this = this as UpdateApplicationStatusRequest;
  return identical(this, other) || (other.runtimeType == runtimeType&&other is UpdateApplicationStatusRequest&&(identical(other.status, _this.status) || other.status == _this.status)&&(identical(other.changedAt, _this.changedAt) || other.changedAt == _this.changedAt));
}

@JsonKey(includeFromJson: false, includeToJson: false)
@override
int get hashCode {
  final _this = this as UpdateApplicationStatusRequest;
  return Object.hash(runtimeType,_this.status,_this.changedAt);
}

@override
String toString() {
  final _this = this as UpdateApplicationStatusRequest;
  return 'UpdateApplicationStatusRequest(status: ${_this.status}, changedAt: ${_this.changedAt})';
}


}

/// @nodoc
abstract mixin class $UpdateApplicationStatusRequestCopyWith<$Res>  {
  factory $UpdateApplicationStatusRequestCopyWith(UpdateApplicationStatusRequest value, $Res Function(UpdateApplicationStatusRequest) _then) = _$UpdateApplicationStatusRequestCopyWithImpl;
@useResult
$Res call({
 ApplicationStatus status,@JsonKey(includeIfNull: false) String? changedAt
});




}
/// @nodoc
class _$UpdateApplicationStatusRequestCopyWithImpl<$Res>
    implements $UpdateApplicationStatusRequestCopyWith<$Res> {
  _$UpdateApplicationStatusRequestCopyWithImpl(this._self, this._then);

  final UpdateApplicationStatusRequest _self;
  final $Res Function(UpdateApplicationStatusRequest) _then;

/// Create a copy of UpdateApplicationStatusRequest
/// with the given fields replaced by the non-null parameter values.
@pragma('vm:prefer-inline') @override $Res call({Object? status = null,Object? changedAt = freezed,}) {
  return _then(UpdateApplicationStatusRequest(
status: null == status ? _self.status : status // ignore: cast_nullable_to_non_nullable
as ApplicationStatus,changedAt: freezed == changedAt ? _self.changedAt : changedAt // ignore: cast_nullable_to_non_nullable
as String?,
  ));
}

}


/// Adds pattern-matching-related methods to [UpdateApplicationStatusRequest].
extension UpdateApplicationStatusRequestPatterns on UpdateApplicationStatusRequest {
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

@optionalTypeArgs TResult maybeMap<TResult extends Object?>(TResult Function( _UpdateApplicationStatusRequest value)?  $default,{required TResult orElse(),}){
final _that = this;
switch (_that) {
case _UpdateApplicationStatusRequest() when $default != null:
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

@optionalTypeArgs TResult map<TResult extends Object?>(TResult Function( _UpdateApplicationStatusRequest value)  $default,){
final _that = this;
switch (_that) {
case _UpdateApplicationStatusRequest():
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

@optionalTypeArgs TResult? mapOrNull<TResult extends Object?>(TResult? Function( _UpdateApplicationStatusRequest value)?  $default,){
final _that = this;
switch (_that) {
case _UpdateApplicationStatusRequest() when $default != null:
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

@optionalTypeArgs TResult maybeWhen<TResult extends Object?>(TResult Function( ApplicationStatus status, @JsonKey(includeIfNull: false)  String? changedAt)?  $default,{required TResult orElse(),}) {final _that = this;
switch (_that) {
case _UpdateApplicationStatusRequest() when $default != null:
return $default(_that.status,_that.changedAt);case _:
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

@optionalTypeArgs TResult when<TResult extends Object?>(TResult Function( ApplicationStatus status, @JsonKey(includeIfNull: false)  String? changedAt)  $default,) {final _that = this;
switch (_that) {
case _UpdateApplicationStatusRequest():
return $default(_that.status,_that.changedAt);case _:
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

@optionalTypeArgs TResult? whenOrNull<TResult extends Object?>(TResult? Function( ApplicationStatus status, @JsonKey(includeIfNull: false)  String? changedAt)?  $default,) {final _that = this;
switch (_that) {
case _UpdateApplicationStatusRequest() when $default != null:
return $default(_that.status,_that.changedAt);case _:
  return null;

}
}

}

/// @nodoc
@JsonSerializable()

class _UpdateApplicationStatusRequest implements UpdateApplicationStatusRequest {
  const _UpdateApplicationStatusRequest({required this.status, @JsonKey(includeIfNull: false) this.changedAt});
  factory _UpdateApplicationStatusRequest.fromJson(Map<String, dynamic> json) => _$UpdateApplicationStatusRequestFromJson(json);

@override final  ApplicationStatus status;
@override@JsonKey(includeIfNull: false) final  String? changedAt;

/// Create a copy of UpdateApplicationStatusRequest
/// with the given fields replaced by the non-null parameter values.
@override @JsonKey(includeFromJson: false, includeToJson: false)
@pragma('vm:prefer-inline')
_$UpdateApplicationStatusRequestCopyWith<_UpdateApplicationStatusRequest> get copyWith => __$UpdateApplicationStatusRequestCopyWithImpl<_UpdateApplicationStatusRequest>(this, _$identity);

@override
Map<String, dynamic> toJson() {
  return _$UpdateApplicationStatusRequestToJson(this, );
}

@override
bool operator ==(Object other) {
    return identical(this, other) || (other.runtimeType == runtimeType&&other is _UpdateApplicationStatusRequest&&(identical(other.status, status) || other.status == status)&&(identical(other.changedAt, changedAt) || other.changedAt == changedAt));
}

@JsonKey(includeFromJson: false, includeToJson: false)
@override
int get hashCode {
    return Object.hash(runtimeType,status,changedAt);
}

@override
String toString() {
    return 'UpdateApplicationStatusRequest(status: $status, changedAt: $changedAt)';
}


}

/// @nodoc
abstract mixin class _$UpdateApplicationStatusRequestCopyWith<$Res> implements $UpdateApplicationStatusRequestCopyWith<$Res> {
  factory _$UpdateApplicationStatusRequestCopyWith(_UpdateApplicationStatusRequest value, $Res Function(_UpdateApplicationStatusRequest) _then) = __$UpdateApplicationStatusRequestCopyWithImpl;
@override @useResult
$Res call({
 ApplicationStatus status,@JsonKey(includeIfNull: false) String? changedAt
});




}
/// @nodoc
class __$UpdateApplicationStatusRequestCopyWithImpl<$Res>
    implements _$UpdateApplicationStatusRequestCopyWith<$Res> {
  __$UpdateApplicationStatusRequestCopyWithImpl(this._self, this._then);

  final _UpdateApplicationStatusRequest _self;
  final $Res Function(_UpdateApplicationStatusRequest) _then;

/// Create a copy of UpdateApplicationStatusRequest
/// with the given fields replaced by the non-null parameter values.
@override @pragma('vm:prefer-inline') $Res call({Object? status = null,Object? changedAt = freezed,}) {
  return _then(_UpdateApplicationStatusRequest(
status: null == status ? _self.status : status // ignore: cast_nullable_to_non_nullable
as ApplicationStatus,changedAt: freezed == changedAt ? _self.changedAt : changedAt // ignore: cast_nullable_to_non_nullable
as String?,
  ));
}


}

// dart format on
