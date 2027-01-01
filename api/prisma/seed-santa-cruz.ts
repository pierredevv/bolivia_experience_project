/**
 * Idempotent seed for the Santa Cruz dataset (tmp/seed-data.json).
 *
 * - tipo "lugar"   -> Place without owner.
 * - tipo "negocio" -> User (role "empresa", approved) + Place owned by that user.
 *
 * Dry run by default (prints the plan, writes nothing). Pass --apply to write.
 *   npx ts-node prisma/seed-santa-cruz.ts            # plan only
 *   npx ts-node prisma/seed-santa-cruz.ts --apply    # insert / update
 *
 * Re-running is safe: users are upserted by email, places are matched by
 * (name, owner) and updated in place, hours are upserted per weekday, and a
 * photo is only added when the place has none.
 */
import { PrismaClient } from '@prisma/client';
import * as bcrypt from 'bcrypt';
import * as fs from 'fs';
import * as path from 'path';

type SeedRecord = {
  numero: number;
  seccion: string;
  nombre: string;
  categoria: string;
  tipo: 'negocio' | 'lugar';
  direccion: string;
  latitud: number;
  longitud: number;
  capacidad: string;
  tarifas: string;
  disponibilidad: string;
  servicios: string;
  url_foto: string | null;
  telefono: string | null;
  redes_sociales: string | null;
  descripcion_es: string | null;
  descripcion_en: string | null;
};

type Hour = { dayOfWeek: number; openTime: string | null; closeTime: string | null; isClosed: boolean };

const APPLY = process.argv.includes('--apply');
const DATA_FILE = path.resolve(
  process.argv.find((a) => a.endsWith('.json')) ?? path.join(__dirname, '..', 'tmp', 'seed-data.json'),
);
const BUSINESS_PASSWORD = process.env.SEED_BUSINESS_PASSWORD ?? 'password123';
const EMAIL_DOMAIN = 'seed-santacruz.test';
const BCRYPT_ROUNDS = 10; // same as AuthService

// Dataset "categoria" -> existing Category.slug
const CATEGORY_MAP: Record<string, string> = {
  Hoteles: 'hoteles',
  Hostales: 'hoteles',
  'Hoteles y Naturaleza': 'hoteles',
  Restaurantes: 'restaurantes',
  'Cafeterías': 'cafeterias',
  'Parques y Naturaleza': 'atracciones',
  'Cultura y Museos': 'museos',
  'Cultura y Arqueología': 'atracciones',
  'Cultura y Gastronomía': 'gastronomia',
  'Cultura y Recreación': 'atracciones',
  'Cultura y Naturaleza': 'atracciones',
};

const CATEGORY_EN: Record<string, string> = {
  Hoteles: 'hotel',
  Hostales: 'hostel',
  'Hoteles y Naturaleza': 'nature hotel',
  Restaurantes: 'restaurant',
  'Cafeterías': 'café',
  'Parques y Naturaleza': 'nature park',
  'Cultura y Museos': 'cultural site and museum',
  'Cultura y Arqueología': 'archaeological site',
  'Cultura y Gastronomía': 'cultural and food destination',
  'Cultura y Recreación': 'cultural and leisure destination',
  'Cultura y Naturaleza': 'cultural and nature destination',
};

const UNSPLASH = (id: string) => `https://images.unsplash.com/photo-${id}?w=1200`;
const PHOTO_POOL: Record<string, string[]> = {
  hotel: ['1566073771259-6a8506099945', '1542314831-068cd1dbfeeb', '1551882547-ff40c63fe5fa', '1520250497591-112f2f40a3f4'],
  hostel: ['1555854877-bab0e564b8d5'],
  restaurant: ['1517248135467-4c7edcad34c4', '1414235077428-338989a2e8c0', '1552566626-52f8b828add9', '1504674900247-0877df9cc836'],
  grill: ['1544025162-d76694265947'],
  cafe: ['1495474472287-4d71bcdd2085', '1501339847302-ac426a4a7cbb'],
  nature: ['1470770841072-f978cf4d019e', '1500530855697-b586d89ba3ee', '1441974231531-c6227db76b6e', '1432405972618-c60b0225b8f9'],
  culture: ['1566127444979-b3d2b654e3d7', '1548625149-fc4a29cf7092'],
};

