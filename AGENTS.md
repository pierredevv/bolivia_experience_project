# BoliviaExperience — instrucciones para agentes

Reglas que no se deducen del código. Mantener este archivo corto: el estado va en
`handoff.md`, los módulos en `plans/plan.md` y el historial en git y los PR.

Monorepo: `api/` (NestJS 10 + Prisma 5), `app/` (Flutter + Riverpod), `web/` (React + Vite).
Responder y documentar en español.

## Rutina de sesión

1. Leer `handoff.md`, `git log --oneline -10` y el estado de los PR abiertos (`gh pr list`).
2. Una tarea por sesión, en su propia rama. Nunca commitear directo en `develop` ni `main`.
3. Si es un módulo o un cambio grande, escribir antes `plans/specs/<nombre>.md` a partir de
   `plans/specs/PLANTILLA.md` y respetar el orden de `plans/plan.md`.
4. Al terminar: pruebas en verde, `plans/plan.md` y `handoff.md` al día, commit, push y PR a
   `develop`. Fusionar lo decide el usuario.

`handoff.md` se reescribe, no se acumula: estado actual, siguiente paso y decisiones abiertas
en menos de 60 líneas. No poner números de línea: caducan.

## Comprobaciones

| Parte | Comandos |
|---|---|
| API (`api/`) | `npx tsc --noEmit` · `npm test -- --maxWorkers=2` |
| API e2e (`api/`) | `npx jest --config jest-e2e.json --testTimeout=30000 --runInBand --forceExit` |
| Web (`web/`) | `npx tsc --noEmit` · `npx vitest run --maxWorkers=2` |
| App (`app/`) | `flutter analyze --no-fatal-infos` · `flutter test -j 2` |

- Los e2e **escriben en la base** de `DATABASE_URL`: apuntarla a una copia, nunca a la `dev.db` de trabajo.
- `node setup-db.js <motor>` **borra la base SQLite** y reescribe `schema.prisma` y `.env`.
- Los tests unitarios simulan Prisma: todo cambio en reservas o pagos necesita además
  `test/reservation-payment-flow.e2e-spec.ts`, que usa una base real.

## Base de datos

- `api/prisma/schema.prisma` es la única fuente. Tras editarlo: `npm run prisma:sync`. No tocar a
  mano `schema.sqlite.prisma` ni `schema.postgres.prisma`.
- Cada cambio de esquema lleva su migración en `api/prisma/migrations/` (pasos en el README).
  El CI falla si falta. El esquema debe servir para SQLite y PostgreSQL: sin enums ni arrays.

## Trampas del dominio

- El catálogo está en **bolivianos (BOB)**; Stripe y PayPal cobran en **USD**. Nunca mostrar un
  monto BOB con "US$": convertir con la tasa de la configuración pública.
- El precio de un producto sale de `unitPriceFor` (`api/src/modules/products/pricing.ts`) y de
  `Product.unitPrice` en la app; `price` puede ser 0 en experiencias.
- Una cancelación primero reembolsa en el proveedor de pago y después cambia el estado.
- Las respuestas de la API van envueltas en `{ success, data }`: en la app, leer `data`.
- Las zonas de seguridad son punto + radio, no polígonos. No mostrar un ratio de puntos por dólar.
- "Hoy" es la fecha de Bolivia (`America/La_Paz`), no la del servidor.

## Seguridad

El repositorio es **público**: no commitear claves, `.env` ni bases de datos.
