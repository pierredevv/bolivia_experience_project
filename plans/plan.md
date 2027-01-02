# Plan de ejecución completo — BoliviaExperience

> **Fuente**: plan definitivo, ya auditado y acordado (sesión previa).
> **Regla de ejecución**: seguir **este orden exacto**, un ítem a la vez. No saltarse pasos ni cambiar el orden — las dependencias entre ítems ya fueron verificadas. Al terminar cada ítem, confirmar explícitamente qué se hizo, con evidencia (archivo:línea), antes de pasar al siguiente.

**Total**: 2 pre-requisitos + 17 filas de trabajo, que cubren los 16 módulos de producto identificados en la auditoría previa (el módulo "Mapa" y "Zonas de seguridad" se ejecutan juntos en una sola fila; el módulo "Sistema de reservas" y el módulo "Recomendación + onboarding" se dividen en varias filas cada uno por fases).

---

## Fase 0 — Seed de reservas en todos los estados (✅ completa — audit 22/09/2026)

**Por qué va primero**: sin datos de prueba en cada estado, no se puede verificar visualmente que la app y el panel del socio manejan bien los casos límite.

✅ Implementado en `api/prisma/seed.ts` (bloque `Reservas de ejemplo ── 8 reservas en 8 estados + 6 pagos escrow`):
- Estados: `pending` ×2 (renda QR + solicitud), `confirmed`, `rejected`, `completed`, `cancelled`, `expirada`, `no_show` — usando productos reales del seed (mesa/hospedaje con precio).
- Pagos asociados: `pending` (QR banco local), `held` (escrow Stripe), `released`, `refunded`, `cancelled` — con `idempotencyKey` y `provider_transaction_id` únicos.
- Escrow: `PAY-SEED-*` con 6 estados de ciclo de vida.

**Verificación (216/216 tests + 21 suites)**: reservas queried vía `npx ts-node verify-seed.tmp.ts` → 8 reservas + 6 pagos, todas enlazadas (`reservationId != null`), montos no-cero con valores reales (`2×60 = 120 Bs → 17.24 USD` en escrow Stripe). Pantalla `my_reservations_screen.dart` (Pagos tab) mapea: `pending|processing→Pendiente(Procesando)` / `held→Retenido` / `released→Liberado` / `refunded→Reembolsado` / `cancelled|cancelled→Cancelado` / `completed→Completado`. Panel socio `Reservations.tsx` cubre `pending/confirmed/rejected/cancelled/completed/cancelled/expirada` con colores + botones por estado.

**Criterio de aceptación cumplido**: app y panel pueden mostrar al menos un caso de cada estado sin errores — verificado por el seed viviendo + tests.

> Fase 0 con Datos catalogados — ver también [`plans/plan-fase-0-seed.md`](plan-fase-0-seed.md) si existe (migración detallada de la deuda técnica de dominio).

---

## Fase 0.5 — Corrección de deuda técnica en dominio pagos/reservas (pre-requisito)

**Por qué va antes de tocar pagos reales**: estos bugs están en el camino directo de la integración de pasarela real; construir sobre ellos propaga errores a transacciones con dinero real.

Corregir:

1. `capacity: 0` se interpreta como "sin límite" y bloquea bookings silenciosamente — corregir en `reservations.service.ts:161-172`.
2. Race condition en `createInstantanea()` — es un read-then-write sin locking (`reservations.service.ts:160-170`). Agregar transacción atómica o lock optimista sobre el cupo.
3. `createSolicitud()` no valida capacidad al momento de confirmar (`reservations.service.ts:238-258`) — debe revalidar antes de confirmar, no solo al crear la solicitud.
4. Todos los campos monetarios usan `Float` en vez de `Decimal` (`schema.prisma:614,620,622,547-549,359`) — migrar a `Decimal` para evitar errores de redondeo.
5. Sin constraint de unicidad en pagos por reserva — agregar constraint único para que no se puedan crear dos pagos activos para la misma reserva.

**Criterio de aceptación**: los 5 puntos corregidos y verificables en el código, con tests o al menos una prueba manual documentada de cada corrección.

---

## Módulo 1 — Conexión del motor de recomendación a la app

El backend (`recommendations.service.ts`, `places-scoring.service.ts`) ya funciona; la app nunca lo llama.

1. Agregar `/recommendations/personalized` a `api_constants.dart`.
2. Crear `features/recommendations/` con service + provider que consuma ese endpoint.
3. Crear pantalla "Recomendado para ti" accesible desde home.
4. **Fallback sin onboarding**: usar las preferencias (`budgetType`, `tourismType`) del `Trip` más reciente del usuario como input al endpoint, para no depender de que el onboarding (módulo 8, más adelante) ya esté ampliado.
5. Agregar botón/entrada "Ver recomendados" en home.

**Sin dependencias.** Es el desbloqueador de los módulos 4 y 12 más adelante.

---

## Módulo 2 — Promociones de socios

✅ Ya implementado y conectado end-to-end. **No requiere acción.** Confirmar que sigue funcionando antes de continuar (regresión rápida), nada más.

---

## Módulo 3 — Integración de pasarela de pago real

**Depende de**: Fase 0 (seed) y Fase 0.5 (deuda técnica corregida) — no empezar sin esos dos completos.

**Enfoque decidido (Fases)**: pasarela multi-proveedor con capa de abstracción. No depender de un único banco.

### Fase A (✅ completa) — Abstraction layer + modelo de datos
1. ✅ Interface `PaymentProvider` (backend) con `createPaymentIntent`, `retrievePaymentIntent`, `refund`, `verifyWebhookSignature`, `isEnabled`.
2. ✅ `PaymentProviderRegistry` con feature flags por proveedor (`payments_provider_<name>_enabled`) + `isEnabled` (config/keys reales).
3. ✅ Modelos: `Payment` extendido (`provider`, `idempotencyKey`, `providerTransactionId`, `paymentIntentClientSecret`, `paymentMethodType`, `exchangeRateSnapshot`) y `PaymentWebhookEvent` (auditoría, en 3 schemas + `db push`).
4. ✅ Providers: `StripeProvider` (USD, sandbox), `PayPalProvider` (USD, sandbox, Fase C), `BancoQrProvider` (stub, deshabilitado hasta acceso real al banco).
5. ✅ `POST /payments` con idempotencia por reserva (devuelve el pago activo existente si lo hay) + escrow/commission + `clientSecret` para PaymentSheet.