function photoFor(r: SeedRecord): string {
  if (r.url_foto) return r.url_foto;
  const name = r.nombre.toLowerCase();
  let pool: string[];
  if (r.categoria === 'Hostales') pool = PHOTO_POOL.hostel;
  else if (r.categoria.startsWith('Hoteles')) pool = PHOTO_POOL.hotel;
  else if (r.categoria === 'Cafeterías') pool = PHOTO_POOL.cafe;
  else if (/parrilla|churrasquer|rodizio/.test(name)) pool = PHOTO_POOL.grill;
  else if (r.categoria === 'Restaurantes') pool = PHOTO_POOL.restaurant;
  else if (r.categoria.includes('Naturaleza')) pool = PHOTO_POOL.nature;
  else pool = PHOTO_POOL.culture;
  return UNSPLASH(pool[r.numero % pool.length]);
}

function slugify(s: string): string {
  return s
    .normalize('NFD')
    .replace(/[̀-ͯ]/g, '')
    .toLowerCase()
    .replace(/\(.*?\)/g, '')
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 40)
    .replace(/-+$/g, '');
}

// Towns outside the capital present in the dataset; more specific names first (Chochís lies in Roboré).
const TOWNS = ['Samaipata', 'Cotoca', 'Porongo', 'Chochís', 'Roboré', 'San José de Chiquitos', 'Concepción', 'Buena Vista'];

function townOf(r: SeedRecord): string {
  if (r.seccion.includes('Ciudad de Santa Cruz')) return 'Santa Cruz de la Sierra';
  const text = `${r.nombre} ${r.direccion}`;
  return TOWNS.find((t) => text.includes(t)) ?? 'Santa Cruz de la Sierra';
}

/** Bolivianos amounts found in a text ("Bs. 1.050" -> 1050). */
function amounts(text: string): number[] {
  return [...text.matchAll(/Bs\.?\s*(\d{1,3}(?:\.\d{3})+|\d+)/g)].map((m) => Number(m[1].replace(/\./g, '')));
}

const isFree = (r: SeedRecord) => /gratuit|libre/i.test(r.tarifas);

/**
 * 1..4 price level on the same scale as the existing seed.
 * Businesses use their highest listed price; places use the entrance fee
 * (first amount) or 1 when admission is free.
 */
function priceLevelOf(r: SeedRecord): number | null {
  const bs = amounts(r.tarifas);
  if (r.tipo === 'lugar' && isFree(r)) return 1;
  if (bs.length === 0) return null;
  const value = r.tipo === 'lugar' ? bs[0] : Math.max(...bs);
  const lodging = r.categoria.startsWith('Hotel') || r.categoria === 'Hostales';
  const steps = lodging ? [200, 500, 1000] : r.tipo === 'lugar' ? [20, 60, 150] : [60, 120, 200];
  return 1 + steps.filter((s) => value > s).length;
}

const DAYS: Record<string, number> = {
  domingo: 0, lunes: 1, martes: 2, 'miércoles': 3, miercoles: 3, jueves: 4, viernes: 5, 'sábado': 6, sabado: 6,
};

