# Módulo 16 — Realidad aumentada

**Estado**: terminado (2027-01-01), sin probar en un teléfono

## Objetivo
El turista apunta la cámara a su alrededor y ve, sobre la imagen, qué lugares históricos tiene
delante y a qué distancia. Al tocar uno, lee su historia.

## Alcance
- Incluye: modelo `ArPlace`, consulta pública por cercanía, CRUD y página en el panel admin,
  pantalla de cámara en la app y contenido inicial con fuente.
- No incluye: reconocimiento de imagen, modelos 3D, iOS (el repo no tiene proyecto iOS), traducción
  ni asistente de IA para redactar.

## Evaluación del plugin (enero de 2027)
| Opción | Resultado |
|---|---|
| `ar_flutter` (el del plan) | No existe en pub.dev |
| `ar_flutter_plugin`, `_2`, `_engine`, `arcore_flutter_plugin` | Declaran Dart `<3.0.0`; última versión entre 2022 y marzo de 2025 |
| `arkit_plugin` | Mantenido, pero solo iOS |
| `ar_location_view` | Mantenido, pero exige `geolocator` 14 (usamos 10) |
| **`camera` + `flutter_rotation_sensor`** | **Elegida**: mantenidos, sin ARCore. El sensor queda en 0.3: la 0.4 choca con `firebase_messaging` 14 |

## Decisiones
- **RA por ubicación**, no por imagen: GPS, brújula e inclinación dicen qué hay delante. Sirve en
  teléfonos sin ARCore, y cargar un lugar es escribir un texto, no entrenar un reconocedor.
- **Norte verdadero**: la brújula de Android da el norte magnético, que en Santa Cruz se desvía 13,7°.
  La app lo corrige con un ajuste del modelo WMM 2025 para Bolivia (error < 0,2°, válido hasta 2030).
- **Ubicación propia o la del lugar**: sin coordenadas propias, el punto usa las de su `Place` y lo
  sigue si se mueve. Un lugar desactivado oculta sus puntos.
- **`source` es obligatorio**: no se publica un dato histórico sin decir de dónde sale.
- **Muy cerca no hay flecha**: a menos de 15 m, o del error del GPS, el rumbo es ruido. El punto pasa
  a "Estás aquí" en la lista.
- **Sin cámara o sin brújula la pantalla sigue sirviendo**: queda la lista por cercanía.
- **La imagen no sale del teléfono** y no se piden el micrófono ni el
  almacenamiento, que el plugin agrega por defecto.
- **Ángulo de visión supuesto (67°)**: el plugin no lo informa. Es el de una cámara principal común.
- El contenido inicial se carga con `npm run seed:ar`, que **no pisa** lo que editó el equipo admin.

## Criterios de aceptación
- [x] Cerca de la plaza 24 de Septiembre la API devuelve la plaza y la catedral, la más cercana primero.
- [x] Un punto sin coordenadas usa las de su lugar; sin lugar ni coordenadas responde 400.
- [x] Solo un admin puede crear, editar o borrar; un punto inactivo no llega a la app.
- [x] Un objeto al frente sale en el centro, a la derecha sale a la derecha y detrás no sale.
- [x] La declinación calculada coincide con WMM 2025 en seis puntos del país.
- [x] Sin permiso de ubicación, sin cámara, sin brújula, sin puntos o con error, la pantalla lo explica.
- [x] El APK compila, no pide micrófono ni almacenamiento y se instala sin cámara.
- [x] Cargar los datos dos veces no duplica ni pisa cambios.

## Evidencia
- API: `api/src/modules/ar-places/`, datos en `api/prisma/seed-ar-places.ts` (5, con su fuente).
- Panel: `web/src/pages/admin/ArPlaces.tsx`, en `/admin-panel/ar-places`.
- App: `app/lib/features/ar/`, acceso desde Explorar.
- Tests: `ar-places.service.spec.ts`, `test/ar-places.e2e-spec.ts` (base real),
  `ArPlaces.test.tsx`, `ar_geometry_test.dart` y `ar_screen_test.dart`.

## Sin probar
En un teléfono: la precisión de las etiquetas al aire libre, los permisos y volver de segundo plano.
