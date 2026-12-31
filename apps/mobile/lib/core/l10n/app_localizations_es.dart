// ignore: unused_import
import 'package:intl/intl.dart' as intl;

import 'app_localizations.dart';

// ignore_for_file: type=lint

/// The translations for Spanish Castilian (`es`).
class AppLocalizationsEs extends AppLocalizations {
  AppLocalizationsEs([String locale = 'es']) : super(locale);

  @override
  String get appName => 'Job App Tracker';

  @override
  String get appShortName => 'Job Tracker';

  @override
  String get appDescription =>
      'Gestiona cada candidatura, entrevista y seguimiento en un solo lugar.';

  @override
  String get navDashboard => 'Panel';

  @override
  String get navApplications => 'Candidaturas';

  @override
  String get navCalendar => 'Calendario';

  @override
  String get navSettings => 'Configuración';

  @override
  String get languageLabel => 'Idioma';

  @override
  String get languageEnglish => 'English';

  @override
  String get languageSpanish => 'Español';

  @override
  String get languageFilipino => 'Filipino';

  @override
  String get languageJapanese => '日本語';

  @override
  String get languageKorean => '한국어';

  @override
  String get sessionSignOut => 'Cerrar sesión';

  @override
  String get sessionSigningOut => 'Cerrando sesión…';

  @override
  String get statusLoading => 'Cargando…';

  @override
  String get loginSubtitle =>
      'Inicia sesión para gestionar tus solicitudes de empleo';

  @override
  String get loginContinueWithGoogle => 'Continuar con Google';

  @override
  String get loginSubmitting => 'Redirigiendo a Google…';

  @override
  String get loginGoogleHint =>
      'Inicia sesión o crea una cuenta automáticamente con Google.';

  @override
  String get loginAccountDeleted =>
      'Tu cuenta y todos los datos asociados se han eliminado permanentemente.';

  @override
  String get loginErrorUnexpected =>
      'Se produjo un error inesperado. Inténtalo de nuevo.';

  @override
  String get authErrorCancelled =>
      'Se canceló el inicio de sesión con Google. Inténtalo de nuevo.';

  @override
  String get authErrorSessionExpired =>
      'Tu sesión de inicio ha caducado. Inténtalo de nuevo.';

  @override
  String get authErrorAccountLink =>
      'No se pudo vincular tu cuenta de Google. Inténtalo de nuevo.';

  @override
  String get authErrorUserInfo =>
      'No se pudo obtener tu perfil de Google. Inténtalo de nuevo.';

  @override
  String get authErrorSessionInvalid =>
      'Tu sesión ha caducado. Inicia sesión de nuevo.';

  @override
  String get authErrorValidation =>
      'Revisa los datos ingresados e inténtalo de nuevo.';

  @override
  String get authErrorRateLimit => 'Demasiados intentos. Inténtalo más tarde.';

  @override
  String get authErrorNetwork =>
      'No se pudo conectar con el servidor API. Revisa tu conexión a internet y la configuración del servidor API e inténtalo de nuevo.';

  @override
  String get authErrorInvalidApiServer =>
      'El servidor configurado no es una API válida de Job App Tracker. Revisa la configuración del servidor API e inténtalo de nuevo.';

  @override
  String get offlineBannerMessage =>
      'Sin conexión. Revisa tu conexión a internet.';

  @override
  String get onlineBannerRestored => 'Conexión restablecida';

  @override
  String get retryAction => 'Reintentar';

  @override
  String get comingSoonPlaceholder => 'Próximamente';

  @override
  String signedInAs(String email) {
    return 'Sesión iniciada como $email';
  }

  @override
  String get applicationsTitle => 'Aplicaciones';

  @override
  String get applicationsSearchPlaceholder => 'Buscar empresa o puesto…';

  @override
  String get applicationsSearchAriaLabel => 'Buscar aplicaciones';

  @override
  String get applicationsSearchClear => 'Borrar búsqueda';

  @override
  String get applicationsFiltersTitle => 'Filtros';

  @override
  String get applicationsFiltersOpen => 'Abrir filtros';

  @override
  String applicationsFiltersOpenWithCount(int count) {
    return 'Abrir filtros ($count activos)';
  }

  @override
  String get applicationsFiltersStatus => 'Estado';

