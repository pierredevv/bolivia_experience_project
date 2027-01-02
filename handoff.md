# Estado del proyecto

**Actualizado**: 2027-01-02 · Se reescribe al cerrar cada sesión (ver `AGENTS.md`).

## Dónde estamos

- Los 17 módulos del plan están programados.
- Hay cuatro PR abiertos a `develop`, independientes entre sí. Se probaron juntos y se unen sin conflictos:
  - Módulo 16, realidad aumentada: `feat/modulo-16-realidad-aumentada`.
  - Clave de Google Maps fuera del código: `fix/clave-google-maps`.
  - Dependencias vulnerables (NestJS 11, Vite 6, React Router 7): `fix/vulnerabilidades-dependencias`.
  - Plazo de 24 h para pagar una solicitud confirmada: `feat/plazo-pago-solicitudes`.

## Siguiente paso

1. Revocar la clave vieja de Google Maps (sigue en el historial de git) y poner la nueva en
   `app/android/local.properties` (ver README).
2. Probar la realidad aumentada en un teléfono Android, al aire libre y cerca de la plaza 24 de
   Septiembre. Si las etiquetas se corren hacia los bordes, ajustar `CameraPose.fieldOfView`.

## Bloqueado

- **No fusionar a `main`** hasta que el usuario revise los secretos de GCP: `deploy.yml` despliega
  en cada push a `main`. Hoy el repositorio no tiene ningún secreto configurado y fallaría. Harán falta
  `GCP_PROJECT_ID`, `GCP_SA_KEY`, `DATABASE_URL`, `JWT_SECRET` y `CORS_ORIGIN`.

## Decisiones abiertas (las toma el usuario)

De `AUDITORIA-2026-10-04.md` (sección 9), contrastadas con el código el 2027-01-02:

- Comisión única (hoy 10 %, editable en el panel) o distinta por tipo de servicio.
- Reclamos: el pago se libera solo a las 48 h de completar, aunque haya un reclamo abierto.
- Antifraude: no hay evidencia del servicio ni registro de aceptación de los términos.
- Contracargos: el webhook los ignora; falta definir quién los asume, la tarifa y el umbral KYC.
- Producto sin política de cancelación: hoy reembolsa 0 % y no se avisa al cliente.
- Puntos: 1 por cada boliviano de la reserva; confirmar si es el valor definitivo.

Detectada en esta sesión:

- `serviceDateTime` toma la hora de la reserva como UTC: al cancelar, el reembolso se calcula como
  si faltaran 4 horas menos. Corregirlo cambia cuánto se devuelve.

## Sin probar

- Cobros y reembolsos reales con Stripe y PayPal, la app en un teléfono (incluida la cámara y la
  brújula de la realidad aumentada), la imagen Docker y el despliegue.

## Notas

- Tras fusionar: `npm ci` en `api/` y `web/`, y una vez desde `api/`:
  `npx prisma db push && npx prisma generate && npm run seed:efemerides && npm run seed:ar`.
- Una base PostgreSQL creada con `db push` necesita una vez:
  `npx prisma migrate resolve --applied 20270101000000_init`.
- No usar `npm audit fix` a ciegas en `api/`: llegó a bajar `@nestjs/common` a una versión vulnerable.
- El ajuste de la brújula (`magneticDeclination`) vale hasta 2030: después hay que recalcularlo.

## Historial

`git log`, los PR y `docs/handoffs/` (detalle de los módulos 7 a 14).