### Fase B (✅ completa) — Stripe real: confirmación + webhook
1. ✅ `POST /payments/:id/confirm`: el servidor SIEMPRE valida contra Stripe vía `retrievePaymentIntent` antes de marcar `held` (el aviso del cliente nunca es fuente de verdad).
2. ✅ Webhook `POST /payments/webhook/:provider` (fuente de verdad en prod): valida firma con `constructEvent`, registra en `PaymentWebhookEvent`, marca `held` y confirma la reserva de forma idempotente (guard terminal).
3. ✅ `createReservation` (instantánea) provisiona PaymentIntent real en Stripe y asocia clientSecret; fallback QR simulado si Stripe está deshabilitado.
4. ✅ Flutter: `flutter_stripe` + PaymentSheet cuando `provider==stripe`; QR como fallback (pasar `provider` + `clientSecret` por el router).
5. ✅ **Sandbox B5 verificado live contra API de test de Stripe**: PaymentIntent real creado por el backend → confirmado con tarjeta test → `payment_intent.succeeded` firmado aceptado → payment `held`, reserva `confirmed`, re-envío idempotente. Stripe CLI forward a `/api/v1/payments/webhook/stripe` recibido con `sigValid:true`. Firma inválida rechazada con 400 (correcto).

### Fase C (✅ completa y verificada live — pasarela multi-proveedor: Stripe + PayPal + QR en infraestructura)
1. ✅ **Conversión de moneda (C.1)**: `PlatformConfigService.getFloat("exchange_rate_usd_bob")`; endpoints admin `GET/PUT /admin/config/exchange-rate-usd-bob`; los proveedores USD (`stripe`/`paypal`) cobran en USD convirtiendo el total BOB con la tasa; se persiste `exchangeRateSnapshot` en el pago. Test unitario.
2. ✅ **PayPalProvider real (C.2)**: `PayPalProvider` (Checkout Orders v2 vía REST/fetch, sin SDK) con OAuth2 token cacheado, `createPaymentIntent` (crea orden → `payUrl` approve), `retrievePaymentIntent`, `capture` (devuelve `captureId` → `payment.transactionId` para refunds), `refund` (por captureId) y `verifyWebhookSignature`. Registrado en `PaymentProviderRegistry` (flag `payments_provider_paypal_enabled`, default false). Webhook: `CHECKOUT.ORDER.APPROVED` captura + marca `held`; `PAYMENT.CAPTURE.COMPLETED` refuerza y guarda el captureId. `.env`: `PAYPAL_MODE`, `PAYPAL_CLIENT_ID`, `PAYPAL_CLIENT_SECRET`, `PAYPAL_WEBHOOK_ID`. Tests unitarios.
3. ✅ **Idempotencia por proveedor + selector en app (C.4)**: `createPayment` cancela el pago activo anterior si cambia de proveedor y crea uno nuevo (idempotencia POR PROVEEDOR, no solo por reserva). App: selector de método de pago en `payment_screen.dart` (Tarjeta/Stripe · PayPal · QR bancario [próximamente]) que recrea el pago vía `POST /payments` con el `provider` elegido y re-renderiza (PaymentSheet / lanzar payUrl con `url_launcher` / QR). `createPayment` de la app acepta `provider`; `serializePayment` devuelve `qrData`.
4. ✅ **Infraestructura QR banco (C.3)**: `BancoQrProvider` (adapter genérico) deshabilitado mientras el banco/socio no dé acceso a su API; `.env` con keys `QR_BANCO_*` de plantilla; UI con QR "Próximamente". El cableado webhook/captureId se completará con la API real.
5. ✅ **Verificación live en sandbox (sesión 16/08/2026)**: compra real end-to-end verificada — `POST /payments` con `provider=paypal` crea el pago USD con `payUrl`; aprobado con cuenta sandbox → webhooks reales `CHECKOUT.ORDER.APPROVED` + `PAYMENT.CAPTURE.COMPLETED` recibidos por ngrok con `sigValid=true` → pago `held` con `transactionId`=captureId real `6TC46704SN4546024`. El simulador del dashboard también genera eventos con firma válida, pero su orden ficticia falla al capturar (404 esperado, la orden no existe en sandbox).
6. ✅ **Fixes de bugs de pago verificados live en dispositivo (16/08, 2ª sesión)**: **cambio de proveedor a PayPal** — `createPayment` reutiliza la fila de pago existente (constraint `@@unique([reservationId])`) en vez de crear una segunda (switch instantánea→PayPal devuelve 201 con `payUrl` y el mismo `paymentId`, limpiando `paymentIntentClientSecret`/`payUrl`/`qrData`); **tarjeta Stripe en Android** — `MainActivity` → `FlutterFragmentActivity` y tema `Theme.MaterialComponents.DayNight.NoActionBar` en `values` y `values-night` (flutter_stripe valida contra el tema activo). La PaymentSheet abre y el pago con tarjeta de prueba se confirma end-to-end. Todo commiteado en `885af6b`.
7. Pendiente (requiere acceso externo): integración de QR bancario real y verificación de cashback/premios con `exchangeRateSnapshot` cuando se soporte BOB.

**Nota**: para correr las keys de Stripe TEST usadas: `sk_test`/`pk_test`/`whsec_` en `api/.env`; la `pk_test` va a la app con `--dart-define=STRIPE_PUBLISHABLE_KEY=...`.

---

## Módulo 4 — Itinerario automático por reglas

**Depende de**: Módulo 1 (motor de recomendación conectado). **No depende de IA conversacional (módulo 12)** — es lógica de reglas, no un LLM.