  @override
  String get applicationsFiltersIncludeDeleted =>
      'Incluir aplicaciones eliminadas';

  @override
  String get applicationsFiltersApply => 'Aplicar filtros';

  @override
  String get applicationsFiltersClearAll => 'Borrar todos los filtros';

  @override
  String get statusDraft => 'Borrador';

  @override
  String get statusApplied => 'Enviada';

  @override
  String get statusScreening => 'Cribado';

  @override
  String get statusInterview => 'Entrevista';

  @override
  String get statusTechnicalInterview => 'Entrevista técnica';

  @override
  String get statusFinalInterview => 'Entrevista final';

  @override
  String get statusOffer => 'Oferta';

  @override
  String get statusAccepted => 'Aceptada';

  @override
  String get statusRejected => 'Rechazada';

  @override
  String get statusWithdrawn => 'Retirada';

  @override
  String get employmentFullTime => 'Jornada completa';

  @override
  String get employmentPartTime => 'Media jornada';

  @override
  String get employmentContract => 'Contrato';

  @override
  String get employmentInternship => 'Prácticas';

  @override
  String get employmentTemporary => 'Temporal';

  @override
  String get employmentFreelance => 'Freelance';

  @override
  String get workplaceRemote => 'Remoto';

  @override
  String get workplaceHybrid => 'Híbrido';

  @override
  String get workplaceOnsite => 'Presencial';

  @override
  String applicationCardView(String company) {
    return 'Ver detalles de $company';
  }

  @override
  String applicationCardAppliedOn(String date) {
    return 'Enviada el $date';
  }

  @override
  String applicationCardCreatedOn(String date) {
    return 'Creada el $date';
  }

  @override
  String applicationCardDeletedOn(String date) {
    return 'Eliminada el $date';
  }

  @override
  String applicationCardEdit(String company) {
    return 'Editar aplicación de $company';
  }

  @override
  String applicationCardDelete(String company) {
    return 'Eliminar aplicación de $company';
  }

  @override
  String applicationCardRestore(String company) {
    return 'Restaurar aplicación de $company';
  }

  @override
  String applicationCardPermanentDelete(String company) {
    return 'Eliminar definitivamente la aplicación de $company';
  }

  @override
  String get applicationsLoading => 'Cargando aplicaciones';

  @override
  String get applicationsLoadError => 'No se pudieron cargar las aplicaciones.';

  @override
  String get applicationsLoadMoreError =>
      'No se pudieron cargar más aplicaciones.';

  @override
  String get applicationsRefreshError =>
      'No se pudieron actualizar las aplicaciones. Inténtalo de nuevo.';

  @override
  String get applicationsLoadMore => 'Cargar más';

  @override
  String get applicationsLoadingMore => 'Cargando más aplicaciones…';

  @override
  String applicationsShowingCount(int shown, int total) {
    return 'Mostrando $shown de $total';
  }

  @override
  String get applicationsRetry => 'Reintentar';

  @override
  String get applicationsEmpty => 'Todavía no hay aplicaciones.';

  @override
  String get applicationsEmptyDeleted =>
      'No se encontraron aplicaciones eliminadas.';

  @override
  String get applicationsEmptyFiltered =>
      'No se encontraron aplicaciones que coincidan.';

  @override
  String get applicationsEmptyFilteredHint =>
      'Prueba a ajustar o borrar tus filtros.';

  @override
  String get applicationsEmptyHint =>
      'Pulsa el botón + para añadir tu primera aplicación.';

  @override
  String get applicationsFabLabel => 'Añadir aplicación';

  @override
  String get applicationFormCreateTitle => 'Nueva aplicación';

  @override
  String get applicationFormEditTitle => 'Editar aplicación';

  @override
  String get applicationFormStepBasics => 'Básicos';

  @override
  String get applicationFormStepDetails => 'Detalles';

  @override
  String get applicationFormStepHintBasics => 'Paso 1 — Básicos';

  @override
  String get applicationFormStepHintDetails => 'Paso 2 — Detalles';

  @override
  String get applicationFormCompanyName => 'Nombre de la empresa';

  @override
  String get applicationFormCompanyNamePlaceholder => 'p. ej. Google';

  @override
  String get applicationFormPositionTitle => 'Puesto';

