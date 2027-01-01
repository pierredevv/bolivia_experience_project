# Estado del proyecto

**Actualizado**: 2027-01-01 · Se reescribe al cerrar cada sesión (ver `AGENTS.md`).

## Dónde estamos

- Módulos 1 a 14 y 17 terminados. Faltan el 15 (Efemérides) y el 16 (Realidad aumentada).
- PR #1 (`fix/auditoria-pagos-ci-postgres` → `develop`): pagos, reembolsos, precios, sesión, CI y
  PostgreSQL. CI en verde, sin fusionar.
- Esta rama (`chore/continuidad-sesiones`) sale de la del PR #1: fusionar después de él.

## Siguiente paso

Módulo 15 — Efemérides, según `plans/plan.md`.

## Decisiones abiertas (las toma el usuario)

- Plazo de pago de una solicitud confirmada: hoy ocupa el cupo sin límite.
- Clave de Google Maps publicada en `AndroidManifest.xml` (repo público): restringirla o cambiarla.
- Secretos de GCP: revisarlos antes de llevar algo a `main`, porque `deploy.yml` ahora sí se ejecuta.
- Vulnerabilidades críticas que reporta `npm audit` en API y web.
- Las decisiones de negocio de `AUDITORIA-2026-10-04.md` (sección 9) que sigan vigentes.

## Sin probar

- Cobros y reembolsos reales con Stripe y PayPal, la app en un teléfono, la imagen Docker y el despliegue.

## Notas

- Una base PostgreSQL creada con `db push` necesita una vez:
  `npx prisma migrate resolve --applied 20270101000000_init`.
- GitGuardian falla en el PR #1 por la contraseña del PostgreSQL temporal del CI: no es un secreto real.

## Historial

`git log`, los PR y `docs/handoffs/` (detalle de los módulos 7 a 14).
