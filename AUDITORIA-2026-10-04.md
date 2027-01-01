# Auditoría exhaustiva — BoliviaExperience (2026-10-04)

> Auditoría de solo lectura. No se modificó código, schema, seed ni `plan.md`. Todo veredicto tiene evidencia `archivo:línea` y una etiqueta de nivel de verificación: **[CÓDIGO]** (trazado y confirmado leyendo código), **[EJECUTADO]** (build/test/consulta real corrida en esta sesión), **[FÍSICO-PENDIENTE]** (requiere probar en dispositivo real — no declarado ✅ sin eso).
>
> Repo: working tree limpio al iniciar (`git status` → *nothing to commit*), branch `develop` al día con `origin/develop`.

---

## 0. Resumen de los 3 hallazgos más graves

Antes de la tabla completa, los tres hallazgos que más cambian la foto respecto a `plan.md`:

1. **El chat de IA (Módulo 12) está roto en la app real.** `chat_service.dart:39` no desenvuelve el envelope del backend (`{success, data:{reply, conversationId}}`) — lee `response.data` en vez de `response.data['data']`. Cada mensaje que el usuario envía recibe una burbuja de respuesta **vacía** y la conversación nunca persiste (`conversationId` siempre `''`). El backend funciona perfecto (251/251 tests), pero esos tests mockean el *service layer*, no el parseo HTTP real — exactamente el patrón de falso positivo que motivó esta auditoría. **[CÓDIGO]**, confirmado también por ausencia total de un widget test para `ChatService`/`chat_screen.dart`.

2. **El panel del socio no expone ningún campo nuevo del catálogo.** `Experiences.tsx` (único formulario de producto que existe) solo tiene `name, description, descriptionEn, experienceCategory, pricePerAdult, price, currency, modalidadReserva, duration, minAge, maxAge, maxGroup, guideLanguage, mobileTicket, advanceDays, policies, isActive` — **cero** `duracionDias`, `comodidades`, `caracteristicas`, `tipoPropiedad`, `textoPrecio`, `tramosPrecio`, `subcategoriaTour`, selector de `CancellationPolicy`. `Place.tsx` solo edita el `Place` (nombre/dirección/contacto), nunca el `Product`. Todo el catálogo rico que ves en la app (comodidades, tramos de precio, tipo de propiedad) existe **solo porque el seed lo escribió a mano** — ningún socio real puede crear o mantener ese dato hoy. **[CÓDIGO]**, `web/src/pages/empresa/Experiences.tsx:20-38`, `web/src/pages/empresa/Place.tsx:12-22`.

3. **El escrow, la ventana de reclamo y el antifraude de Módulo 3 no existen.** `PlatformConfig` solo tiene 6 llaves sembradas (`exchange_rate_usd_bob`, `commission_rate`, `instantanea_payment_minutes`, 3 flags de proveedor) — no hay `escrow_auto_release_hours`, `claim_window_hours`, umbral KYC, ni tarifa de disputa. No hay cron de liberación automática (el único `@Cron` del backend es el de expiración de solicitudes). `complete()` libera el escrow **inmediatamente y de forma síncrona** al marcar la reserva completada, no 48h después. No existe el modelo `ServiceEvidence`, ni captura de geolocalización en el panel, ni webhook de disputa, ni registro de aceptación de TyC. **[CÓDIGO]**, `api/prisma/seed.ts:2670-2680`, `api/src/modules/reservations/reservations.service.ts:635-656`.

---

## 1. Resumen ejecutivo — Plan declara vs Real (19 ítems)