  @override
  String get applicationFormPositionTitlePlaceholder =>
      'p. ej. Ingeniero de software';

  @override
  String get applicationFormEmploymentType => 'Tipo de jornada';

  @override
  String get applicationFormWorkplaceType => 'Modalidad';

  @override
  String get applicationFormNone => 'Ninguno';

  @override
  String get applicationFormLocation => 'Ubicación';

  @override
  String get applicationFormLocationPlaceholder => 'Ciudad, país';

  @override
  String get applicationFormWebsite => 'Web de la empresa';

  @override
  String get applicationFormWebsitePlaceholder => 'https://ejemplo.com';

  @override
  String get applicationFormSalaryMin => 'Salario mínimo';

  @override
  String get applicationFormSalaryMax => 'Salario máximo';

  @override
  String get applicationFormCurrency => 'Moneda';

  @override
  String get applicationFormNotes => 'Notas';

  @override
  String get applicationFormBack => 'Atrás';

  @override
  String get applicationFormCancel => 'Cancelar';

  @override
  String get applicationFormNext => 'Siguiente';

  @override
  String get applicationFormSave => 'Guardar';

  @override
  String get applicationFormCreate => 'Crear';

  @override
  String get applicationFormErrorCompanyName =>
      'El nombre de la empresa es obligatorio.';

  @override
  String get applicationFormErrorPositionTitle => 'El puesto es obligatorio.';

  @override
  String get applicationFormErrorWebsite =>
      'Introduce una URL válida que empiece por http:// o https://.';

  @override
  String get applicationFormErrorSalaryNumber => 'Debe ser un número entero.';

  @override
  String get applicationFormErrorSalaryNegative =>
      'El salario debe ser no negativo.';

  @override
  String get applicationFormErrorSalaryMaxValue =>
      'El importe del salario es demasiado grande.';

  @override
  String get applicationFormErrorSalaryRange =>
      'El salario máximo debe ser mayor o igual que el mínimo.';

  @override
  String get applicationDeleteTitle => '¿Eliminar la aplicación?';

  @override
  String get applicationPermanentDeleteTitle =>
      '¿Eliminar la aplicación definitivamente?';

  @override
  String applicationDeleteBody(String company) {
    return '¿Seguro que quieres eliminar la aplicación de \"$company\"? Podrás restaurarla más adelante.';
  }

  @override
  String applicationPermanentDeleteBody(String company) {
    return 'Esto eliminará definitivamente la aplicación de \"$company\". Esta acción no se puede deshacer.';
  }

  @override
  String get applicationDeleteCancel => 'Cancelar';

  @override
  String get applicationDeleteConfirm => 'Eliminar';

  @override
  String get applicationPermanentDeleteConfirm => 'Eliminar definitivamente';

  @override
  String get applicationMessageCreated => 'Aplicación creada.';

  @override
  String get applicationMessageCreateFailed =>
      'No se pudo crear la aplicación.';

  @override
  String get applicationMessageUpdated => 'Aplicación actualizada.';

  @override
  String get applicationMessageUpdateFailed =>
      'No se pudo actualizar la aplicación.';

  @override
  String get applicationMessageDeleted => 'Aplicación eliminada.';

  @override
  String get applicationMessageDeleteFailed =>
      'No se pudo eliminar la aplicación.';

  @override
  String get applicationMessageRestored => 'Aplicación restaurada.';

  @override
  String get applicationMessageRestoreFailed =>
      'No se pudo restaurar la aplicación.';

  @override
  String get applicationMessagePermanentDeleted =>
      'Aplicación eliminada definitivamente.';

  @override
  String get applicationMessagePermanentDeleteFailed =>
      'No se pudo eliminar la aplicación definitivamente.';

  @override
  String get applicationErrorNetwork =>
      'Estás sin conexión o no se puede alcanzar el servidor. Revisa tu conexión e inténtalo de nuevo.';

  @override
  String get applicationErrorRateLimit =>
      'Demasiadas solicitudes. Espera un momento e inténtalo de nuevo.';

  @override
  String get applicationErrorUnauthorized =>
      'Tu sesión ha caducado. Inicia sesión de nuevo.';

  @override
  String get applicationErrorValidation =>
      'Revisa los campos resaltados e inténtalo de nuevo.';