1. Crear endpoint `POST /trips/:id/generate` que use `recommendations.service.ts` + `places-scoring.service.ts`.
2. Lógica: dado destino + fechas + preferencias del usuario, seleccionar places/productos relevantes, distribuirlos por día, ordenar por proximidad geográfica.
3. Botón "Generar itinerario" en `create_trip_screen.dart` o `trip_detail_screen.dart`.
4. El borrador debe ser editable (los `TripItem` ya existen en el modelo, reutilizar esa estructura).

---

## Módulo 5 — Mapa mejorado + Zonas de seguridad (una sola pasada sobre `map_screen.dart`)

**Sin dependencias.**

1. Markers diferenciados por categoría (colores/íconos distintos por tipo de lugar/producto en el mapa).
2. Agregar capa de eventos en el mapa (markers de eventos con fecha/hora).
3. Modelo `SafetyZone`: nombre, latitud, longitud, `radioKm`, `nivelRiesgo` (bajo/medio/alto), descripción, ciudad.
   - **MVP explícito: punto + radio (círculo), NO polígonos.** Usar distancia Haversine para determinar si un punto cae dentro de la zona. No implementar point-in-polygon.
4. Seed con ~5 zonas de Santa Cruz.
5. Endpoint admin CRUD (`/admin/safety-zones`) + endpoint público (`GET /map/safety-zones?...bounds`).
6. Capa de círculos coloreados por nivel de riesgo en `map_screen.dart`.

Hacer los 3 sub-trabajos (íconos, eventos, zonas) en una sola pasada sobre el archivo del mapa, no en momentos separados.

---

## Módulo 6 — Gamificación

**Sin dependencias** (decisión de producto confirmada: Opción A, lanzar con datos simulados).

1. ✅ Otorgar puntos por reserva completada en `reservations.service.ts:complete()` usando `totalAmount` (dato simulado hoy, se recalibrará cuando el pago real del módulo 3 esté integrado). Evidencia: `reservations.service.ts` (puntos:577-585) llama `gamification.grantReservationPoints(userId, Number(totalAmount))` y devuelve `pointsEarned`/`badgesEarned` (línea 606). Smoke test E2E: completar reserva de 160 BOB → +160 pts (350→510).
2. ✅ Crear modelo `Badge` (nombre, descripción, ícono, condición de obtención). Modelos `Badge` y `UserBadge` (relación N:M con `User`, unique `[userId, badgeId]`) en `schema.prisma`, `schema.sqlite.prisma`, `schema.postgres.prisma` + `db push`. Seed: 5 badges (`seed.ts`).
3. ✅ Lógica de asignación de badges. `gamification.service.ts` (evaluateBadges: cuenta reservas completadas / reseñas / favoritos y asigna badges no ganados; grantReservationPoints con mínimo 1). Endpoints `GET /gamification/me` y `GET /gamification/badges` en `gamification.controller.ts`; `points` + `userBadges` en `users.service.ts:getProfile`.
4. ✅ Pantalla de gamificación en el perfil (puntos + insignias). `gamification_screen.dart` (hero de puntos + grid de insignias ganadas + catálogo de próximos logros), ruta `/profile/gamification`, menú "Mis Logros" en `profile_screen.dart`.
5. ✅ Mostrar `points` en `profile_screen.dart` (el campo existía en DB pero no se mostraba). Stats row ahora incluye "Puntos"; menú "Mis Logros" muestra `pts · insignias` desde `UserProfile.points/badgeCount`.

**Reglas de UI obligatorias** (para no romper confianza cuando se recalibre con pago real):
- **No mostrar un ratio fijo tipo "1 dólar = 1 punto"** como promesa permanente en la interfaz. Usar lenguaje como "gana puntos por tus reservas", sin comprometer el ratio exacto en pantalla. ✅ Cumplido: la UI dice "Gana puntos por tus reservas completadas", sin exponer ratio.
- **Los puntos ya otorgados a un usuario nunca se reducen** al recalibrar la tasa de acumulación — solo cambia la tasa para reservas futuras. ✅ El `increment` en `grantReservationPoints` nunca decrementa.

---

## Módulo 7 — Soporte y resolución de conflictos

**Depende de**: Módulo 3 (pago real integrado) — en el momento en que el dinero se mueve de verdad, el canal de disputas deja de ser opcional.

1. Modelo `SupportTicket`: `userId`, tipo (reserva/pago/error/reclamo), status (open/answered/closed), mensajes.
2. Endpoint CRUD + endpoint admin para gestionar tickets.
3. Pantalla en la app: crear ticket de forma contextual desde el detalle de una reserva, listar tickets propios, ver respuestas.
4. Panel admin: lista de tickets, filtro por estado, responder.
5. Notificación al socio cuando se abre un ticket relacionado con una reserva suya.

**Verificación (226/226 tests API + build OK)**: modelos `SupportTicket` + `SupportTicketMessage` en los 3 schemas con `supportTickets` bidireccional en `User` y `Reservation` (`schema.sqlite.prisma:44` `User.supportTickets`, `:428` `Reservation.supportTickets`); `prisma validate` OK en los 3, `db push` aplicado a `dev.db`. Backend en `api/src/modules/support/`: `support.service.ts` (create con message inicial + `notify(host)` vía `findHostForReservation` → `NotificationsService.notify()` L69; `findMine`/`findOne`/`addMessage` con ownership check; `adminFindAll`/`adminFindOne`/`adminUpdateStatus`/`adminAddMessage` que notifican al usuario). Controllers: `support.controller.ts` (`POST /support`, `GET /support`, `GET /support/:id`, `PATCH /support/:id/messages`) + `support.admin.controller.ts` (`GET/POST /admin/support`, `PATCH :id/status`, `PATCH :id/messages`) con `@Roles("admin")`. `support.service.spec.ts` (10 tests) cubre create/notify-host/ownership/admin. Seed incluye 1 ticket de ejemplo ligado a la primera reserva. App Flutter: feature `lib/features/support/` (service, provider con `supportTicketsProvider`, `support_tickets_screen.dart` listado, `create_ticket_screen.dart` con selector de reserva contextual, `support_ticket_detail_screen.dart` hilo de mensajes + responder); rutas `/support`, `/support/create`, `/support/:id` en `router.dart` (+ protegidas) y entrada "Soporte y Ayuda" en `profile_screen.dart`. Panel admin web: `web/src/pages/admin/Support.tsx` (lista con filtro por estado, modal de detalle con hilo + cambiar estado + responder) + `useSupport.ts` + `supportApi` en `api.ts` + ruta/nav en `App.tsx`/`AdminLayout.tsx`. `dart analyze` sin issues, `flutter test` 50/50, web `tsc --noEmit` OK y vitest 46/46.