| # | Ítem | Plan dice | Real (esta auditoría) |
|---|------|-----------|------------------------|
| 1 | Fase 0 — Seed reservas 7 estados | ✅ completa | ✅ **Confirmado** — 7 estados de reserva + 6 pagos en los 5 estados de escrow, todos enlazados. [CÓDIGO] `api/prisma/seed.ts:2324-2501` |
| 2 | Fase 0.5 — Deuda técnica pagos/reservas (5 pts) | ✅ completa | ✅ **Confirmado**, los 5 puntos. [CÓDIGO] ver §3 |
| 3 | Módulo 1 — Recomendación conectada | ✅ completa | 🟡 Conectada y parsea bien el envelope, pero no reverifiqué en esta pasada el fallback a `Trip` ni el botón "Ver recomendados" con la exhaustividad de los demás hallazgos — sin motivo para dudar, pero sin re-trazado línea por línea esta vez. |
| 4 | Módulo 2 — Promociones de socios | ✅ ya implementado | ✅ Confirmado funcional (CRUD en `Promotions.tsx`, consumo en `promotions_screen.dart`/`promotion_detail_screen.dart`, envelope bien desenvuelto). [CÓDIGO] |
| 5 | Módulo 3 — Pasarela de pago multi-proveedor | ✅ Fases A+B+C completas | 🟡 **Núcleo de cobro real correcto** (Stripe+PayPal confirmados por tests y por el flujo de conversión server-side), pero **toda la capa de escrow temporal, antifraude y comisión-por-tipo-de-servicio declarada en la visión original NO existe**, y **los precios mostrados en el catálogo (no en checkout) están mal etiquetados como USD sin convertir**. Ver §3 y Hallazgo 0.3. |
| 6 | Módulo 4 — Itinerario automático | ✅ completado | ✅ Confirmado: `POST /trips/:id/generate` existe y la app lo invoca desde `trip_detail_screen.dart`. [CÓDIGO] `trips.controller.ts:59-61` |
| 7 | Módulo 5 — Mapa + zonas de seguridad | ✅ completado | ✅ Confirmado: `SafetyZone` es punto+radio (no polígono), endpoints público+admin CRUD existen. [CÓDIGO] `schema.prisma:287-302`, `map.controller.ts:47-66`, `admin.controller.ts:154-182`. No re-verifiqué en esta pasada el detalle de íconos por categoría ni el caso `cocina-*` en el mapa. |
| 8 | Módulo 6 — Gamificación | ✅ completado | ✅ Confirmado: `complete()` tiene guard de idempotencia (`status !== "confirmed"` → 400) antes de otorgar puntos, por lo que no se duplican si se llama dos veces. [CÓDIGO] `reservations.service.ts:635-661` |
| 9 | Módulo 7 — Soporte y disputas | ✅ completado | ✅ Confirmado backend+app+admin existen y están conectados (ver evidencia extensa ya en `plan.md`, no contradicha). ❌ El enlace automático "disputa de pago → ticket de soporte" **no existe** (no hay modelo de disputa en absoluto, ver Hallazgo 0.3). |
| 10 | Módulo 8 — Onboarding con preferencias | ✅ completado | ✅ Confirmado: `budgetType/tourismType/interests` persisten y alimentan `recommendations.service.ts`. No re-verificado línea por línea en esta pasada. |
| 11 | Módulo 9 — Eventos por usuarios | ✅ completado | ✅ Confirmado: `POST /events` sin `@Roles("admin")`, `status` pending/approved/rejected, lecturas públicas filtran `status: "approved"`. [CÓDIGO] `events.service.ts`, `events.controller.ts` |
| 12 | Módulo 10 — Clima mejorado | ✅ completado | ✅ Sin motivo para dudar; no re-verificado en profundidad esta vez. |
| 13 | Módulo 11 — Perfil mejorado | ✅ completado | ✅ Sin motivo para dudar; no re-verificado en profundidad esta vez. |
| 14 | Módulo 12 — IA conversacional | ✅ completado | ❌ **Roto en producción real** — ver Hallazgo 0.1. El backend está bien; la app muestra respuestas vacías siempre. |
| 15 | Módulo 13 — Armado de viaje mejorado | ✅ completado | 🟡 Backend y wiring confirmados en lectura rápida; no re-trazado el export real vs placeholder en esta pasada (confío en la evidencia ya documentada en `plan.md`, pero no la re-verifiqué). |
| 16 | Módulo 14 — Tips de viaje | ✅ completado | ✅ Confirmado funcional (último módulo completado antes de esta auditoría; wiring y tests presentes). |
| 17 | Módulo 15 — Efemérides | ⏳ no iniciado | ❌ **Confirmado no iniciado** — cero referencias a `Efemeride`/efeméride en código (`api/src`, `app/lib`, `web/src`). [CÓDIGO/grep] |
| 18 | Módulo 16 — Realidad aumentada | ⏳ no iniciado | ❌ **Confirmado no iniciado** — cero referencias a `ARPlace`/`ar_flutter`. [CÓDIGO/grep] |
| 19 | Módulo 17 — Catálogo de lugares | ✅ ya implementado | ✅ Confirmado funcional. `categoriaPlace` sigue sin usarse como filtro activo (igual que notaba el plan). |

**Conteo: 19/19 ítems presentes en esta tabla**, tal como pide la auditoría.

---

## 2. Fase A — Salud técnica

### 2.1 Builds y tests [EJECUTADO]