  @override
  String get applicationErrorUnexpected =>
      'Algo salió mal. Inténtalo de nuevo.';

  @override
  String get applicationDetailTitle => 'Detalles de la aplicación';

  @override
  String get applicationDetailBack => 'Volver a las aplicaciones';

  @override
  String get applicationDetailLoading => 'Cargando aplicación';

  @override
  String get applicationDetailLoadError => 'No se pudo cargar la aplicación.';

  @override
  String get applicationDetailLoadErrorHint =>
      'Revisa tu conexión e inténtalo de nuevo.';

  @override
  String get applicationDetailRetry => 'Intentar de nuevo';

  @override
  String get applicationDetailDeletedBanner =>
      'Esta aplicación está eliminada. Restáurala para seguir haciéndole seguimiento.';

  @override
  String get applicationDetailApplied => 'Postulado';

  @override
  String get applicationDetailCreated => 'Creada';

  @override
  String get applicationDetailLocation => 'Ubicación';

  @override
  String get applicationDetailWebsite => 'Sitio web';

  @override
  String get applicationDetailWebsiteOpenError =>
      'No se pudo abrir el enlace del sitio web.';

  @override
  String get applicationDetailSalary => 'Salario';

  @override
  String applicationDetailSalaryRange(String currency, String min, String max) {
    return '$currency $min – $max';
  }

  @override
  String applicationDetailSalaryFrom(String currency, String min) {
    return '$currency $min+';
  }

  @override
  String applicationDetailSalaryUpTo(String currency, String max) {
    return '$currency hasta $max';
  }

  @override
  String get applicationDetailNotes => 'Notas';

  @override
  String get applicationDetailEdit => 'Editar aplicación';

  @override
  String get applicationDetailDelete => 'Eliminar aplicación';

  @override
  String get applicationDetailRestore => 'Restaurar aplicación';

  @override
  String get applicationDetailPermanentDelete => 'Eliminar definitivamente';

  @override
  String get applicationDetailChangeStatus => 'Cambiar estado';

  @override
  String get applicationMessageStatusUpdated => 'Estado actualizado.';

  @override
  String get applicationMessageStatusUpdateFailed =>
      'No se pudo actualizar el estado.';

  @override
  String get applicationMessageInterviewCreated => 'Entrevista agregada.';

  @override
  String get applicationMessageInterviewCreateFailed =>
      'No se pudo agregar la entrevista.';

  @override
  String get applicationMessageInterviewUpdated => 'Entrevista actualizada.';

  @override
  String get applicationMessageInterviewUpdateFailed =>
      'No se pudo actualizar la entrevista.';

  @override
  String get applicationMessageInterviewDeleted => 'Entrevista eliminada.';

  @override
  String get applicationMessageInterviewDeleteFailed =>
      'No se pudo eliminar la entrevista.';

  @override
  String get interviewsTitle => 'Entrevistas';

  @override
  String get interviewsAdd => 'Agregar';

  @override
  String get interviewsAddInterview => 'Agregar entrevista';

  @override
  String get interviewsCardCaption => 'Entrevista';

  @override
  String get interviewsLoading => 'Cargando entrevistas';

  @override
  String get interviewsLoadError => 'No se pudieron cargar las entrevistas.';

  @override
  String get interviewsEmpty => 'Aún no hay entrevistas';

  @override
  String get interviewsEdit => 'Editar entrevista';

  @override
  String interviewsEditLabel(String type) {
    return 'Editar entrevista de $type';
  }

  @override
  String get interviewsDelete => 'Eliminar entrevista';

  @override
  String interviewsDeleteLabel(String type) {
    return 'Eliminar entrevista de $type';
  }

  @override
  String interviewsScheduledAt(String date, String timezone) {
    return '$date ($timezone)';
  }

  @override
  String get interviewTypeScreening => 'Selección';

  @override
  String get interviewTypePhone => 'Telefónica';

  @override
  String get interviewTypeTechnical => 'Técnica';

  @override
  String get interviewTypeFinal => 'Ronda final';

  @override
  String get interviewTypeHr => 'RR. HH.';

  @override
  String get interviewTypeOther => 'Otra';

  @override
  String get interviewFormCreateTitle => 'Agregar entrevista';

  @override
  String get interviewFormEditTitle => 'Editar entrevista';

