import { PrismaClient } from '@prisma/client';

/**
 * Contenido inicial de realidad aumentada. Cada texto dice solo lo que confirma
 * su `source`. `place` es el nombre en el catálogo: si existe, queda enlazado.
 */
export const arPlaces: {
  id: string;
  place?: string;
  title: string;
  description: string;
  latitude: number;
  longitude: number;
  source: string;
}[] = [
  {
    id: 'ar-plaza-24-de-septiembre',
    place: 'Plaza 24 de Septiembre',
    title: 'Plaza 24 de Septiembre',
    description:
      'La plaza principal fue uno de los primeros espacios trazados en la ciudad. Se llamó Plaza de Armas y después Plaza de la Concordia. Su nombre actual recuerda el levantamiento independentista de 1810. En ella está la estatua de Ignacio Warnes.',
    latitude: -17.7835192,
    longitude: -63.1821095,
    source: 'https://es.wikipedia.org/wiki/Plaza_24_de_Septiembre',
  },
  {
    id: 'ar-catedral-san-lorenzo',
    place: 'Catedral Metropolitana Basílica Menor de San Lorenzo',
    title: 'Catedral de San Lorenzo',
    description:
      'El templo actual, de estilo ecléctico, sustituyó al anterior por iniciativa del gobierno en 1838. Lo proyectó el arquitecto francés Felipe Bertrés y se consagró en 1915. Tiene bóvedas de madera pintadas, y su altar mayor conserva plata labrada de la misión jesuítica de San Pedro de Moxos.',
    latitude: -17.7841718,
    longitude: -63.1817672,
    source:
      'https://es.wikipedia.org/wiki/Catedral_bas%C3%ADlica_de_San_Lorenzo_(Santa_Cruz_de_la_Sierra)',
  },
  {
    id: 'ar-santuario-de-cotoca',
    place: 'Santuario de la Purísima Concepción de Cotoca',
    title: 'Santuario de Cotoca',
    description:
      'El pueblo nació alrededor de este templo, bendecido el 15 de diciembre de 1799 en el lugar donde, según la tradición, se encontró la imagen de la Virgen dentro de un árbol. Su fiesta es el 8 de diciembre y reúne a peregrinos de todo el país.',
    latitude: -17.7547654,
    longitude: -62.9967239,
    source: 'https://es.wikipedia.org/wiki/Cotoca',
  },
  {
    id: 'ar-lomas-de-arena',
    place: 'Parque Municipal Lomas de Arena',
    title: 'Lomas de Arena',
    description:
      'Estas dunas, de hasta 12 metros de altura, son área protegida desde 1989. El parque también resguarda restos arqueológicos del pueblo chané y cientos de especies de aves.',
    latitude: -17.9405216,
    longitude: -63.1600785,
    source: 'https://es.wikipedia.org/wiki/Parque_regional_Lomas_de_Arena',
  },
  {
    id: 'ar-fuerte-de-samaipata',
    title: 'El Fuerte de Samaipata',
    description:
      'Este centro ceremonial precolombino, de origen chané, está a 1950 metros de altitud. Su roca tallada es considerada la más grande del mundo. La Unesco lo declaró Patrimonio de la Humanidad en 1998.',
    latitude: -18.178356,
    longitude: -63.818989,
    source: 'https://es.wikipedia.org/wiki/Fuerte_de_Samaipata',
  },
];

/** Agrega los puntos que falten. No toca los que ya existen: los edita el equipo admin. */
export async function seedArPlaces(prisma: PrismaClient): Promise<number> {
  let created = 0;
  for (const { place: name, ...data } of arPlaces) {
    if (await prisma.arPlace.findUnique({ where: { id: data.id } })) continue;
    const place = name
      ? await prisma.place.findFirst({ where: { name }, select: { id: true } })
      : null;
    await prisma.arPlace.create({ data: { ...data, placeId: place?.id } });
    created++;
  }
  return created;
}

if (require.main === module) {
  const prisma = new PrismaClient();
  seedArPlaces(prisma)
    .then((n) => console.log(`${n} puntos de realidad aumentada agregados`))
    .catch((e) => {
      console.error(e);
      process.exitCode = 1;
    })
    .finally(() => prisma.$disconnect());
}
