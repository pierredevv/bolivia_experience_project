# Módulo 15 — Efemérides ("El día de hoy")

**Estado**: terminado (2027-01-01)

## Objetivo
Al abrir la app, el turista ve qué pasó un día como hoy en la ciudad que visita.

## Alcance
- Incluye: modelo `Efemeride`, datos históricos de Bolivia empezando por Santa Cruz, endpoint público
  y tarjeta en el inicio.
- No incluye: notificación diaria (el plan pide tarjeta **o** notificación), edición desde el panel
  admin ni traducción al inglés.

## Decisiones
- **Mes, día y año separados**, no un `DateTime`: la efeméride se repite cada año y se busca por
  mes y día. El año es opcional, para celebraciones sin un año de origen.
- **Ámbito**: sin departamento = nacional; con departamento = todo el departamento; con ciudad =
  solo esa ciudad. Agregar otra región es agregar filas.
- **Ciudad del usuario**: la que ya elige para el clima. Por defecto, Santa Cruz.
- **"Hoy" lo decide la API** con la hora de Bolivia, no el teléfono ni el servidor.
- **Un día sin efemérides no muestra la tarjeta**: no se rellena con datos inventados.
- **Cada dato lleva su fuente** (`source`). Sin una fuente que confirme la fecha, no entra.
- Los datos se cargan con `npm run seed:efemerides`, que no borra nada: el seed general vacía la base.

## Criterios de aceptación
- [x] El 24 de septiembre en Santa Cruz aparece el grito libertario, y en Cobija la creación de Pando.
- [x] Las nacionales aparecen en cualquier ciudad; las de una ciudad, primero.
- [x] A las 21:00 de Bolivia (01:00 UTC del día siguiente) sigue siendo "hoy" en Bolivia.
- [x] Una fecha inválida responde 400; un día sin datos responde una lista vacía.
- [x] Cargar los datos dos veces no los duplica.
- [x] La tarjeta se oculta sin datos o con error, y no bloquea el inicio.

## Evidencia
- API: `api/src/modules/efemerides/`, datos en `api/prisma/seed-efemerides.ts` (48, con su fuente).
- App: `app/lib/features/efemerides/`, tarjeta en `home_screen.dart`.
- Tests: `efemerides.service.spec.ts`, `test/efemerides.e2e-spec.ts` (base real) y
  `app/test/widgets/efemerides_card_test.dart`.

## Fuera por falta de una fecha segura
- Independencia de Santa Cruz en 1825: unas fuentes dicen 14 de febrero y otras 15.
- Fundación de San Javier, Concepción y San Ignacio de Velasco: solo se confirma el año.