  @override
  String get interviewFormType => 'Tipo de entrevista';

  @override
  String get interviewFormScheduledDate => 'Fecha';

  @override
  String get interviewFormScheduledTime => 'Hora';

  @override
  String get interviewFormSelectDate => 'Seleccionar fecha';

  @override
  String get interviewFormSelectTime => 'Seleccionar hora';

  @override
  String get interviewFormTimezone => 'Zona horaria';

  @override
  String get interviewFormLocation => 'Ubicación';

  @override
  String get interviewFormLocationPlaceholder =>
      'ej. Google Meet, Teams, Presencial';

  @override
  String get interviewFormNotes => 'Notas';

  @override
  String get interviewFormNotesPlaceholder => 'Notas de preparación…';

  @override
  String get interviewFormScheduledAtRequired =>
      'La fecha y hora programadas son obligatorias.';

  @override
  String get interviewFormCancel => 'Cancelar';

  @override
  String get interviewFormCreate => 'Agregar entrevista';

  @override
  String get interviewFormSave => 'Guardar cambios';

  @override
  String get statusDialogTitle => 'Cambiar estado';

  @override
  String get statusDialogNewStatus => 'Nuevo estado';

  @override
  String get statusDialogChangedOn => 'Cambiado el';

  @override
  String get statusDialogChangedOnRequired =>
      'La fecha de cambio es obligatoria.';

  @override
  String get statusDialogCancel => 'Cancelar';

  @override
  String get statusDialogSave => 'Guardar';

  @override
  String get statusHistoryTitle => 'Historial de estados';

  @override
  String get statusHistoryLoading => 'Cargando historial de estados';

  @override
  String get statusHistoryLoadError =>
      'No se pudo cargar el historial de estados.';

  @override
  String get statusHistoryEmpty => 'Aún no hay cambios de estado registrados.';

  @override
  String statusHistoryTransitionSemantics(
    String oldStatus,
    String newStatus,
    String date,
  ) {
    return 'De $oldStatus a $newStatus el $date';
  }

  @override
  String get dashboardGreetingTitle => '¡Te damos la bienvenida de nuevo!';

  @override
  String get dashboardGreetingSubtitle => 'Sigue y gestiona tus candidaturas.';

  @override
  String get dashboardSummaryAriaLabel => 'Resumen de candidaturas';

  @override
  String get dashboardSummaryApplications => 'Candidaturas';

  @override
  String get dashboardSummaryInProgress => 'En curso';

  @override
  String get dashboardSummaryLoading => 'cargando';

  @override
  String get dashboardSummaryUnavailable => 'no disponible';

  @override
  String get dashboardQuickActionsTitle => 'Acciones rápidas';

  @override
  String get dashboardQuickActionAddTitle => 'Añadir candidatura';

  @override
  String get dashboardQuickActionAddSubtitle =>
      'Registra una nueva candidatura';

  @override
  String get dashboardMessageCreated => 'Candidatura añadida correctamente.';

  @override
  String get dashboardMessageCreateFailed =>
      'No se pudo añadir la candidatura.';

  @override
  String get dashboardUpcomingInterviewSectionLabel => 'Próxima entrevista';

  @override
  String get dashboardUpcomingInterviewHeading => 'Próxima entrevista';

  @override
  String dashboardUpcomingInterviewPositionAtCompany(
    String position,
    String company,
  ) {
    return '$position @ $company';
  }

  @override
  String dashboardUpcomingInterviewTypeAndTime(String type, String time) {
    return '$type · $time';
  }

  @override
  String dashboardUpcomingInterviewAriaLabel(String type, String company) {
    return 'Próxima entrevista: $type en $company';
  }

  @override
  String get calendarTitle => 'Calendario';

  @override
  String get calendarLoading => 'Cargando…';

  @override
  String get calendarUnknown => 'Desconocido';

  @override
  String get calendarToday => 'Hoy';

  @override
  String get calendarPreviousMonth => 'Mes anterior';

  @override
  String get calendarNextMonth => 'Mes siguiente';

  @override
  String get calendarEventApplied => 'Enviada';

  @override
  String get calendarEventInterview => 'Entrevista';

  @override
  String calendarEventTitle(String kind, String company) {
    return '$kind · $company';
  }

  @override
  String calendarMoreEvents(int count) {
    return '+$count más';
  }