/** Parse "disponibilidad" into 7 PlaceHour rows (0 = Sunday, like Date.getDay()). */
function hoursOf(r: SeedRecord): Hour[] | null {
  const text = r.disponibilidad;
  if (/24\s*(\/\s*7|horas)/i.test(text)) {
    return [0, 1, 2, 3, 4, 5, 6].map((d) => ({ dayOfWeek: d, openTime: '00:00', closeTime: '23:59', isClosed: false }));
  }
  const m = text.match(/^(\S+) a (\S+) de (\d{2}:\d{2}) a (\d{2}:\d{2})(?: y de \d{2}:\d{2} a (\d{2}:\d{2}))?/i);
  if (!m) return null;
  const from = DAYS[m[1].toLowerCase()];
  const to = DAYS[m[2].toLowerCase()];
  if (from === undefined || to === undefined) return null;
  const open = m[3];
  // PlaceHour holds a single range per day: split shifts span first opening to last closing.
  let close = m[5] ?? m[4];
  if (close === '00:00') close = '23:59';
  const openDays = new Set<number>();
  for (let d = from; ; d = (d + 1) % 7) {
    openDays.add(d);
    if (d === to) break;
  }
  return [0, 1, 2, 3, 4, 5, 6].map((d) =>
    openDays.has(d)
      ? { dayOfWeek: d, openTime: open, closeTime: close, isClosed: false }
      : { dayOfWeek: d, openTime: null, closeTime: null, isClosed: true },
  );
}

const stripDot = (s: string) => s.trim().replace(/\.$/, '');

function descriptionEs(r: SeedRecord): string {
  if (r.descripcion_es) return r.descripcion_es;
  return [
    `${r.nombre} (${r.categoria.toLowerCase()}) en ${townOf(r)}.`,
    `Capacidad: ${stripDot(r.capacidad)}.`,
    `Servicios: ${stripDot(r.servicios)}.`,
    `Tarifas: ${stripDot(r.tarifas)}.`,
    `Horario: ${stripDot(r.disponibilidad)}.`,
    `Dirección: ${r.direccion}.`,
  ].join(' ');
}

function descriptionEn(r: SeedRecord): string {
  if (r.descripcion_en) return r.descripcion_en;
  const kind = CATEGORY_EN[r.categoria] ?? 'place';
  const bs = amounts(r.tarifas);
  const price = [
    r.tipo === 'lugar' && isFree(r) ? 'Free admission.' : '',
    bs.length ? `Prices from Bs ${Math.min(...bs)} to Bs ${Math.max(...bs)}.` : '',
  ]
    .filter(Boolean)
    .join(' ');
  const hours = hoursOf(r);
  const open = hours?.find((h) => !h.isClosed);
  const schedule = !hours
    ? ''
    : hours.every((h) => h.openTime === '00:00')
      ? 'Open 24/7.'
      : `Open ${hours.filter((h) => !h.isClosed).length} days a week, ${open!.openTime}–${open!.closeTime}.`;
  return [`${r.nombre}: ${kind} in ${townOf(r)}, Santa Cruz, Bolivia.`, price, schedule, `Address: ${r.direccion}.`]
    .filter(Boolean)
    .join(' ');
}

function businessEmail(r: SeedRecord): string {
  return `${slugify(r.nombre)}@${EMAIL_DOMAIN}`;
}

function placeData(r: SeedRecord, categoryId: string) {
  return {
    name: r.nombre,
    description: descriptionEs(r),
    descriptionEn: descriptionEn(r),
    address: r.direccion,
    phone: r.telefono,
    latitude: r.latitud,
    longitude: r.longitud,
    categoryId,
    city: 'santa-cruz',
    isUrban: r.seccion.includes('Ciudad de Santa Cruz'),
    isEcoFriendly: r.categoria.includes('Naturaleza'),
    isActive: true,
    priceLevel: priceLevelOf(r),
    specialFeature: stripDot(r.servicios),
    categoriaPlace: r.categoria,
  };
}