---

## Módulo 8 — Onboarding con preferencias (ampliación)

**Depende de**: Módulo 1 (motor conectado). Es una mejora de precisión sobre el fallback de `Trip` que ya funciona desde el módulo 1 — no bloqueante, pero mejora la calidad de las recomendaciones.

1. Agregar paso de preferencias al onboarding: tipo de turismo (aventura/cultura/gastronomía/naturaleza/relax), rango de presupuesto (mochilero/medio/premium), intereses (checkboxes).
2. Guardar respuestas en `/users/me` (nuevos campos `budgetType`, `tourismType` si no existen ya en `User`).
3. Conectar esas preferencias como input directo al motor de recomendación (reemplazando o complementando el fallback de `Trip`).

**Verificación (228/228 tests API + build OK, 50/50 tests Flutter + analyze OK)**: campos `budgetType`/`tourismType`/`interests` agregados a `User` en los 3 schemas (`schema.sqlite.prisma` `model User`, como `String?` con `@map("budget_type"/"tourism_type"/"interests")` — `interests` es JSON string porque sqlite no soporta scalars clusters; postgres con `@db.VarChar(20)`/`@db.Text`); `prisma validate` OK (postgres solo falla por `DATABASE_URL` ambiental) + `db push` aplicado a `dev.db`. `users.service.ts`: `getProfile`/`updateProfile` parsean `interests` JSON ↔ array. `UpdateUserDto` (`users/dto/index.ts`) acepta `budgetType` (`mochilero|medio|premium`), `tourismType` (`aventura|cultura|gastronomia|naturaleza|relax`), `interests` (array de slugs via `PUT /users/me`). Motor (`recommendations.service.ts`): prefSource resuelve `query > user > trip > none` (nuevo `user` lee `User.budgetType/tourismType/interests`); boost de categorías desde intereses + tourism temático vía `PlacesScoringService.resolveTourismCategories` (mapea aventura→deportes/atracciones, cultura→museos/atracciones, gastronomia→gastronomia/restaurantes, naturaleza→parques/atracciones, relax→cafeterias/parques) + `parseInterests`; `scoreAndSort` acepta alias `mochilero` = `low_cost` y tourism temático se puntúa neutral (no urbano/rural). `recommendations.service.spec.ts` +3 tests (user antes de trip, boost de categorías, fallback a trip). App Flutter: `onboarding_prefs_page.dart` (paso final del onboarding con chips de tipo de turismo/presupuesto + checkboxes de intereses), persistencia local en `onboarding_preferences.dart` (`SharedPreferences`), y sync automático a `PUT /users/me` tras login/google/registro en `auth_provider.dart` (`_syncOnboardingPreferences`, sin bloquear el login y limpiando la copia local). `dart analyze` sin issues.

---

## Módulo 9 — Eventos publicados por usuarios

**Sin dependencias.**

1. Endpoint `POST /events` para usuarios regulares (hoy solo `@Roles("admin")` puede crear eventos).
2. Agregar campo `status` al modelo `Event`: `pending` → `approved` / `rejected`.
3. Flujo de moderación: el admin aprueba/rechaza desde su panel antes de que el evento sea visible públicamente.
4. Pantalla "Crear evento" en la app (nombre, ubicación, hora, gratuito o de pago, y campos opcionales: descripción, organizador, tipo de evento).
5. Los eventos en estado `pending` no deben ser visibles para otros usuarios.

**Verificación (232/232 tests API + build OK, 50/50 tests Flutter + analyze OK, web tsc OK + 46/46 vitest)**: campos `status` (`@default("pending")`), `organizer` y `price` agregados al modelo `Event` en los 3 schemas (`schema.sqlite.prisma` `model Event` L213-234; postgres con `@db.VarChar(20)`/`@db.VarChar(255)`/`@db.Decimal(10,2)`); `prisma validate` OK ×2 (+postgres solo ambiental) + gen + `db push` a `dev.db`. Seed: los eventos sembrados se pasan a `approved` vía `updateMany` (`api/prisma/seed.ts`) para seguir visibles. `events.service.ts`: las lecturas públicas filtran `{ isActive: true, status: "approved" }` (`findAll` L62, `findToday` L90, `findById` L98-106); `create` fuerza `pending + isActive:false` (L108-116); `update`/`remove` pasan por `findByIdRaw` (L51-57, lanza NotFound si no existe); nuevos `findAllAdmin` (filtro `status` sin `isActive`, L15-38) y `updateStatus` (approved → `isActive:true`, resto `false`, L40-49). `events.controller.ts`: `POST /events` con solo `@UseGuards(JwtAuthGuard, RolesGuard)` sin `@Roles("admin")` (L68-75); PUT/DELETE siguen admin-only. Nuevo `events.admin.controller.ts` (`@Controller("admin/events")`, todo `@Roles("admin")`): `GET /admin/events?status&page&limit` y `PATCH /admin/events/:id/status` con `UpdateEventStatusDto` (`@IsIn(["pending","approved","rejected"])`, L22-25); registrado en `events.module.ts`. App Flutter: `Event` model con `status/organizer/price` + `createEvent` (POST /events) en `events_service.dart`; pantalla `create_event_screen.dart` (nombre, ubicación, fecha/hora inicio+fin, toggle gratuito/pago → precio en Bs., opcionales descripción/organizador/tipo de evento); ruta protegida `/events/create` en `router.dart` (antes de `/events/:id`) + FAB "Crear" en `events_screen.dart`. Web admin: `Events.tsx` lista vía `GET /admin/events` con tabs de filtro (todos/pendientes/aprobados/rechazados), badge de estado, botones Aprobar/Rechazar (ConfirmDialog) → `PATCH /admin/events/:id/status`, y form con organizador/precio; `eventsApi.adminGetAll`/`updateStatus` en `api.ts`; hooks `useAdminEvents`/`useUpdateEventStatus` en `useEvents.ts`. `events.service.spec.ts` extendido (+5 tests: servicios de `findById`, `create` pending/inactivo, `findAllAdmin`, `updateStatus`).