  @override
  String get calendarDialogEmpty => 'No hay eventos este día.';

  @override
  String calendarDialogInterviewPrimary(String type) {
    return 'Entrevista de $type';
  }

  @override
  String calendarDialogCompanyPosition(String company, String position) {
    return '$company — $position';
  }

  @override
  String get calendarDialogClose => 'Cerrar';

  @override
  String get calendarLoadError =>
      'No se pudieron cargar los eventos del calendario.';

  @override
  String get calendarDayNoEvents => 'sin eventos';

  @override
  String calendarDayEventCount(int count) {
    String _temp0 = intl.Intl.pluralLogic(
      count,
      locale: localeName,
      other: '$count eventos',
      one: '1 evento',
    );
    return '$_temp0';
  }

  @override
  String calendarDaySemantics(String date, String eventSummary) {
    return '$date, $eventSummary';
  }

  @override
  String calendarDayTodaySemantics(String date, String eventSummary) {
    return '$date, Hoy, $eventSummary';
  }

  @override
  String get apiServerOpenTooltip => 'Configuración del servidor API';

  @override
  String apiServerActiveChip(String url) {
    return 'Servidor: $url';
  }

  @override
  String apiServerActiveSemantics(String url) {
    return 'Servidor API personalizado activo: $url. Toca dos veces para cambiar.';
  }

  @override
  String get apiServerDialogTitle => 'Servidor API';

  @override
  String get apiServerDialogDescription =>
      'Elige el servidor API al que se conecta esta aplicación. Tu configuración se guardará hasta que la cambies o restablezcas.';

  @override
  String get apiServerCurrentDefault =>
      'Usando actualmente: Servidor predeterminado';

  @override
  String apiServerCurrentCustom(String url) {
    return 'Usando actualmente: $url';
  }

  @override
  String get apiServerUrlLabel => 'URL del servidor API';

  @override
  String get apiServerUrlPlaceholder => 'https://api.example.com';

  @override
  String get apiServerUrlHelper =>
      'Usa HTTPS para servidores remotos. HTTP solo se permite para direcciones locales (localhost, 127.0.0.1, 10.0.2.2).';

  @override
  String get apiServerClearUrlTooltip => 'Borrar URL';

  @override
  String get apiServerTestConnection => 'Probar conexión';

  @override
  String get apiServerTestingConnection => 'Probando…';

  @override
  String get apiServerResetToDefault => 'Restablecer valor predeterminado';

  @override
  String get apiServerCancel => 'Cancelar';

  @override
  String get apiServerSave => 'Guardar';

  @override
  String get apiServerErrorEmpty =>
      'Ingresa la URL del servidor API o selecciona Restablecer valor predeterminado.';

  @override
  String get apiServerErrorTooLong =>
      'La URL del servidor API debe tener 512 caracteres o menos.';

  @override
  String get apiServerErrorInvalidUrl =>
      'Ingresa una URL válida (por ejemplo, https://api.example.com).';

  @override
  String get apiServerErrorInvalidProtocol =>
      'Solo se admiten URLs con https:// o http:// local.';

  @override
  String get apiServerErrorInsecureHttp =>
      'Los servidores API remotos deben usar HTTPS. HTTP solo se permite para direcciones locales (localhost, 127.0.0.1, 10.0.2.2).';

  @override
  String get apiServerErrorCredentialsNotAllowed =>
      'No incluyas usuario ni contraseña en la URL del servidor.';

  @override
  String get apiServerErrorQueryOrFragmentNotAllowed =>
      'Elimina los parámetros de consulta y fragmentos de la URL del servidor.';

  @override
  String get apiServerErrorPathNotAllowed =>
      'Ingresa solo el origen del servidor (por ejemplo, https://api.example.com), sin rutas de endpoints.';

  @override
  String apiServerConnectionSuccess(String url) {
    return 'Conectado a $url.';
  }

  @override
  String get apiServerConnectionUnreachable =>
      'No se pudo conectar con este servidor. Revisa la URL y tu conexión de red.';

  @override
  String get apiServerConnectionTimeout =>
      'Se agotó el tiempo de conexión. Verifica que el servidor esté activo y accesible.';

  @override
  String get apiServerConnectionInvalidResponse =>
      'El servidor respondió, pero no parece ser una API válida de Job App Tracker.';