async function main() {
  const records: SeedRecord[] = JSON.parse(fs.readFileSync(DATA_FILE, 'utf8'));
  const prisma = new PrismaClient();

  try {
    const categories = await prisma.category.findMany({ select: { id: true, slug: true } });
    const catBySlug = new Map(categories.map((c) => [c.slug, c.id]));

    const missing = [...new Set(records.map((r) => r.categoria))].filter(
      (c) => !CATEGORY_MAP[c] || !catBySlug.has(CATEGORY_MAP[c]),
    );
    if (missing.length) throw new Error(`Unmapped or missing categories: ${missing.join(', ')}`);

    const emails = records.filter((r) => r.tipo === 'negocio').map(businessEmail);
    const dupes = emails.filter((e, i) => emails.indexOf(e) !== i);
    if (dupes.length) throw new Error(`Duplicate generated emails: ${dupes.join(', ')}`);

    const hashedPassword = APPLY ? await bcrypt.hash(BUSINESS_PASSWORD, BCRYPT_ROUNDS) : '';
    const summary = { usersCreated: 0, usersUpdated: 0, placesCreated: 0, placesUpdated: 0, photosAdded: 0, hoursSet: 0 };

    console.log(`${APPLY ? 'APPLY' : 'DRY RUN'} — ${records.length} records from ${DATA_FILE}\n`);

    for (const r of records) {
      const slug = CATEGORY_MAP[r.categoria];
      const data = placeData(r, catBySlug.get(slug)!);
      const hours = hoursOf(r);
      const photo = photoFor(r);

      let ownerId: string | null = null;
      let userAction = '';
      if (r.tipo === 'negocio') {
        const email = businessEmail(r);
        const existingUser = await prisma.user.findUnique({ where: { email }, select: { id: true } });
        userAction = `${existingUser ? 'update' : 'create'} user ${email}`;
        if (APPLY) {
          const user = await prisma.user.upsert({
            where: { email },
            update: { name: r.nombre, businessName: r.nombre, role: 'empresa', approvalStatus: 'approved', isActive: true },
            create: {
              email,
              name: r.nombre,
              password: hashedPassword,
              role: 'empresa',
              approvalStatus: 'approved',
              isActive: true,
              businessName: r.nombre,
              businessPhone: r.telefono,
            },
          });
          ownerId = user.id;
        } else {
          ownerId = existingUser?.id ?? null;
        }
        existingUser ? summary.usersUpdated++ : summary.usersCreated++;
      }

      const existingPlace =
        r.tipo === 'negocio' && !ownerId
          ? null
          : await prisma.place.findFirst({
              where: { name: r.nombre, ownerId },
              select: { id: true, _count: { select: { photos: true } } },
            });

      console.log(
        `#${String(r.numero).padStart(2)} ${r.tipo.padEnd(7)} ${existingPlace ? 'update' : 'create'} place "${r.nombre}"` +
          ` [${slug}, price ${data.priceLevel ?? '-'}, hours ${hours ? 'parsed' : 'none'}]` +
          (userAction ? `\n                ${userAction}` : ''),
      );
      existingPlace ? summary.placesUpdated++ : summary.placesCreated++;
      const needsPhoto = !existingPlace || existingPlace._count.photos === 0;
      if (needsPhoto) summary.photosAdded++;
      if (hours) summary.hoursSet++;

      if (!APPLY) continue;

      const place = existingPlace
        ? await prisma.place.update({ where: { id: existingPlace.id }, data: { ...data, ownerId } })
        : await prisma.place.create({ data: { ...data, ownerId } });

      if (needsPhoto) {
        await prisma.placePhoto.create({ data: { placeId: place.id, url: photo, altText: r.nombre, displayOrder: 0 } });
      }
      for (const h of hours ?? []) {
        await prisma.placeHour.upsert({
          where: { placeId_dayOfWeek: { placeId: place.id, dayOfWeek: h.dayOfWeek } },
          update: h,
          create: { ...h, placeId: place.id },
        });
      }
    }

    console.log('\nSummary:', summary);
    if (!APPLY) console.log('\nNothing was written. Re-run with --apply to insert.');
  } finally {
    await prisma.$disconnect();
  }
}

main().catch((e) => {
  console.error(e);
  process.exit(1);
});