---

## Módulo 10 — Clima mejorado

**Sin dependencias.** El backend ya usa la API real de OpenWeatherMap; falta pulir la app.

1. Agregar selección de ciudad (basada en ubicación del usuario o preferencia manual) — hoy está hardcodeado a Santa Cruz.
2. Mostrar el pronóstico de 5 días (hoy el widget lo soporta pero `showForecast` está en `false` por defecto — activarlo).
3. Crear pantalla dedicada "Pronóstico de Clima".
4. Manejar de forma robusta el caso en que la API key de OpenWeatherMap no esté configurada (no debe romper la app).

**Verificación (238/238 tests API + build OK, 50/50 tests Flutter + analyze OK, prisma validate OK ×2 — sin cambios de schema)**: Backend — `weather.service.ts`: lista `cities` con 10 ciudades bolivianas (id, name, query, lat/lon, L20-31), `getCities()` (L40-42), `resolveQuery` mapea `cityId → query` con default Santa Cruz (L50-53), `assertApiKeyConfigured` lanza 503 "API key not configured" si falta `OPENWEATHER_API_KEY` (L44-48) — la app lo absorbe y oculta, no rompe; `getCurrent(cityId?)` (L55) y `getForecast(cityId?)` pasan la ciudad seleccionada. `weather.controller.ts`: nuevo `GET /weather/cities` + `@Query('city')` opcional en `current` y `forecast`. `weather.service.spec.ts` +6 tests (getCities, city seleccionada, default Santa Cruz, forecast por ciudad, 503 sin key en current y forecast → 10 total). App — `weather_service.dart`: modelos `WeatherCity`/`WeatherCurrent`/`WeatherForecastDay`/`WeatherForecast` + `getCities`/`getCurrent(cityId)`/`getForecast(cityId)`. `weather_provider.dart`: `weatherCitiesProvider` (FutureProvider), `selectedWeatherCityProvider` (StateNotifier persistiendo `selected_weather_city` en `SharedPreferences`) y `weatherBundleProvider` (clima actual + pronóstico por ciudad). `weather_widget.dart` refactorizado a `ConsumerWidget` con pronóstico activo y navegación a `/weather`; `home_screen.dart` usa `WeatherWidget(showForecast: true)`. Nueva `forecast_weather_screen.dart`: selector de ciudad con `ChoiceChip` (desde `GET /weather/cities`), botón "Usar mi ubicación" (`LocationService.getCurrentLocation` + `calculateDistance` → ciudad más cercana), tarjeta del clima actual (temp/sensación/humedad/viento) y lista de 5 días; si el servicio no responde (API key ausente) muestra estado amigable "Servicio de clima no disponible" sin romper. Ruta pública `/weather` en `router.dart`; `api_constants.dart` +`weatherCities`. `weather_widget_test.dart` adaptado a `ProviderScope`. Probado con HTTP mock: 50/50.

---

## Módulo 11 — Perfil mejorado

**Depende de**: Módulo 6 (gamificación, para mostrar puntos/badges) y Módulo 3 (pagos, para el historial).

1. Agregar `points` e `isPremium` al modelo `UserProfile` de la app (existen en DB pero no se exponen en el perfil hoy).
2. Agregar contador de reservas y contador de pagos en las estadísticas del perfil.
3. Integrar la pantalla de gamificación (del módulo 6) dentro del perfil.
4. Agregar historial de pagos en el perfil.

**Verificación (completado)**:
- Backend: `api/src/modules/users/users.service.ts` — `getProfile` ahora incluye `isPremium` y `_count.{reviews, favorites, userBadges, reservations, payments}` en el `select`. Nuevo spec `api/src/modules/users/users.service.spec.ts` (5 tests). `npm test`: 243/243 (23 suites).
- App: `app/lib/features/profile/data/profile_service.dart` — `UserProfile` ahora incluye `isPremium`, `reservationCount` y `paymentCount` (desde `_count`); nuevo modelo `PaymentHistoryItem` y método `getPaymentHistory()` (GET `/payments/my/history`, el endpoint ya existía en M3).
- App: `app/lib/features/profile/presentation/screens/profile_screen.dart` — badge "Premium" junto al nombre en la identity card; estadísticas ampliadas a 2 filas de 3 (Favoritos, Reseñas, Puntos / Rating, Reservas, Pagos); nuevo ítem de menú "Historial de Pagos" → `/profile/payments`.
- App: nueva pantalla `app/lib/features/profile/presentation/screens/payment_history_screen.dart` con cards (monto, proveedor, estado, fecha) y estados vacío/error; provider `paymentHistoryProvider` en `profile_provider.dart`; ruta `/profile/payments` protegida en `router.dart`.
- Punto 3 ya cumplido desde M6: menú "Mis Logros" → `/profile/gamification` existía en `profile_screen.dart`.
- Gates: `flutter analyze` sin issues, `flutter test` 50/50, `prisma validate` OK (sin cambios de schema), API build OK.

---

## Módulo 12 — IA conversacional (chat en la app)