  @override
  String get settingsApiServerUrl => 'URL del servidor API';

  @override
  String get settingsCurrency => 'Moneda';

  @override
  String get settingsSelectCurrency => 'Seleccionar moneda';

  @override
  String get settingsCurrencyUpdated => 'Moneda actualizada.';

  @override
  String get settingsCurrencyUpdateFailed => 'No se pudo actualizar la moneda.';

  @override
  String get settingsCurrencyLoadFailed =>
      'No se pudo cargar la moneda. Toca para reintentar.';

  @override
  String get settingsPickerSearchPlaceholder => 'Buscar…';

  @override
  String get settingsPickerSearchAriaLabel => 'Buscar opciones';

  @override
  String get settingsPickerNoResults => 'Sin resultados';

  @override
  String get settingsPickerCancel => 'Cancelar';

  @override
  String get settingsDangerZoneHeading => 'Zona de peligro';

  @override
  String get settingsDangerZoneDeleteAllData => 'Eliminar todos los datos';

  @override
  String get settingsDangerZoneDeleteAllDataDescription =>
      'Elimina permanentemente tu cuenta, solicitudes y todos los datos asociados.';

  @override
  String get settingsDangerZoneDeleteConfirmTitle =>
      '¿Eliminar todos los datos?';

  @override
  String get settingsDangerZoneDeleteConfirmBody =>
      'Enviaremos un enlace de confirmación a tu correo electrónico. Al hacer clic en ese enlace se eliminará permanentemente tu cuenta y todos los datos asociados, incluidas solicitudes, entrevistas y ajustes.';

  @override
  String get settingsDangerZoneDeleteConfirmWarning =>
      'Esta acción no se puede deshacer.';

  @override
  String get settingsDangerZoneTooManyAttempts =>
      'Demasiados intentos. Espera antes de intentarlo de nuevo.';

  @override
  String get settingsDangerZoneCancel => 'Cancelar';

  @override
  String get settingsDangerZoneSendingConfirmation => 'Enviando…';

  @override
  String get settingsDangerZoneSendConfirmationEmail =>
      'Enviar correo de confirmación';

  @override
  String get settingsDangerZoneVerificationEmailSent =>
      'Revisa tu correo electrónico para confirmar la eliminación de tu cuenta.';

  @override
  String get settingsDangerZoneDeleteFailed =>
      'No se pudo enviar el correo de confirmación de eliminación.';

  @override
  String get settingsDangerZoneReauthRequired =>
      'Por tu seguridad, confirma que eres tú iniciando sesión con Google de nuevo. Volverás aquí para completar la solicitud.';

  @override
  String get settingsDangerZoneReauthenticate => 'Verificar con Google';

  @override
  String get settingsDangerZoneReauthFailed =>
      'No se pudo iniciar la verificación con Google. Inténtalo de nuevo.';

  @override
  String get salaryPeriodHourly => 'Por hora';

  @override
  String get salaryPeriodDaily => 'Diario';

  @override
  String get salaryPeriodMonthly => 'Mensual';

  @override
  String get salaryPeriodAnnual => 'Anual';

  @override
  String get salaryPeriodShortHourly => '/ h';

  @override
  String get salaryPeriodShortDaily => '/ día';

  @override
  String get salaryPeriodShortMonthly => '/ mes';

  @override
  String get salaryPeriodShortAnnual => '/ año';

  @override
  String get applicationFormSalaryPeriod => 'Período salarial';

  @override
  String get applicationFormErrorSalaryDecimals => 'Usa hasta 2 decimales.';

  @override
  String applicationDetailSalaryNormalized(String range) {
    return '≈ $range';
  }

  @override
  String get settingsSalaryPeriod => 'Período salarial predeterminado';

  @override
  String get settingsSelectSalaryPeriod =>
      'Seleccionar período salarial predeterminado';

  @override
  String get settingsSalaryPeriodUpdated =>
      'Período salarial predeterminado actualizado.';

  @override
  String get settingsSalaryPeriodUpdateFailed =>
      'No se pudo actualizar el período salarial predeterminado.';

  @override
  String get settingsSalaryPeriodLoadFailed =>
      'No se pudo cargar el período salarial. Toca para reintentar.';
}
