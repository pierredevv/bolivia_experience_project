# Estado del proyecto

**Actualizado**: 2027-01-01 · Se reescribe al cerrar cada sesión (ver `AGENTS.md`).

## Dónde estamos

- Los 17 módulos del plan están programados. El 16 (realidad aumentada) está en la rama
  `feat/modulo-16-realidad-aumentada`, con PR a `develop` pendiente de fusionar.
- PR #1 (pagos, CI, PostgreSQL), #2 (continuidad) y #3 (efemérides): fusionados en `develop`.

## Siguiente paso

1. Probar la realidad aumentada en un teléfono Android, al aire libre y cerca de la plaza 24 de
   Septiembre: que cada etiqueta caiga sobre su lugar, los permisos y volver de segundo plano.
   Si las etiquetas se corren hacia los bordes, ajustar `CameraPose.fieldOfView`.
2. Fusionar el PR y elegir entre las decisiones abiertas y `plans/polishing-backlog.md`.

## Decisiones abiertas (las toma el usuario)

- Plazo de pago de una solicitud confirmada: hoy ocupa el cupo sin límite.
- Clave de Google Maps publicada en `AndroidManifest.xml` (repo público): restringirla o cambiarla.
- Secretos de GCP: revisarlos antes de llevar algo a `main`, porque `deploy.yml` ahora sí se ejecuta.
- Vulnerabilidades críticas que reporta `npm audit` en API y web.
- Las decisiones de negocio de `AUDITORIA-2026-10-04.md` (sección 9) que sigan vigentes.

## Sin probar

- Cobros y reembolsos reales con Stripe y PayPal, la app en un teléfono (incluida la cámara y la
  brújula de la realidad aumentada), la imagen Docker y el despliegue.

## Notas

- La base local necesita una vez, desde `api/`:
  `npx prisma db push && npx prisma generate && npm run seed:efemerides && npm run seed:ar`.
- Una base PostgreSQL creada con `db push` necesita una vez:
  `npx prisma migrate resolve --applied 20270101000000_init`.
- El ajuste de la brújula (`magneticDeclination`) vale hasta 2030: después hay que recalcularlo.
- GitGuardian falla por la contraseña del PostgreSQL temporal del CI: no es un secreto real.

## Historial

`git log`, los PR y `docs/handoffs/` (detalle de los módulos 7 a 14).