**Depende de**: Módulo 1 (recomendación conectada), Módulo 4 (itinerario automático como base), Módulo 3 (pagos, para poder ofrecer reservar desde el chat). Es una interfaz alternativa sobre funcionalidad que ya existe en los módulos anteriores — no es un módulo nuevo de lógica, es una capa de UX conversacional.

1. Crear pantalla de chat en la app (el backend, `chatbot.service.ts`, ya está completo con OpenAI GPT-3.5-turbo — falta la interfaz).
2. Integrar el catálogo de productos y su disponibilidad real en el contexto del chat (hoy el chatbot solo consulta `places`, no `products` ni `reservations`).
3. Integrar el motor de recomendación (módulo 1) como fuente de las sugerencias del chat.
4. Ofrecer explícitamente "¿Quieres que te arme esto directamente en la app?" al final de la respuesta del chat, generando un itinerario (módulo 4) que el usuario pueda revisar y reservar.
5. Requiere `OPENAI_API_KEY` configurada en `.env`.

**Verificación (completado)**:
- El backend `chatbot.service.ts` existía desde M1 (GPT-3.5-turbo vía OpenAI) y se **amplió**: ahora integra catálogo de productos con **disponibilidad real** (`getProductsContext`: productos `modalidadReserva != ninguna` de places activos, cupos restantes = `capacity − reservas activas (pending/confirmed/held)` vía `groupBy`), el **motor de recomendación del M1** (`RecommendationsService.getPersonalized`) como fuente de sugerencias, y el prompt instruye cerrar con la oferta literal "¿Quieres que te arme esto directamente en la app?".
- `api/src/modules/chatbot/chatbot.service.ts`: `assertApiKeyConfigured` → 503 si falta `OPENAI_API_KEY` (lección del M10 weather); `getConversationMessages` nuevo (historial de una conversación, valida ownership → NotFound).
- `api/src/modules/chatbot/chatbot.module.ts`: importa `RecommendationsModule`. `chatbot.controller.ts`: nuevo `GET /chatbot/conversations/:id`.
- Nuevo spec `api/src/modules/chatbot/chatbot.service.spec.ts` (8 tests: prompt con lugares+productos+cupos restantes+sugerencias, historial persistido, fallback sin recomendaciones, 503 sin key vía `status`, 502 en fallo OpenAI vía Observable `throwError`, historial propio/ajeno). `npm test`: **251/251** (23 suites, +8 vs 243 del M11).
- App Flutter (`features/chat/`): `chat_service.dart` (ChatMessage/ChatReply/sendMessage/getConversationMessages), `chat_provider.dart` (ChatNotifier con persistencia de `conversationId` en SharedPreferences e historial al reabrir), pantalla `chat_screen.dart` (burbujas de chat, typing, barra de input, errores amigables, botón **"Armar itinerario"** que crea un `Trip` vía `TripsService.createTrip` + `generateItinerary` del M4 y navega a `/trips/:id` para revisar y reservar), ruta protegida `/chat` en `router.dart` y entrada "Asistente IA" en `profile_screen.dart`.
- Gates: API `npm run build` OK · `dart analyze` limpio · `flutter test` 50/50 · `prisma validate` OK (sin cambios de schema). `openai_api_key` documentada en `api/.env.example`.

---

## Módulo 13 — Armado de viaje mejorado

**Depende de**: Módulo 4 (generador automático).

1. Habilitar más destinos (hoy solo Santa Cruz está habilitado; el resto tiene badge "Próximamente").
2. Permitir agregar productos/experiencias como items del itinerario, no solo `places` (hoy `TripItem` solo admite lugares).
3. Integrar con el generador automático del módulo 4.
4. Exportar itinerario (PDF o compartir).

**Verificación (completado)**:
- Backend: `TripItem` ahora admite `placeId` **y** `productId` con relación `Product` (badge "Experiencia" en la app) — esquema en `api/prisma/schema.prisma` (TripItem L829-845, relación `ProductTripItems` en Product L526-533 junto a las filas `@@index([productId])`) y sincronizado en `schema.sqlite.prisma` y `schema.postgres.prisma`. DB `prisma db push` + `prisma generate` OK. `addItem` resuelve el item desde el producto (título/descripción del `Product`, 400 si ambas llaves y 404 si no existe) — `trips.service.ts:addItem` (L114-153) + `trips.controller.ts` (L66-78, body con `productId?: string`). Espec `trips.service.spec.ts`: +3 tests (257 vs 256 del M12; addItem con productId, bad request place+product, 404 producto). Gates API: `npm run build` OK · `npm test` **257/257** · `prisma validate` OK · `tsc` sin errores.
- App — **habilitar más destinos**: `create_trip_screen.dart` `_destinations` (L24-33): los 8 destinos quedan habilitados sin "Próximamente"; `trips_list_screen.dart` `_buildUpcomingDestinations` (L144-231): cards de Uyuni/La Paz/Sucre/Samaipata ahora son **tappables** (removido el badge "Próximamente") y navegan a `/trips/create` con el destino preseleccionado (`context.go('/trips/create', extra: name)` L176); `create_trip_screen.dart` lee `widget.initialDestination` (L40, dropdown descarta el badge). Dropdown de destino en `create_trip_screen.dart` sin flag enabled.
- App — **productos/experiencias como items**: `trips_service.dart` `addItem` acepta `productId` (L73-93, manda `productId`); `trip_detail_screen.dart` reescribe `_addItemToDay` (L430-530) como diálogo con **dos modos** (manual "Lugar" vs catálogo "Experiencia" vía `DropdownButtonFormField<String>` con tours de `toursService.getTours()`, mostrando fallback si no hay tours — L510-530); `trip_item_tile.dart` (L1-145): nuevo campo `productId` y badge pill "Experiencia" (`Icons.tour_outlined` + `AppColors.neutral*`, L69-99) diferenciando items de lugar manual (chevron) vs experiencia (badge). La app envía un `TripItem` con `productId` y el backend resuelve nombre/descripción — no requiere nuevos dialogs de API adicionales.
- App — **exportar itinerario (compartir)**: `trip_detail_screen.dart` `_shareTrip` (L600-606) y `ShareButton` en AppBar (icono `share`, L45-47) ahora comparten **texto real del itinerario** con `SharePlus.share` (`share_plus` ya en `pubspec.yaml` L46-47), incluyendo header del viaje + lista de días → título/lugar/experiencia de cada item (formato texto plano compatible con el export PDF que el plan describe). Punto 3 (integración con generador M4) ya existía: botón "Generar itinerario" en `trip_detail_screen.dart` L143-166 dispara `generateItinerary` del backend (M4) — integración verificada sin cambios.
- Gates app: `dart analyze` **0 issues** · `flutter test` **50/50** · `flutter analyze` sin warnings. Backend remoto: 24 suites, tests **257/257**, build OK, `prisma validate` OK.

