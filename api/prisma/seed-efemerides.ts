import { PrismaClient } from '@prisma/client';

const wiki = (title: string) =>
  `https://es.wikipedia.org/wiki/${encodeURIComponent(title.replace(/ /g, '_'))}`;

/**
 * Efemérides con fecha confirmada en `source`. Sin una fuente que confirme el
 * día exacto, no se agrega. `department` y `city` usan los ids de la API.
 */
export const efemerides: {
  slug: string;
  month: number;
  day: number;
  year?: number;
  title: string;
  description: string;
  department?: string;
  city?: string;
  source: string;
}[] = [
  // ── Santa Cruz ──
  { slug: 'uagrm-1880', month: 1, day: 11, year: 1880, department: 'santa-cruz', title: 'Nace la universidad pública cruceña', description: 'Se funda la Universidad de Santa Cruz, hoy Universidad Autónoma Gabriel René Moreno, que lleva el nombre del historiador y literato cruceño.', source: wiki('Universidad Autónoma Gabriel René Moreno') },
  { slug: 'fundacion-santa-cruz-1561', month: 2, day: 26, year: 1561, department: 'santa-cruz', city: 'santa-cruz', title: 'Fundación de Santa Cruz de la Sierra', description: 'El capitán español Ñuflo de Chaves funda la ciudad en la zona de Chiquitos. Después cambió varias veces de ubicación hasta llegar a la actual.', source: wiki('Santa Cruz de la Sierra') },
  { slug: 'san-jose-de-chiquitos-1697', month: 3, day: 19, year: 1697, department: 'santa-cruz', title: 'Fundación de San José de Chiquitos', description: 'Nace la misión jesuítica de San José, cerca del lugar donde estuvo la primera Santa Cruz de la Sierra.', source: wiki('San José de Chiquitos') },
  { slug: 'vallegrande-1612', month: 3, day: 30, year: 1612, department: 'santa-cruz', title: 'Fundación de Vallegrande', description: 'Se funda la ciudad por mandato del virrey del Perú, como punto de unión entre La Plata, hoy Sucre, y Santa Cruz de la Sierra.', source: wiki('Vallegrande') },
  { slug: 'escudo-cruceno-1985', month: 4, day: 23, year: 1985, department: 'santa-cruz', title: 'El escudo de la ciudad pasa a ser del departamento', description: 'Un decreto prefectural adopta para todo el departamento el escudo de armas que el rey Felipe IV concedió a la ciudad en 1636.', source: 'https://gmsantacruz.gob.bo/pdf/Escudo_Cruceno.pdf' },
  { slug: 'batalla-de-florida-1814', month: 5, day: 25, year: 1814, department: 'santa-cruz', title: 'Batalla de La Florida', description: 'Las fuerzas patriotas de Arenales, Warnes y José Manuel Mercado vencen a los realistas en la misión de Florida y aseguran la causa independentista en Santa Cruz.', source: wiki('Batalla de Florida') },
  { slug: 'samaipata-1618', month: 5, day: 30, year: 1618, department: 'santa-cruz', title: 'Fundación de Samaipata', description: 'El capitán español Pedro Lucio de Escalante funda la población cerca del fuerte de Samaipata, por disposición del virrey del Perú.', source: wiki('Samaipata') },
  { slug: 'parque-noel-kempff-1979', month: 6, day: 28, year: 1979, department: 'santa-cruz', title: 'Se crea el parque Noel Kempff Mercado', description: 'Nace como parque nacional Huanchaca. En 1988 recibió el nombre del naturalista cruceño Noel Kempff Mercado y en 2000 la Unesco lo declaró Patrimonio de la Humanidad.', source: wiki('Parque nacional Noel Kempff Mercado') },
  { slug: 'bandera-crucena-1864', month: 7, day: 24, year: 1864, department: 'santa-cruz', title: 'Día de la Bandera Cruceña', description: 'El prefecto Tristán Roca Suárez crea por decreto la bandera verde, blanca y verde del departamento.', source: 'https://gacetaoficial.santacruz.gob.bo/verpdf/ley-departamental-109' },
  { slug: 'parque-amboro-1984', month: 8, day: 16, year: 1984, department: 'santa-cruz', title: 'Amboró se convierte en parque nacional', description: 'Un decreto supremo declara parque nacional esta área protegida, que se amplió en 1991.', source: wiki('Parque nacional Amboró') },
  { slug: 'noel-kempff-1986', month: 9, day: 5, year: 1986, department: 'santa-cruz', title: 'Muere Noel Kempff Mercado', description: 'El naturalista cruceño, que impulsó el estudio y la conservación de la naturaleza en Bolivia, muere en la serranía de Caparuch. El parque nacional que lleva su nombre lo recuerda.', source: wiki('Noel Kempff Mercado') },
  { slug: 'grito-libertario-santa-cruz-1810', month: 9, day: 24, year: 1810, department: 'santa-cruz', title: 'Grito libertario de Santa Cruz', description: 'Antonio Vicente Seoane, Juan Manuel Lemoine y el coronel Antonio Suárez de Arteaga encabezan el levantamiento contra el dominio español. Es la fiesta del departamento y da nombre a la plaza principal.', source: wiki('Santa Cruz de la Sierra') },
  { slug: 'robore-1916', month: 10, day: 25, year: 1916, department: 'santa-cruz', title: 'Fundación de Roboré', description: 'Ángel Sandoval Peña funda el pueblo junto al río Roboré, en el camino entre San José de Chiquitos y Puerto Suárez.', source: wiki('Roboré') },
  { slug: 'puerto-suarez-1875', month: 11, day: 10, year: 1875, department: 'santa-cruz', title: 'Fundación de Puerto Suárez', description: 'Miguel Suárez Arana funda la población, que a principios del siglo XX fue el principal puerto fluvial de Bolivia.', source: wiki('Puerto Suárez') },
  { slug: 'batalla-de-el-pari-1816', month: 11, day: 21, year: 1816, department: 'santa-cruz', title: 'Batalla de El Pari', description: 'Cerca de Santa Cruz de la Sierra se libra una de las batallas más sangrientas de la guerra de independencia. Ese día muere el coronel Ignacio Warnes.', source: wiki('Batalla de El Pari') },
  { slug: 'montero-1912', month: 12, day: 4, year: 1912, department: 'santa-cruz', title: 'Montero recibe su nombre', description: 'Una ley da a la antigua San Ramón de la Víbora el nombre del coronel Marceliano Montero, combatiente de la independencia.', source: wiki('Montero (Bolivia)') },
  { slug: 'samaipata-unesco-1998', month: 12, day: 5, year: 1998, department: 'santa-cruz', title: 'El Fuerte de Samaipata, Patrimonio de la Humanidad', description: 'La Unesco inscribe en su lista del Patrimonio Mundial este sitio arqueológico, con su enorme roca tallada.', source: 'https://whc.unesco.org/en/list/883/documents' },

  // ── Nacionales ──
  { slug: 'estado-plurinacional', month: 1, day: 22, title: 'Día del Estado Plurinacional', description: 'Feriado nacional establecido en 2010 que recuerda la fundación del Estado Plurinacional de Bolivia.', source: 'https://www.lexivox.org/norms/BO-DS-N405.html' },
  { slug: 'dia-del-mar', month: 3, day: 23, year: 1879, title: 'Día del Mar', description: 'Bolivia recuerda a Eduardo Abaroa, que murió defendiendo el puente del Topáter, en Calama, y la pérdida de su litoral en la guerra del Pacífico.', source: wiki('Día del Mar') },
  { slug: 'revolucion-nacional-1952', month: 4, day: 9, year: 1952, title: 'Revolución Nacional', description: 'Comienza la revolución que llevó al gobierno al Movimiento Nacionalista Revolucionario, con Víctor Paz Estenssoro y Hernán Siles Zuazo.', source: wiki('Revolución boliviana de 1952') },
  { slug: 'dia-de-la-madre', month: 5, day: 27, year: 1812, title: 'Día de la Madre en Bolivia', description: 'Recuerda a las Heroínas de la Coronilla, las mujeres de Cochabamba que se enfrentaron a las tropas realistas de José Manuel de Goyeneche.', source: wiki('Heroínas de la Coronilla') },
  { slug: 'fin-guerra-del-chaco-1935', month: 6, day: 12, year: 1935, title: 'Protocolo de paz de la guerra del Chaco', description: 'Bolivia y Paraguay firman en Buenos Aires el protocolo que puso fin a tres años de combates en el Chaco Boreal.', source: wiki('Guerra del Chaco') },
  { slug: 'ano-nuevo-andino', month: 6, day: 21, title: 'Año Nuevo Andino Amazónico', description: 'Los pueblos andinos reciben un nuevo ciclo agrícola con el solsticio de invierno.', source: wiki('Año Nuevo Andino Amazónico') },
  { slug: 'independencia-1825', month: 8, day: 6, year: 1825, title: 'Independencia de Bolivia', description: 'Un congreso reunido en Chuquisaca, hoy Sucre, proclama la independencia del país.', source: wiki('Acta de Independencia de Bolivia') },
  { slug: 'dia-de-la-bandera', month: 8, day: 17, year: 1825, title: 'Día de la Bandera', description: 'La Asamblea que fundó Bolivia crea la primera bandera nacional, once días después de la independencia. El diseño actual es posterior.', source: 'https://correodelsur.com/ecos/20210815/secretos-de-la-bandera.html' },
  { slug: 'retorno-democracia-1982', month: 10, day: 10, year: 1982, title: 'Regreso a la democracia', description: 'Hernán Siles Zuazo asume la presidencia y termina el periodo de gobiernos militares.', source: wiki('Hernán Siles Zuazo') },
  { slug: 'batalla-de-aroma-1810', month: 11, day: 14, year: 1810, title: 'Batalla de Aroma', description: 'Las tropas cochabambinas vencen a los realistas a orillas del río Aroma, en el altiplano.', source: wiki('Batalla de Aroma') },
  { slug: 'batalla-de-ingavi-1841', month: 11, day: 18, year: 1841, title: 'Batalla de Ingavi', description: 'El ejército de José Ballivián derrota cerca de Viacha a las tropas peruanas de Agustín Gamarra y consolida la independencia del país.', source: wiki('Himno Nacional de Bolivia') },
  { slug: 'himno-nacional-1845', month: 11, day: 18, year: 1845, title: 'Estreno del Himno Nacional', description: 'El himno, con música de Leopoldo Benedetto Vincenti, suena por primera vez frente al Palacio de Gobierno de La Paz.', source: wiki('Himno Nacional de Bolivia') },
  { slug: 'batalla-de-ayacucho-1824', month: 12, day: 9, year: 1824, title: 'Batalla de Ayacucho', description: 'La victoria patriota en Perú elimina al principal ejército realista de Sudamérica y abre el camino a la independencia de Bolivia.', source: wiki('Batalla de Ayacucho') },

  // ── Otros departamentos ──
  { slug: 'refundacion-cochabamba-1574', month: 1, day: 1, year: 1574, department: 'cochabamba', city: 'cochabamba', title: 'Segunda fundación de Cochabamba', description: 'Sebastián Barba de Padilla vuelve a fundar la ciudad en la actual plaza 14 de Septiembre.', source: wiki('Cochabamba') },
  { slug: 'alasitas', month: 1, day: 24, department: 'la-paz', title: 'Comienza la feria de las Alasitas', description: 'La Paz abre la feria de las miniaturas dedicada al Ekeko, el dios de la abundancia. Sus recorridos rituales son Patrimonio Inmaterial de la Humanidad.', source: wiki('Alasitas') },
  { slug: 'rebelion-de-oruro-1781', month: 2, day: 10, year: 1781, department: 'oruro', title: 'Rebelión de Oruro', description: 'La villa se levanta contra las autoridades coloniales. Es la fiesta del departamento.', source: wiki('Oruro') },
  { slug: 'el-alto-1985', month: 3, day: 6, year: 1985, department: 'la-paz', city: 'el-alto', title: 'Nace la ciudad de El Alto', description: 'El Congreso Nacional sanciona la ley que crea El Alto.', source: wiki('El Alto') },
  { slug: 'batalla-de-la-tablada-1817', month: 4, day: 15, year: 1817, department: 'tarija', title: 'Batalla de La Tablada', description: 'Las fuerzas patriotas vencen a los realistas cerca de la ciudad de Tarija. Es la fiesta del departamento.', source: wiki('Batalla de La Tablada de Tolomosa') },
  { slug: 'carnaval-de-oruro-2001', month: 5, day: 18, year: 2001, department: 'oruro', title: 'El Carnaval de Oruro, obra maestra de la humanidad', description: 'La Unesco lo proclama Obra Maestra del Patrimonio Oral e Intangible de la Humanidad.', source: wiki('Carnaval de Oruro') },
  { slug: 'primer-grito-libertario-1809', month: 5, day: 25, year: 1809, department: 'chuquisaca', title: 'Primer Grito Libertario', description: 'Chuquisaca, hoy Sucre, se levanta contra las autoridades coloniales. Es la fiesta del departamento.', source: wiki('Revolución de Chuquisaca') },
  { slug: 'fundacion-tarija-1574', month: 7, day: 4, year: 1574, department: 'tarija', city: 'tarija', title: 'Fundación de Tarija', description: 'El capitán Luis de Fuentes y Vargas funda la villa de San Bernardo por orden del virrey Francisco de Toledo.', source: wiki('Tarija') },
  { slug: 'revolucion-de-la-paz-1809', month: 7, day: 16, year: 1809, department: 'la-paz', title: 'Revolución de La Paz', description: 'Los revolucionarios paceños se levantan durante la procesión de la Virgen del Carmen. Es la fiesta del departamento.', source: wiki('Revolución de La Paz') },
  { slug: 'revolucion-de-cochabamba-1810', month: 9, day: 14, year: 1810, department: 'cochabamba', title: 'Revolución de Cochabamba', description: 'Cochabamba se suma a los levantamientos contra el dominio español. Es la fiesta del departamento.', source: 'https://www.lostiempos.com/node/546429' },
  { slug: 'creacion-de-pando-1938', month: 9, day: 24, year: 1938, department: 'pando', title: 'Creación del departamento de Pando', description: 'Nace el departamento más joven de Bolivia, en el norte amazónico.', source: 'https://eju.tv/?p=4670511' },
  { slug: 'fundacion-sucre-1538', month: 9, day: 29, year: 1538, department: 'chuquisaca', city: 'sucre', title: 'Fundación de Sucre', description: 'Fecha aceptada de la fundación española de la ciudad, que antes se llamó La Plata, Charcas y Chuquisaca.', source: wiki('Sucre') },
  { slug: 'fundacion-la-paz-1548', month: 10, day: 20, year: 1548, department: 'la-paz', city: 'la-paz', title: 'Fundación de La Paz', description: 'Alonso de Mendoza funda la ciudad de Nuestra Señora de La Paz.', source: wiki('La Paz') },
  { slug: 'fundacion-oruro-1606', month: 11, day: 1, year: 1606, department: 'oruro', city: 'oruro', title: 'Fundación de Oruro', description: 'Manuel de Castro y Padilla funda la Villa de San Felipe de Austria como centro minero de plata.', source: wiki('Oruro') },
  { slug: 'batalla-de-suipacha-1810', month: 11, day: 7, year: 1810, department: 'potosi', title: 'Batalla de Suipacha', description: 'El ejército patriota vence a los realistas cerca de Tupiza.', source: wiki('Batalla de Suipacha') },
  { slug: 'revolucion-de-potosi-1810', month: 11, day: 10, year: 1810, department: 'potosi', title: 'Revolución de Potosí', description: 'El pueblo toma la plaza y apresa al gobernador Francisco de Paula Sanz. Es la fiesta del departamento.', source: wiki('Potosí') },
  { slug: 'creacion-del-beni-1842', month: 11, day: 18, year: 1842, department: 'beni', title: 'Creación del departamento del Beni', description: 'El presidente José Ballivián crea el departamento en el primer aniversario de la batalla de Ingavi.', source: 'https://correodelsur.com/politica/20261118/presidente-paz-asiste-a-los-actos-protocolares-por-el-184-aniversario-de-beni.html' },
  { slug: 'ichapekene-piesta-2012', month: 12, day: 5, year: 2012, department: 'beni', title: 'La Ichapekene Piesta, Patrimonio de la Humanidad', description: 'La Unesco reconoce la gran fiesta de San Ignacio de Moxos como Patrimonio Cultural Inmaterial.', source: wiki('Ichapekene Piesta') },
];

/** Crea o actualiza las efemérides sin tocar el resto de la base. */
export async function seedEfemerides(prisma: PrismaClient): Promise<number> {
  for (const { slug, ...rest } of efemerides) {
    const data = { year: null, department: null, city: null, ...rest };
    await prisma.efemeride.upsert({
      where: { slug },
      create: { slug, ...data },
      update: data,
    });
  }
  return efemerides.length;
}

if (require.main === module) {
  const prisma = new PrismaClient();
  seedEfemerides(prisma)
    .then((n) => console.log(`${n} efemérides cargadas`))
    .catch((e) => {
      console.error(e);
      process.exitCode = 1;
    })
    .finally(() => prisma.$disconnect());
}