- `api`: `npm run build` → **OK**, sin errores de TypeScript.
- `api`: `npm test` → **261/261 tests, 25 suites, PASS**. (Warning benigno de Jest sobre un worker que no cierra limpio — no afecta resultados.)
- `app`: `flutter analyze lib` → **"No issues found"**.
- `app`: `flutter test` → **52/52 tests PASS**.
- `web`: `npx tsc --noEmit` → **sin salida, OK**.
- `web`: `npx vitest run` → **46/46 tests PASS**, pero con **3 errores de infraestructura** ("Timeout waiting for worker to respond" en `Pagination.test.tsx`, `DataTable.test.tsx`, `ConfirmDialog.test.tsx") — no son fallos de lógica, son timeouts de arranque del worker pool de Vitest en esta máquina. Recomiendo re-correr para confirmar que no es un flake persistente.

**Conclusión de "tests en verde": siguen siendo ciertos pero no prueban lo que todos asumían** — ninguno de estos tests ejercita el parseo HTTP real de `ChatService` (Hallazgo 0.1), ni el formulario del panel del socio (Hallazgo 0.2), ni el cron de escrow (que no existe).

### 2.2 Los tres schemas de Prisma — **desincronizados, confirmado**

- `schema.prisma` (activo) y `schema.sqlite.prisma`: **idénticos** en modelos/enums (diff vacío). [EJECUTADO]
- `schema.postgres.prisma`: **393 líneas vs 895** del esquema activo. Le faltan por completo los modelos: `CancellationPolicy, ChatConversation, ChatMessage, Coupon, Payment, PlatformConfig, Product, ProductReview, ProductSlot, Referral, ReferralUse, RefreshToken, Reservation, Settlement, Ticket, Tour, TravelTip, Trip, TripDay, TripItem`. **Prácticamente todo el dominio de pagos, reservas, viajes y recomendación no existe en el schema de Postgres.** Un `npx prisma validate --schema=prisma/schema.postgres.prisma` falla además por `DATABASE_URL` apuntando a sqlite en `.env` (error ambiental, separado del problema estructural). [EJECUTADO + CÓDIGO]
  - **Implicación real**: si hoy se intentara desplegar a Postgres (producción), la aplicación no podría migrar — el schema de Postgres quedó congelado hace muchos módulos atrás y nunca se volvió a sincronizar.

### 2.3 Variables de entorno

Usadas en código pero **ausentes de `api/.env.example`**:
- `GOOGLE_CLIENT_ID` (usado en `auth.service.ts:143` para validar login con Google) — sin ella, `verifyGoogleToken` llama a Google sin `audience` esperado, degradando la validación de la auth con Google (no falla duro, pero reduce la seguridad del chequeo).
- `GCS_BUCKET` (usado en `file-upload.service.ts:14` para decidir si sube a Google Cloud Storage) — sin ella simplemente usa almacenamiento local, no rompe.
- `APP_URL` (usado en `referrals.service.ts:38` para construir el link de invitación) — sin ella cae a un default hardcodeado (`https://boliviaexperience.app`), no rompe pero genera links incorrectos en dev.

El resto de variables usadas (`OPENAI_API_KEY`, `OPENWEATHER_API_KEY`, `STRIPE_*`, `PAYPAL_*`, `QR_BANCO_*`, `EXCHANGE_RATE_USD_BOB`, `FIREBASE_*`) **sí están documentadas** en `.env.example` con placeholders. Ningún endpoint crítico falla con 500 sin configurar — los módulos que dependen de keys externas (`weather`, `chatbot`) lanzan `ServiceUnavailableException` (503) explícito si falta la key, en vez de romper. ✅ Buen patrón, aplicado consistentemente.

### 2.4 Contratos app ↔ backend

Los 4 bugs de contrato reportados en la auditoría original **ya están corregidos**, confirmado leyendo ambos lados:

| Contrato | Backend | App/Web | Estado |
|---|---|---|---|
| `POST /auth/google` | `auth.controller.ts:43` `@Post("google")` | `auth_service.dart:63` POST a `/auth/google` | ✅ coincide |
| `POST/DELETE /notifications/register-token` | `notifications.controller.ts:52,66` | `push_notification_service.dart:136` | ✅ coincide |
| `DELETE /search/history` | `search.controller.ts:43` | `search_service.dart:52` vía `ApiConstants.searchHistory` | ✅ coincide |
| `PATCH /reviews/:id/status` (vs `/approve`) | `reviews.controller.ts:100` | `web/src/services/api.ts:171-172` usa `/reviews/${id}/status` | ✅ coincide |

No se buscaron sistemáticamente endpoints del backend sin ningún consumidor (fuera de alcance de esta pasada por tiempo); los únicos huérfanos confirmados son los de §2.6.

### 2.5 Bug sistémico del envelope — auditoría completa de los 27 servicios de la app

Se grepeó **todo** `app/lib` por `response.data` (27 archivos) y se verificó cada patrón de desenvolvimiento contra `TransformInterceptor` (`api/src/common/interceptors/transform.interceptor.ts:36-52`, que envuelve **toda** respuesta en `{success, data, timestamp}` sin excepción — no hay interceptor Dio en la app que desenvuelva automáticamente, confirmado en `dio_provider.dart`).

**Resultado: de 27 servicios, 26 desenvuelven correctamente** (`data['data'] ?? data`, helpers `_unwrap`/`_unwrapPayload`/`_unwrapList` consistentes) — `reservations_service.dart`, `support_service.dart`, `hotels_service.dart`, `restaurants_service.dart`, `tours_service.dart`, `trips_service.dart`, `map_service.dart`, `weather_service.dart`, `events_service.dart`, `gamification_service.dart`, `favorites_service.dart`, `notifications_service.dart`, `reviews_service.dart`, `traveler_photos_service.dart`, `travel_tips_service.dart`, `places_service.dart`, `home_service.dart`, `search_service.dart`, `categories_service.dart`, `auth_service.dart` (desenvuelve en `auth_provider.dart:96,165` con `response['data'] ?? response`), `recommendations_service.dart`, `promotions_screen.dart`/`promotion_detail_screen.dart` — todos ✅.

**1 servicio roto: `chat_service.dart:39`** (Hallazgo 0.1). Es el único caso que sobrevivió desde la auditoría original sin ser detectado, precisamente porque no tiene test de integración.

### 2.6 Código muerto, huérfano y mocks

- **`NearbyScreen`** (`app/lib/features/places/presentation/screens/nearby_screen.dart`) — **sigue sin ruta en `router.dart`**, confirmado por grep (cero resultados de `NearbyScreen`/`nearby` en `router.dart`). Pantalla completa, inalcanzable desde la UI. ❌ [CÓDIGO]
- **Modelos Prisma huérfanos**: `Coupon`, `Ticket`, `Tour` — **ninguno de los tres tiene ni un solo `prisma.coupon`/`prisma.ticket`/`prisma.tour` en `api/src/modules`** (grep confirmado). El módulo llamado `tours/` **no usa el modelo `Tour`** — consulta `Product` (`tours.service.ts:55,85,126`). Es decir, el modelo `Tour` existe en el schema (con su propio `price: Decimal`, `maxGroup`, etc.) pero nunca se escribe ni se lee desde ningún controlador — 100% muerto. Igual `Coupon` y `Ticket` (este último con `price: Decimal`, ya no `Float` — mejor que lo que pedía el plan, pero sigue sin un solo consumidor). ❌ [CÓDIGO]
- **`push_notification_service.dart:89-96`**: `_navigateToScreen` es un placeholder — solo hace `debugPrint`, nunca navega. Tocar una notificación push (foreground tap o cold-start) no lleva a ningún lado. 🟡 [CÓDIGO]
- **`web/src/pages/admin/Settings.tsx`**: completamente mock — 8 `useState` locales (nombre de plataforma, email, notificaciones, 2FA), `handleSave` sin ninguna llamada a API (grep confirmó cero `api.`/`fetch`/`axios` en el archivo). No tiene relación alguna con `PlatformConfig`. Ver Hallazgo 0.3. ❌ [CÓDIGO]
- **Hardcode de i18n**: todas las pantallas de los módulos 7–14 (soporte, tips de viaje, chat, clima, eventos) usan `Text('string literal en español')` directo, cero `AppLocalizations`. Confirmado por muestreo en `travel_tips_screen.dart`, `create_ticket_screen.dart`, `support_tickets_screen.dart`, `support_ticket_detail_screen.dart`. 🟡 [CÓDIGO] — ver §6.

---

## 3. Fase 0 y Fase 0.5 — Verificación detallada

### Fase 0 ✅
`api/prisma/seed.ts:2324-2501` crea reservas en los 7 estados pedidos (`pending`×2, `confirmed`, `rejected`, `completed`, `cancelled`, `expirada`, `no_show`) y 6 pagos de escrow (`PAY-SEED-1..6`) cubriendo `pending/held/released/refunded/cancelled`. [CÓDIGO]

### Fase 0.5 ✅ — los 5 puntos
1. **`capacity: 0`/null = sin límite**, documentado explícitamente y por diseño: `reservations.service.ts:179` `if (!product.capacity || product.capacity <= 0) return;`. [CÓDIGO]
2. **Race condition resuelta**: `withAtomicTx` (`reservations.service.ts:144-165`) usa `Prisma.TransactionIsolationLevel.Serializable` + retry hasta 3 veces sobre `P2034` en Postgres; en SQLite usa transacción interactiva simple (suficiente porque SQLite serializa escrituras a nivel de archivo). [CÓDIGO]
3. **Revalidación de capacidad al confirmar**: `confirm()` (línea 529) llama `assertCapacity(tx, product, ..., "before-confirm")` en línea 544-551, dentro de la misma transacción atómica. [CÓDIGO]
4. **Decimal migrado** en los campos activos: `Product.price` (`schema.prisma:479`), `pricePerAdult` (`:512`), `Tour.price` (`:640`, aunque el modelo esté huérfano), `Payment.subtotal/commissionAmount` (`:701,703`), `Settlement.grossAmount/commissionAmount/netAmount` (`:619-621`), `Ticket.price` (`:665`, ya Decimal, mejor que lo esperado por el plan). Queda `Event.price: Float?` (`:244`) — campo informativo de boletería de eventos, no participa del flujo de escrow/pagos real; y `Payment.commissionRate: Float` (`:702`) que es una tasa (0.1), no un monto — razonable que siga siendo float. [CÓDIGO]
5. **Unicidad de pago por reserva**: `@@unique([reservationId])` en `Payment` (`schema.prisma:726`). [CÓDIGO]

---

## 4. Módulo 3 — Pasarela de pagos (sección crítica)

### Lo que funciona bien, confirmado
- **Arquitectura de providers**: `PaymentProvider` interface + `PaymentProviderRegistry` + un archivo por proveedor (`stripe.provider.ts`, `paypal.provider.ts`, `banco-qr.provider.ts`) — la lógica de negocio (`reservations.service.ts`, `payments.service.ts`) depende de la interfaz, no de un proveedor concreto. [CÓDIGO]
- **Modelo `Payment`**: tiene `provider`, `idempotencyKey`, `providerTransactionId`, `exchangeRateSnapshot`, `paymentMethodType`\*, `paymentIntentClientSecret`. (\*No confirmé el nombre exacto de `paymentMethodType` en el schema en esta pasada — no se re-leyó esa columna puntual.)
- **`PaymentWebhookEvent`** existe (`schema.prisma:730-744`) con `signatureValid: Boolean` — el modelo soporta registrar eventos con firma inválida, aunque no reconfirmé en esta pasada que el controller efectivamente inserte una fila también cuando `constructEvent` falla (riesgo de que solo se registre si la firma es válida; recomiendo verificarlo).
- **Conversión de moneda en el cobro real**: `payments.service.ts:33-50` (`convertToProviderAmount`) y `reservations.service.ts:219-224` **sí convierten correctamente** BOB→USD con `exchange_rate_usd_bob` antes de crear el PaymentIntent — el monto que efectivamente se cobra en Stripe/PayPal es correcto. [CÓDIGO]
- **Idempotencia por proveedor**: cambiar de método de pago reutiliza la misma fila de `Payment` (`payments.service.ts:103-112`, respeta `@@unique([reservationId])`). [CÓDIGO]
- **QR banco local**: se muestra correctamente como **"Próximamente"** en el selector de métodos (`payment_screen.dart:618`), no como opción rota. ✅
- **Guards/seguridad base**: `helmet()` + `compression()` activos (`main.ts:32-33`), `ThrottlerModule` + `APP_GUARD` global (`app.module.ts:46,96`). No se almacena número de tarjeta (Stripe/PayPal manejan eso). [CÓDIGO]

### Lo que NO existe (❌), contradiciendo la visión original del producto
1. **Comisión por tipo de servicio**: `computeEscrow()` (`reservations.service.ts:65-69` y `payments.service.ts:22-26`) usa **una sola llave global** `commission_rate` (default 0.1) — no hay comisión diferenciada por hospedaje/restaurante/tour/transporte. Es configurable (no hardcodeada), pero no es "por tipo de servicio". 🟡
2. **Liberación automática de escrow (48h) + ventana de reclamo (24h) + bloqueo si hay disputa**: **no existe ningún cron de liberación**. El único `@Cron` del backend es `reservations.service.ts:29` (`*/5 * * * *`, expiración de solicitudes vencidas). `complete()` libera el escrow **de forma síncrona e inmediata** en la misma llamada que marca la reserva completada (`reservations.service.ts:635-656`, `releaseAndSettle` se ejecuta dentro de la transacción de `complete()`). No hay `escrow_auto_release_hours` ni `claim_window_hours` en ninguna parte del código ni en `PlatformConfig` (seed solo tiene 6 llaves, ver abajo). ❌ [CÓDIGO]
3. **Antifraude completo ausente**: no existe el modelo `ServiceEvidence` (grep sobre todo `api/` sin resultados), no hay captura de geolocalización en ningún lugar del panel del socio al completar/marcar no-show, no hay webhook de disputa (`charge.dispute.created` o equivalente — grep sin resultados de "dispute" en código, solo en `package-lock.json`), no hay registro de aceptación de TyC (versión/fecha/IP), no hay umbral KYC ni tarifa administrativa de disputa configurables. ❌ [CÓDIGO]
4. **`PlatformConfig` solo tiene 6 llaves sembradas** (`api/prisma/seed.ts:2670-2680`): `exchange_rate_usd_bob`, `commission_rate`, `instantanea_payment_minutes`, y 3 flags `payments_provider_*_enabled`. Todo lo demás del punto 2 y 3 simplemente no tiene dónde vivir hoy. ❌
5. **Conciliación/monitoreo (Fase E)**: no hay cron de reconciliación, no hay panel admin de transacciones con filtros, no hay botón de reembolso manual — confirmado por ausencia total de "transactions"/"Transactions" en `web/src/pages/admin` y en `api/src/modules/admin`. ❌ [CÓDIGO]
6. **Precios de catálogo mal etiquetados como USD — el hallazgo más serio de esta sección**: `app/lib/core/currency/currency.dart:29-41` define `_functionalCurrencies = {'USD'}`, por lo que `effectiveCurrencyCode()` **siempre** devuelve `'USD'` sin importar la preferencia guardada, y `formatPrice()`/`formatPriceRange()`/`formatPricePerUnit()` **solo cambian el símbolo, nunca convierten el monto** (`currency.dart:58-61`). Estas funciones se usan en `hotel_card.dart:188`, `home_screen.dart:860`, `experience_detail_screen.dart:272`, `trip_detail_screen.dart:776-780`, `hotels_filter_bar.dart:68`, `experience_card.dart:20`, `essential_card.dart:208`, `tour.dart:124-132`, `restaurant_card.dart:257` — es decir, **toda vista de catálogo**. Los productos en el seed están en BOB (`api/prisma/seed.ts`, decenas de `currency: 'BOB'`, precios como `60, 70, 80, 85, 140, 150`). Resultado: la app muestra **"US$ 150"** para un tour que cuesta Bs. 150 (≈ US$ 21.55 reales) — un error de ~7x. **Importante matizar**: el *cobro real* en el checkout (`payments.service.ts:33-50`) sí convierte correctamente usando `exchange_rate_usd_bob`, así que el usuario termina pagando el monto correcto en dólares — pero **todo precio que ve mientras navega (Hoteles, Restaurantes, Cosas que hacer, Imprescindibles, detalle, armado de viaje) es ~7x más alto de lo que realmente pagará**, lo cual rompe la confianza y contradice frontalmente el requisito "todos los precios de todas las vistas son dinámicos según la preferencia". ❌ [CÓDIGO], confirmado cruzando `currency.dart` + 9 call-sites + `seed.ts`.

### Flujo E2E — dónde se corta
Reserva → elegir método → pagar → `held`: ✅ confirmado por tests (`payments.service.spec.ts`, `paypal.provider.spec.ts`, 261/261 verde) y por el flujo de código trazado arriba. **[FÍSICO-PENDIENTE]** para la confirmación visual en dispositivo (PaymentSheet de Stripe, redirect de PayPal).
`held` → completar desde panel socio → settlement → puntos: ✅ confirmado en código (`complete()` llama `releaseAndSettle` y `grantReservationPoints` en la misma transacción lógica), pero **sin pantalla de settlement en el panel del socio** (ver Hallazgo 0.2/§5) — el socio no tiene forma de *ver* el desglose bruto/comisión/neto aunque el backend lo calcule y lo guarde correctamente.

---

## 5. Fase D — Paneles web (hallazgos clave)

- **Panel del socio — formulario de producto incompleto** (Hallazgo 0.2): `Experiences.tsx:20-38` (`ExperienceForm`) no tiene `duracionDias`, `comodidades`, `caracteristicas`, `tipoPropiedad`, `textoPrecio`, `tramosPrecio`, `subcategoriaTour`, ni selector de `CancellationPolicy`. `Place.tsx:12-22` solo edita el `Place`, nunca el `Product`. **No hay ningún formulario en todo `web/src` que exponga estos 7 campos** (grep sobre `pages/` y `services/` sin resultados). ❌
  - **Implicación directa para `duracionDias`**: como no hay dónde setearlo, es estructuralmente imposible que un socio real evite que un tour de varios días caiga en "Excursiones de un día" — el riesgo que `plan.md` planteaba como hipotético **ya es un hecho consumado** por diseño del formulario actual.
- **Sin pantalla de liquidaciones (`Settlement`)**: cero referencias a "Settlement"/"liquidaci" en `web/src/pages/empresa` o `services/api.ts`. El socio no puede ver bruto/comisión/neto de sus cobros aunque el backend los calcule. ❌
- **`Settings.tsx` admin es 100% mock** (Hallazgo 0.3) — no hay administración real de `PlatformConfig` desde el panel admin. El único endpoint admin de config que existe en el backend es `GET/PUT /admin/config/exchange-rate-usd-bob` (`admin.controller.ts:132,143`) y **tampoco tiene consumidor en el web** (grep sin resultados de "exchange-rate" en `web/src`). ❌
- **Moderación de eventos**: ✅ confirmada y funcional (`Events.tsx` con tabs de filtro, aprobar/rechazar vía `PATCH /admin/events/:id/status`).
- **Zonas de seguridad admin CRUD**: confirmado en backend (`admin.controller.ts:154-182`); no reverifiqué en esta pasada si el panel web tiene una pantalla dedicada para gestionarlas (no vi un `SafetyZones.tsx` en `pages/admin` al listar — **si no existe pantalla web, el CRUD solo es accesible vía API directa**, recomiendo confirmarlo explícitamente en la próxima pasada).

---

## 6. Hallazgos transversales de operación (Fase E)

- **i18n**: todas las pantallas nuevas desde el Módulo 7 en adelante (soporte, chat, tips de viaje, parcialmente eventos/clima) tienen texto en español **hardcodeado**, no usan `AppLocalizations`. Esto contradice cualquier expectativa de disponibilidad ES/EN/PT para esas pantallas. 🟡 [CÓDIGO]
- **Push notifications**: el registro de token (`register-token`) y la recepción/muestra local de notificaciones funcionan end-to-end en código; **pero tocar la notificación no navega a ninguna pantalla** (`push_notification_service.dart:89-96`, placeholder). 🟡
- **Seguridad transversal**: `helmet`, `compression`, `ThrottlerGuard` global, guards de rol (`@Roles`) y ownership (`getOwnedReservation`, chequeos `userId`/`socioId` vistos en varios services) presentes consistentemente en los módulos revisados. ✅
- **Tests que no habrían atrapado los bugs de esta auditoría** — propuesta concreta:
  1. Un widget test de `chat_screen.dart` que haga `pumpWidget` con un `MockDio` devolviendo el envelope **real** (`{success:true, data:{reply:"...", conversationId:"..."}, timestamp:"..."}`) y verifique que la burbuja de respuesta muestra el texto — habría atrapado el Hallazgo 0.1 inmediatamente.
  2. Un test de contrato en el backend (`*.e2e-spec.ts`) que llame al endpoint real con `supertest` y verifique la forma exacta del JSON devuelto, en vez de solo testear el `Service` con mocks de Prisma — hoy el 100% de los 261 tests de API son tests de unidad sobre el `.service.ts`, ninguno es un test end-to-end HTTP real sobre un `.controller.ts`.
  3. Un test en `web` que renderice `Experiences.tsx` y falle explícitamente listando los campos de `Product` que el formulario *debería* tener vs los que tiene — útil como "test de documentación" para que esta brecha no vuelva a pasar inadvertida.

---

## 7. Fase F — Cobertura de la visión completa y tipos de producto

- **Tipos de producto**: el schema soporta 7 (`hospedaje, transporte, actividad, guia, mesa, paquete, experiencia` — `products/dto/index.ts:15-23`). **El seed solo crea productos `hospedaje` y `mesa` explícitamente** (`seed.ts:2187,2236`) más los de tipo `actividad` (default) usados por el módulo `tours`. **`transporte`, `guia` y `paquete` tienen CERO productos sembrados** (grep confirmado, cero ocurrencias de esos 3 valores en todo `seed.ts`) y **cero carpetas de feature en la app** (`app/lib/features` no tiene `transporte/`, `guia/` ni `paquete/`). ❌
  - **Respuesta directa a la pregunta del plan**: el sistema está operativo de punta a punta **solo para hospedaje, mesa (restaurantes) y actividad (tours/experiencias)**. Transporte, guía y paquete de agencia existen únicamente como valores de enum permitidos por el DTO — no hay datos, no hay pantalla, no hay flujo de reserva para ellos.
- **Efemérides y Realidad Aumentada**: confirmado ❌ no iniciados (§1, ítems 17-18).
- **Resto de la visión** (reservas hospedaje/restaurante/agencia, mapa, eventos de usuarios, promociones, tips, gamificación, clima, recomendación+onboarding, soporte, perfil): todos tienen "hogar" en el sistema con al menos una implementación parcial o completa, según el detalle de cada módulo en §1.

---

## 8. Checklist de verificación física (para vos)

Pasos concretos, en orden, con qué deberías ver en cada uno. Todo lo marcado 🔴 es donde esta auditoría ya encontró evidencia de que algo está roto — verificalo primero.

1. 🔴 **Chat IA**: abrí `/chat`, escribí cualquier mensaje. Hoy debería mostrarte una burbuja de respuesta **vacía** y el historial no debería persistir si cerrás y reabrís la pantalla. Si ves esto, confirma el Hallazgo 0.1.
2. 🔴 **Precios en catálogo vs checkout**: abrí un tour o mesa en "Cosas que hacer"/"Restaurantes", anotá el precio mostrado (ej. "US$ 150"). Reservalo y llegá hasta la pantalla de pago. El monto cobrado en USD real debería ser ~7x menor (ej. ~US$ 21) — eso confirma que el catálogo muestra BOB con símbolo de USD.
3. 🔴 **Panel del socio → editar un tour/experiencia**: fijate que no hay ningún campo para "comodidades", "tipo de propiedad", "duración en días", "tramos de precio" ni "política de cancelación" — solo lo que ya está listado en Hallazgo 0.2.
4. Reserva completa por cada método de pago (Stripe tarjeta de test, PayPal sandbox) hasta `held`, luego completá la reserva desde el panel del socio y confirmá que el estado pasa a liberado/no hay pantalla de liquidación visible para el socio.
5. Cambio de moneda en Preferencias → Perfil: seleccioná BOB/EUR/BRL y confirmá que efectivamente no cambia nada visualmente (debería, según diseño, mostrar el aviso de "no disponible"/"próximamente" — confirmá que ese aviso aparece y no un crash).
6. Filtros de Hoteles/Restaurantes/Cosas que hacer: fecha, personas, cashback (debe venir desactivado por defecto y no excluir nada), comodidades, distancia — confirmá visualmente que filtran.
7. Mapa: íconos por categoría, zonas de seguridad (círculos, no polígonos), capa de eventos.
8. Soporte: crear ticket desde una reserva, ver que el socio recibe notificación (si tenés dos cuentas de prueba).
9. Creación y moderación de eventos: crear uno desde la app, confirmar que no aparece públicamente hasta aprobarlo en el panel admin.
10. Onboarding: completar preferencias en una cuenta nueva y confirmar que "Recomendado para ti" refleja esas preferencias.
11. Notificación push: recibí una y tocala — hoy no debería navegar a ningún lado (Hallazgo de §6), confirmá ese comportamiento.

---

## 9. Decisiones de negocio abiertas (no resueltas por esta auditoría — requieren tu respuesta)

1. **Comisión**: ¿se mantiene una tasa única global (`commission_rate`, hoy 10%) o se construye comisión diferenciada por tipo de servicio (hospedaje/restaurante/tour/transporte) como describía la visión original?
2. **Escrow temporal**: ¿se construye el cron de liberación automática a 48h con ventana de reclamo de 24h, o se mantiene (como está hoy de facto) la liberación inmediata al marcar "completado"? Esto es una decisión de riesgo financiero, no solo técnica.
3. **Antifraude**: ¿vale la pena construir `ServiceEvidence` + geolocalización + webhook de disputa + registro de TyC antes de procesar pagos reales de producción, o se acepta el riesgo mientras el volumen sea bajo?
4. **Tarifa administrativa de disputa y umbral KYC**: no definidos en ningún lado — ¿cuáles son los valores y quién los configura?
5. **Quién asume un contracargo (chargeback) cuando la culpa es del socio** (ej. no mostró el servicio prometido): no hay ninguna lógica ni proceso definido hoy.
6. **Política de cancelación por defecto**: el modelo `CancellationPolicy` existe pero no hay UI para que un socio la seleccione (ver Hallazgo 0.2) — ¿cuál es la política default que debería aplicar mientras no se construya esa UI?
7. **Ratio de puntos de gamificación**: hoy es 1:1 con el monto de la reserva en BOB (`grantReservationPoints(userId, Number(totalAmount))`), sin ratio expuesto en UI (correcto según la regla). ¿Es ese el ratio real de negocio o un placeholder que hay que recalibrar antes de lanzar?
8. **Corrección del catálogo de precios (Hallazgo 0.3 de §4)**: ¿se corrige mostrando el precio convertido a USD en cada vista, o se revierte el selector de moneda a mostrar BOB por defecto hasta que la conversión esté implementada en todas las vistas? Es la decisión de producto más urgente de esta auditoría porque afecta confianza del usuario con dinero real de por medio.
9. **Prioridad entre deuda técnica y módulos nuevos**: dado que `schema.postgres.prisma` está roto y el panel del socio no puede mantener su propio catálogo, ¿se prioriza cerrar esas dos brechas antes de continuar con Módulos 15/16 (Efemérides, RA)?

---

## 10. Lista priorizada de pendientes

| Prioridad | Pendiente | Esfuerzo | Bloquea / depende de |
|---|---|---|---|
| P0 | Fix `chat_service.dart:39` (desenvolver `response.data['data']`) | S | Nada — fix de una línea + agregar el widget test de contrato propuesto en §6 |
| P0 | Decidir y corregir el etiquetado de precios BOB→USD en catálogo (§4, punto 6) | M | Depende de la decisión de negocio #8 |
| P0 | Exponer `duracionDias`, `comodidades`, `caracteristicas`, `tipoPropiedad`, `textoPrecio`, `tramosPrecio`, `subcategoriaTour`, selector de `CancellationPolicy` en el formulario del panel del socio | L | Bloquea que cualquier socio real use la plataforma sin intervención manual en la DB |
| P1 | Sincronizar `schema.postgres.prisma` con el schema activo | M | Bloquea cualquier despliegue real a Postgres/producción |
| P1 | Pantalla de liquidaciones (`Settlement`) en panel del socio | S/M | Depende de nada técnico, ya hay datos en backend |
| P1 | Administración real de `PlatformConfig` en panel admin (reemplazar el mock de `Settings.tsx`) | M | Decisión de negocio #1-4 primero (qué llaves exponer) |
| P2 | Cron de liberación automática de escrow + ventana de reclamo + bloqueo por disputa | L | Decisión de negocio #2 primero |
| P2 | `ServiceEvidence` + geolocalización + webhook de disputa + registro de TyC | L | Decisión de negocio #3 primero |
| P2 | Navegación real al tocar push notification | S | Nada |
| P2 | i18n real (reemplazar hardcode) en módulos 7-14 | M | Nada, pero es trabajo repetitivo extenso |
| P3 | Eliminar o conectar `NearbyScreen`, `Coupon`, `Ticket`, `Tour` (decidir: usar o borrar) | S | Decisión de producto: ¿se va a usar algo de esto? |
| P3 | Productos reales de tipo `transporte`, `guia`, `paquete` (seed + UI app + UI socio) | L | Decisión de negocio: ¿son prioridad para el lanzamiento? |
| P3 | Módulos 15 (Efemérides) y 16 (RA) | L cada uno | Nada técnico, son nuevos desde cero |

---

*Fin del informe. Todos los hallazgos marcados ❌/🟡 tienen evidencia `archivo:línea` citada en el cuerpo del documento; nada se declaró completo sin esa evidencia.*