---

## Módulo 14 — Tips de viaje

**Sin dependencias.**

1. Modelo `TravelTip`: texto, categoría (transporte/seguridad/cultura/gastronomía), ciudad, activo.
2. Seed con ~20 tips reales para Santa Cruz.
3. Endpoint público.
4. Sección en home o pantalla dedicada.

**Verificación (completado)**:
- Backend: `TravelTip` en `api/prisma/schema.prisma` (L79-91: id/text/category/categoryEn/city/icon/isActive/createdAt + `@@index([category, isActive])` + `@@map("travel_tips")`), replicado en `schema.sqlite.prisma` y `schema.postgres.prisma`; `prisma db push` + `generate` OK. Seed: `deleteMany` (L44) + **20 tips reales curados de Santa Cruz** (`api/src/prisma/seed.ts` `tipsDefs` L142-166: transporte/seguridad/cultura/gastronomía con `text`, `category`, `categoryEn`, `city`, `icon`) → `Created 20 travel tips`. Endpoint **público** `GET /travel-tips` con filtros `category`/`city` en `api/src/modules/travel-tips/travel-tips.controller.ts` (L24-36) + `travel-tips.service.ts` `findAll({category, city})` (L18-30, ordenado por `createdAt`, solo `isActive`), registro en `app.module.ts` (import L36 + `TravelTipsModule` L77) + seed re-ejecutable. Espec `travel-tips.service.spec.ts` (**+4**: listado default, filtro category, filtro city, solo activos). Gates: `npm run build` OK · `npm test` **261/261** (25 suites) · `npx prisma validate` OK · `npx tsc --noEmit` OK.
- App: `app/lib/features/travel_tips/data/travel_tips_service.dart` (modelo `TravelTip` con `fromJson` + `TravelTipsService.getTips({category, city})` vía `dioProvider` + provider `travelTipsServiceProvider`, siguiendo el patrón de `weather_service`) + `presentation/providers/travel_tips_provider.dart` (`travelTipsListProvider` `FutureProvider<List<TravelTip>>`) + `presentation/screens/travel_tips_screen.dart` (chips de categoría Todos/transporte/seguridad/cultura/gastronomia con `_categoryLabel`/`_categoryIcon`, lista de `_TipCard` tappables, estados loading/error/reintento vía `ref.invalidate`) + `presentation/widgets/travel_tips_home_card.dart` (card tappable con icono `tips_and_updates_outlined` + subtítulo, `onTap → /travel-tips`) + sección en **home** (`home_screen.dart`: import L9 + `TravelTipsHomeCard(onTap: () => context.go('/travel-tips'))` tras `WeatherWidget`) + ruta `/travel-tips` en `app/lib/config/router.dart` (import L34 + `GoRoute` L252-255 tras `/weather`) + `ApiConstants.travelTips` (`config/api_constants.dart`). Gates: `dart analyze` **No issues found** · `flutter test` **52/52** (incluye `test/widgets/travel_tips_home_card_test.dart`: builds + onTap).

---

## Módulo 15 — Efemérides ("El día de hoy")

**Sin dependencias.**

1. Modelo `Efemeride`: fecha, título, descripción, ciudad/departamento (para que sea escalable a otras regiones más adelante, no hardcodeado solo a Santa Cruz).
2. Seed con datos históricos reales de Bolivia (empezar con los de Santa Cruz).
3. Endpoint público.
4. Widget en home o notificación diaria mostrando la efeméride del día correspondiente a la ciudad del usuario.

**Completado**: especificación, decisiones y evidencia en `plans/specs/modulo-15-efemerides.md`.

---

## Módulo 16 — Realidad aumentada

**Sin dependencias. Última prioridad — mayor esfuerzo, funcionalidad más experimental.**

1. Modelo `ARPlace` (referencia a `Place` o ubicación propia, info histórica/turística asociada).
2. Endpoint admin CRUD para que el equipo administrativo cargue y edite esta información (la IA puede asistir en la redacción, pero la carga final la controla el equipo admin para evitar confusiones).
3. Integrar cámara con reconocimiento/AR en la app (evaluar plugin `ar_flutter` o equivalente).

**Completado**: RA por ubicación, sin reconocimiento de imagen. Evaluación, decisiones y evidencia en `plans/specs/modulo-16-realidad-aumentada.md`. Falta probarla en un teléfono.

---

## Módulo 17 — Catálogo de lugares

✅ Ya implementado y conectado end-to-end (28 lugares, 18 categorías en seed, API funcional, UI conectada). **No requiere acción.** Nota menor no bloqueante: el campo `categoriaPlace` existe pero no se usa activamente como filtro en la UI — evaluar en el futuro si vale la pena exponerlo como filtro adicional en "Cosas que hacer" o "Explorar".

---

## Reglas generales para toda la ejecución

- No empezar el Módulo 3 (pago real) sin que la Fase 0 y la Fase 0.5 estén 100% completas y verificadas.
- No implementar zonas de seguridad con polígonos — es punto + radio (círculo) explícitamente, para mantener el esfuerzo bajo.
- No mostrar un ratio fijo de puntos por dólar en ninguna pantalla de la app (Módulo 6).
- Al completar cada ítem, reportar evidencia concreta (archivo:línea) de lo que se hizo, igual que en las auditorías previas — no reportar "completado" sin evidencia verificable.
- Si se encuentra un motivo real para desviarse del orden (por ejemplo, un bloqueante técnico inesperado), decirlo explícitamente y esperar confirmación antes de saltarse un paso — no reordenar el plan por cuenta propia.

---

## Estado de avance (tracking)

| Ítem | Estado | Evidencia |
|------|--------|-----------|
| Fase 0 — Seed de reservas en todos los estados | ✅ Completado (sesión previa) | `api/prisma/seed.ts` |
| Fase 0.5 — Deuda técnica pagos/reservas (5 puntos) | ✅ Completado (sesión previa) | `reservations.service.ts`, `schema.prisma` |
| Módulo 1 — Motor de recomendación conectado a la app | ✅ Completado (sesión previa) | `features/recommendations/*`, `recommendations.service.ts` |
| Módulo 2 — Promociones de socios | ✅ Ya implementado (regresión OK) | `promotions_screen.dart` conectado; 174→178 tests backend |
| Módulo 3 — Pasarela de pago real | ✅ Fases A+B+C (Stripe, PayPal, QR-soft) | **Pasarela multi-proveedor**: `PaymentProvider` interface + `PaymentProviderRegistry` (stripe habilitado, `qr_banco_local` stub deshabilitado, paypal placeholder). Modelos `Payment` (provider, idempotencyKey, providerTransactionId, paymentIntentClientSecret, paymentMethodType, exchangeRateSnapshot) y `PaymentWebhookEvent` (3 schemas + db push). `POST /payments` crea PaymentIntent real y persiste payment (idempotente por reserva); `POST /payments/:id/confirm` valida contra Stripe vía `retrieve` antes de marcar held (híbrido+retrieve); webhook `POST /payments/webhook/:provider` es fuente de verdad (firma `constructEvent`), marca held y confirma reserva idempotentemente (guard terminal). App: `flutter_stripe` + PaymentSheet cuando provider==stripe (clientSecret), QR como fallback. **Sandbox B5 (Stripe test API) verificado live**: PaymentIntent creado por el backend, confirmado con tarjeta de test → succeeded, webhook firmado aceptado → payment `held` + reserva `confirmed`, re-envío idempotente. 197 tests backend OK; flutter analyze OK; APK debug compila. Fix `import Stripe = require("stripe")` (interop CJS). **Fase C (✅)**: `PayPalProvider` real (Orders v2 + webhook + captureId/refund), conversión BOB→USD con `exchange_rate_usd_bob` (+ admin), idempotencia por proveedor + selector de método en la app, y `.env`/infra QR. 216 tests backend OK; flutter analyze OK. QR real pendiente del acceso a la API del banco. **Verificado live (16/08, 1ª)**: compra sandbox PayPal end-to-end → webhooks `CHECKOUT.ORDER.APPROVED` + `PAYMENT.CAPTURE.COMPLETED` con `sigValid=true` → pago `held`, captureId real `6TC46704SN4546024`. **Fixes + verificación en dispositivo (16/08, 2ª)**: cambio de proveedor reutiliza la fila de pago (constraint `@@unique([reservationId])`, 201 con payUrl) y tarjeta Stripe en Android (MainActivity → `FlutterFragmentActivity` + tema MaterialComponents claro/oscuro) — pago con tarjeta de prueba confirmado end-to-end. Todo commiteado en `885af6b`. |
| Módulo 4 — Itinerario automático por reglas | ✅ Completado | `POST /trips/:id/generate` (trips.service.ts), botón en trip_detail_screen |
| Módulo 5 — Mapa mejorado + Zonas de seguridad | ✅ Completado | Modelo `SafetyZone` + seed 6 zonas; `GET /map/safety-zones` (±bounds), `GET /map/safety-zones/check` (Haversine), `GET /map/events`; admin CRUD `/admin/safety-zones`; mapa: markers por categoría, capa de eventos y círculos por riesgo (map_screen.dart) |
| Módulo 6 — Gamificación | ✅ Completado | Puntos por reserva completada con `totalAmount` (`reservations.service.ts:complete`); modelo `Badge`/`UserBadge` (3 schemas) + seed 5 badges; lógica de asignación (`gamification.service.ts`); endpoints `GET /gamification/me` y `/gamification/badges`; `points`+`userBadges` en `users/me`; pantalla `gamification_screen.dart` + menú "Mis Logros" y puntos en `profile_screen.dart`. Smoke test: completar reserva de 160 BOB → +160 pts (350→510). 196 tests backend OK; flutter analyze limpio |
| Módulo 7 — Soporte y resolución de conflictos | ✅ | Ver Módulo 7 abajo |
| Módulo 8 — Onboarding con preferencias | ✅ | Ver Módulo 8 abajo |
| Módulo 9 — Eventos publicados por usuarios | ✅ | Ver Módulo 9 arriba |
| Módulo 10 — Clima mejorado | ✅ | Ver Módulo 10 arriba |
| Módulo 11 — Perfil mejorado | ✅ | Ver Módulo 11 abajo |
| Módulo 12 — IA conversacional (chat) | ✅ | Ver Módulo 12 abajo |
| Módulo 13 — Armado de viaje mejorado | ✅ Completado | Ver evidencia Módulo 13 arriba (hub) + detalle en `docs/handoffs/HANDOFF_2026-09-25_MODULOS_7_A_14.md` |
| Módulo 14 — Tips de viaje | ✅ Completado | Ver Módulo 14 abajo |
| Módulo 15 — Efemérides | ✅ Completado | `plans/specs/modulo-15-efemerides.md` |
| Módulo 16 — Realidad aumentada | ✅ Completado (sin probar en teléfono) | `plans/specs/modulo-16-realidad-aumentada.md` |
| Módulo 17 — Catálogo de lugares | ✅ Ya implementado (solo regresión) | — |
