import { PrismaClient } from '@prisma/client';
import * as bcrypt from 'bcrypt';
import { seedEfemerides } from './seed-efemerides';
import { seedArPlaces } from './seed-ar-places';

const prisma = new PrismaClient();

// Detect database provider from schema
const isSQLite = process.env.DATABASE_URL?.includes('file:');

async function main() {
  console.log(`Starting seed... (database: ${isSQLite ? 'SQLite' : 'PostgreSQL'})`);

  // Clean existing data (order matters for foreign keys)
await prisma.chatMessage.deleteMany();                                    
  await prisma.chatConversation.deleteMany();                               
await prisma.reservation.deleteMany();                                   
  await prisma.payment.deleteMany();
  await prisma.supportTicketMessage.deleteMany();
  await prisma.supportTicket.deleteMany();
  await prisma.referralUse.deleteMany();
  await prisma.referral.deleteMany();
  await prisma.refreshToken.deleteMany();
  await prisma.tripItem.deleteMany();
  await prisma.tripDay.deleteMany();
  await prisma.trip.deleteMany();
  await prisma.notification.deleteMany();
  await prisma.travelerPhotoLike.deleteMany();
  await prisma.travelerPhoto.deleteMany();
  await prisma.searchHistory.deleteMany();
  await prisma.reviewReply.deleteMany();
  await prisma.review.deleteMany();
  await prisma.favorite.deleteMany();
  await prisma.promotion.deleteMany();
  await prisma.placePhoto.deleteMany();
  await prisma.placeHour.deleteMany();
  await prisma.place.deleteMany();
  await prisma.event.deleteMany();
  await prisma.safetyZone.deleteMany();
  await prisma.category.deleteMany();
  await prisma.userBadge.deleteMany();
  await prisma.badge.deleteMany();
  await prisma.travelTip.deleteMany();
  await prisma.user.deleteMany();
  console.log('Cleaned existing data');

  const hashedPassword = await bcrypt.hash('password123', 10);

  // â”€â”€ Users â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€
  const admin = await prisma.user.create({
    data: {
      email: 'admin@boliviaexperience.com',
      name: 'Administrador',
      password: hashedPassword,
      role: 'admin',
      language: 'es',
    },
  });

  const empresaUser = await prisma.user.create({
    data: {
      email: 'empresa@boliviaexperience.com',
      name: 'Carlos Mendoza',
      password: hashedPassword,
      role: 'empresa',
      language: 'es',
      businessName: 'Mendoza Tours & Experiencias',
    },
  });

  const usuario1 = await prisma.user.create({
    data: {
      email: 'maria@gmail.com',
      name: 'MarÃ­a GarcÃ­a',
      password: hashedPassword,
      role: 'usuario',
      language: 'es',
      country: 'Bolivia',
      photoUrl:
        'https://images.unsplash.com/photo-1494790108377-be9c29b29330?w=200',
    },
  });

  const usuario2 = await prisma.user.create({
    data: {
      email: 'juan@gmail.com',
      name: 'Juan LÃ³pez',
      password: hashedPassword,
      role: 'usuario',
      language: 'es',
      country: 'Argentina',
      photoUrl:
        'https://images.unsplash.com/photo-1500648767791-00dcc994a43e?w=200',
    },
  });

  const usuario3 = await prisma.user.create({
    data: {
      email: 'ana@gmail.com',
      name: 'Ana Morales',
      password: hashedPassword,
      role: 'usuario',
      language: 'es',
      country: 'PerÃº',
      photoUrl:
        'https://images.unsplash.com/photo-1438761681033-6461ffad8d80?w=200',
    },
  });

  console.log('Created 5 users');

  // â”€â”€ Categories â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€
  const cats = [
    { name: 'Restaurantes', nameEn: 'Restaurants', icon: 'restaurant', slug: 'restaurantes', description: 'Lugares para comer en Santa Cruz', displayOrder: 1 },
    { name: 'Hoteles', nameEn: 'Hotels', icon: 'hotel', slug: 'hoteles', description: 'Alojamiento y hospedaje', displayOrder: 2 },
    { name: 'Bares y Vida Nocturna', nameEn: 'Bars & Nightlife', icon: 'nightlife', slug: 'bares', description: 'Bares, discotecas y vida nocturna', displayOrder: 3 },
    { name: 'CafeterÃ­as', nameEn: 'CafÃ©s', icon: 'coffee', slug: 'cafeterias', description: 'CafÃ©s y reposterÃ­a', displayOrder: 4 },
    { name: 'Atracciones TurÃ­sticas', nameEn: 'Tourist Attractions', icon: 'landscape', slug: 'atracciones', description: 'Sitios turÃ­sticos imperdibles', displayOrder: 5 },
    { name: 'Parques y Naturaleza', nameEn: 'Parks & Nature', icon: 'park', slug: 'parques', description: 'Parques, plazas y Ã¡reas verdes', displayOrder: 6 },
    { name: 'Museos y GalerÃ­as', nameEn: 'Museums & Galleries', icon: 'museum', slug: 'museos', description: 'Espacios culturales y artÃ­sticos', displayOrder: 7 },
    { name: 'Centros Comerciales', nameEn: 'Shopping Centers', icon: 'shopping_bag', slug: 'centros-comerciales', description: 'Malls y centros de compras', displayOrder: 8 },
    { name: 'Deportes y RecreaciÃ³n', nameEn: 'Sports & Recreation', icon: 'sports_soccer', slug: 'deportes', description: 'Actividades deportivas y recreativas', displayOrder: 9 },
    { name: 'GastronomÃ­a Local', nameEn: 'Local Cuisine', icon: 'restaurant_menu', slug: 'gastronomia', description: 'Comida tÃ­pica cruceÃ±a', displayOrder: 10 },
    // Tipos de cocina (categorÃ­as "ocultas" con prefijo cocina-*). Los grids pÃºblicos las filtran.
    { name: 'Cocina Boliviana', nameEn: 'Bolivian Cuisine', icon: 'restaurant_menu', slug: 'cocina-boliviana', description: 'Platos tÃ­picos bolivianos y cruceÃ±os', displayOrder: 11 },
    { name: 'Cocina Internacional', nameEn: 'International Cuisine', icon: 'public', slug: 'cocina-internacional', description: 'Sabores del mundo en Santa Cruz', displayOrder: 12 },
    { name: 'Comida RÃ¡pida', nameEn: 'Fast Food', icon: 'fastfood', slug: 'cocina-comida-rapida', description: 'Hamburguesas, pollos y comida al paso', displayOrder: 13 },
    { name: 'Vegetariana y Vegana', nameEn: 'Vegetarian & Vegan', icon: 'eco', slug: 'cocina-vegetariana-vegana', description: 'Opciones saludables sin carne', displayOrder: 14 },
    { name: 'Parrilla', nameEn: 'Grill', icon: 'outdoor_grill', slug: 'cocina-parrilla', description: 'Asados y carnes a la parrilla', displayOrder: 15 },
    { name: 'Mariscos', nameEn: 'Seafood', icon: 'set_meal', slug: 'cocina-mariscos', description: 'Pescados y mariscos frescos', displayOrder: 16 },
    { name: 'CafeterÃ­a', nameEn: 'Coffee Shop', icon: 'local_cafe', slug: 'cocina-cafeteria', description: 'CafÃ©s, desayunos y reposterÃ­a', displayOrder: 17 },
    { name: 'Postres y ReposterÃ­a', nameEn: 'Desserts & Bakery', icon: 'cake', slug: 'cocina-postres', description: 'Dulces y reposterÃ­a artesanal', displayOrder: 18 },
  ];

  const categories = await Promise.all(
    cats.map((c) => prisma.category.create({ data: c })),
  );
  console.log(`Created ${categories.length} categories`);

  // �"?"? Travel Tips (M14) �"?"?�"?�"?�"?�"?�"?�"?�"?�"?�"?�"?�"?�"?�"?�"?�"?�"?�"?�"?�"?�"?�"?�"?�"?�"?�"?�"?�"?�"?�"?�"?�"?�"?�"?�"?�"?�"?�"?�"?�"?�"?�"?�"?�"?�"?�"?�"?�"?�"?�"?�"?�
  const tipsDefs = [
    { text: 'Usa taxis con app (InDrive/Uber) para tarifas fijas; evita taxis sin identificación de noche.', category: 'transporte', categoryEn: 'Transport', city: 'santa-cruz', icon: 'directions_car' },
    { text: 'El micro urbano cuesta Bs 2,50; lleva cambio exacto ya que muchos cobradores no tienen vuelto.', category: 'transporte', categoryEn: 'Transport', city: 'santa-cruz', icon: 'directions_bus' },
    { text: 'El aeropuerto Viru Viru está a 14 km del centro: el taxi autorizado cuesta ~Bs 80 y tarda 25 min.', category: 'transporte', categoryEn: 'Transport', city: 'santa-cruz', icon: 'flight' },
    { text: 'En el centro, guarda el celular al cruzar las avenidas; circula por el Primer Anillo bien iluminado.', category: 'seguridad', categoryEn: 'Safety', city: 'santa-cruz', icon: 'shield' },
    { text: 'No exhibas joyas ni efectivo en mercados; usa el bolsillo interior y omite fotos ostentosas.', category: 'seguridad', categoryEn: 'Safety', city: 'santa-cruz', icon: 'lock' },
    { text: 'Guarda una copia digital de tu pasaporte en la nube por si lo pierdes.', category: 'seguridad', categoryEn: 'Safety', city: 'santa-cruz', icon: 'cloud' },
    { text: 'Las salteñas se comen antes de las 10:00; la mejor calificación local incluye el limón al servir.', category: 'gastronomia', categoryEn: 'Food', city: 'santa-cruz', icon: 'restaurant' },
    { text: 'Prueba el majadito con lomo al horno en el Mercado Los Pozos: porción generosa por Bs 25.', category: 'gastronomia', categoryEn: 'Food', city: 'santa-cruz', icon: 'ramen_dining' },
    { text: 'El helado de copa en La Pacena o el "fresquito con", clásico cruceño, se disfruta a mediodía.', category: 'gastronomia', categoryEn: 'Food', city: 'santa-cruz', icon: 'icecream' },
    { text: 'La sidra y el cuñape son el acompañamiento típico; pídelo en el desayuno del Mercado Abasto.', category: 'gastronomia', categoryEn: 'Food', city: 'santa-cruz', icon: 'bakery_dining' },
    { text: 'Visita el centro: Catedral, Plaza 24 de Septiembre y la casa de la Cultura en una mañana caminando.', category: 'cultura', categoryEn: 'Culture', city: 'santa-cruz', icon: 'account_balance' },
    { text: 'El Museo de Historia Regional tiene entrada libre los domingos; pide el recorrido guiado en español.', category: 'cultura', categoryEn: 'Culture', city: 'santa-cruz', icon: 'museum' },
    { text: 'Los domingos la Tacuaral cierra al tráfico: paseo familiar con ferias de artesanía y antojos.', category: 'cultura', categoryEn: 'Culture', city: 'santa-cruz', icon: 'celebration' },
    { text: 'La tapiz ecuatoriana y el mateo son artesanías locales; compra en la Feria de la Siberia, no en la calle.', category: 'cultura', categoryEn: 'Culture', city: 'santa-cruz', icon: 'handshake' },
    { text: 'En temporada de lluvias (nov–mar) las calles del centro se inundan: usa zapatos impermeables.', category: 'seguridad', categoryEn: 'Safety', city: 'santa-cruz', icon: 'water_drop' },
    { text: 'El carnaval cruceño es de altura; hidrátate y evita el alcohol en camino (hay controles de alcoholemia).', category: 'seguridad', categoryEn: 'Safety', city: 'santa-cruz', icon: 'local_bar' },
    { text: 'Para ir al Fuerte de Samaipata el mejor transporte es el micro desde el Terminal Bimodal (Bs 20).', category: 'transporte', categoryEn: 'Transport', city: 'santa-cruz', icon: 'fort' },
    { text: 'En el Parque Urbano renta bicicleta y recorre el circuito de 4 km al amanecer, antes del calor.', category: 'cultura', categoryEn: 'Culture', city: 'santa-cruz', icon: 'directions_bike' },
    { text: 'El Pilón y el camba-cheese acompañan la merienda; el costo promedio por persona es Bs 15–20.', category: 'gastronomia', categoryEn: 'Food', city: 'santa-cruz', icon: 'lunch_dining' },
    { text: 'Verifica tus reservas y pagos en la app: los escaneos QR en zonas turísticas previenen estafas.', category: 'seguridad', categoryEn: 'Safety', city: 'santa-cruz', icon: 'qr_code_scanner' },
  ];
  const travelTips = await Promise.all(
    tipsDefs.map((t) => prisma.travelTip.create({ data: t })),
  );
  console.log(`Created ${travelTips.length} travel tips`);

  console.log(`Created ${await seedEfemerides(prisma)} efemerides`);

  const [catRestaurantes, catHoteles, catBares, catCafes, catAtracciones, catParques, catMuseos, catComercios, catDeportes, catGastro] = categories;

  // â”€â”€ Places â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€
  const placesData = [
    {
      name: 'La Casa del Camba',
      description: 'Restaurante emblemático de comida cruceña. Majadito, saice, anticuchos y parrilla en un ambiente criollo de larga tradición.',
      descriptionEn: 'Iconic restaurant serving traditional Santa Cruz cuisine: majadito, saice, anticuchos and grill in a long-standing Creole setting.',
      address: 'Av. Cristóbal de Mendoza 1365, Santa Cruz de la Sierra',
      phone: '+59176003877',
      website: 'http://www.casadelcamba.com/',
      latitude: -17.7700383,
      longitude: -63.1737512,
      ratingAvg: 4.3,
      ratingCount: 7578,
      categoryId: catRestaurantes.id,
      ownerId: empresaUser.id,
      isFeatured: true,
      isActive: true,
      isUrban: true,
      priceLevel: 2,
      priceUpdatedAt: new Date(),
      priceProposedBy: empresaUser.id,
      cuisineType: 'Boliviana',
    },
    {
      name: 'El Aljibe Comida Típica',
      description: 'Cocina boliviana de amplia tradición en el centro. Plato regional, parrilla y almuerzo ejecutivo.',
      descriptionEn: 'Long-established Bolivian kitchen in the city centre. Regional dishes, grill and set lunch.',
      address: 'C. Potosí, Santa Cruz de la Sierra',
      phone: '+59170288881',
      website: 'http://www.elaljibecomidatipica.com/',
      latitude: -17.7853386,
      longitude: -63.1770911,
      ratingAvg: 4.5,
      ratingCount: 2506,
      categoryId: catRestaurantes.id,
      ownerId: empresaUser.id,
      isFeatured: true,
      isActive: true,
      isUrban: true,
      priceLevel: 2,
      priceUpdatedAt: new Date(),
      priceProposedBy: empresaUser.id,
      cuisineType: 'Boliviana',
    },
    {
      name: 'Hotel Cortez',
      description: 'Hotel cénico en el centro histórico de Santa Cruz. Habitaciones amplias, restaurante y servicio ejecutivo.',
      descriptionEn: 'Centrally located hotel in Santa Cruz’s historic core. Spacious rooms, restaurant and executive service.',
      address: 'Av. Cristóbal De Mendoza 280, Santa Cruz de la Sierra',
      phone: '+59133331234',
      website: 'https://www.hotelcortez.com/',
      latitude: -17.7712516,
      longitude: -63.1839981,
      ratingAvg: 4.7,
      ratingCount: 2693,
      categoryId: catHoteles.id,
      ownerId: empresaUser.id,
      isFeatured: true,
      isActive: true,
      isUrban: true,
      priceLevel: 4,
      priceUpdatedAt: new Date(),
      priceProposedBy: empresaUser.id,
    },
    {
      name: 'Parque Municipal Lomas de Arena',
      description: 'Parque regional de dunas y bosque seco al sureste de la ciudad. Senderos, miradores y actividades al aire libre.',
      descriptionEn: 'Regional park of sand dunes and dry forest south-east of the city. Trails, viewpoints and outdoor activities.',
      address: 'Santa Cruz de la Sierra',
      phone: '+59176037748',
      website: null,
      latitude: -17.9405216,
      longitude: -63.1600785,
      ratingAvg: 4.4,
      ratingCount: 997,
      categoryId: catParques.id,
      ownerId: null,
      isFeatured: true,
      isActive: true,
      isUrban: true,
      priceLevel: 1,
      priceUpdatedAt: new Date(),
      priceProposedBy: empresaUser.id,
    },
    {
      name: 'Museo de Historia Natural Noel Kempff',
      description: 'Museo de historia natural con colecciones de fauna y flora de las tierras bajas bolivianas.',
      descriptionEn: 'Natural history museum with collections of the fauna and flora of the Bolivian lowlands.',
      address: 'Av. Irala 565, Santa Cruz de la Sierra',
      phone: '+59173127005',
      website: 'http://museonoelkempff.org/museo/',
      latitude: -17.7926828,
      longitude: -63.1818692,
      ratingAvg: 4.4,
      ratingCount: 481,
      categoryId: catMuseos.id,
      ownerId: null,
      isFeatured: true,
      isActive: true,
      isUrban: true,
      priceLevel: 1,
      priceUpdatedAt: new Date(),
      priceProposedBy: empresaUser.id,
    },
    {
      name: 'Pekelicious Cafetería - Pastelería',
      description: 'Cafetería y pastelería con repostería artesanal, tortas a medida y café de especialidad.',
      descriptionEn: 'Café and bakery offering artisan pastries, custom cakes and speciality coffee.',
      address: 'Edificio Malibú Friendly, Hugo Wast 13, Santa Cruz de la Sierra',
      phone: '+59170999837',
      website: null,
      latitude: -17.7663733,
      longitude: -63.1929851,
      ratingAvg: 4.8,
      ratingCount: 547,
      categoryId: catCafes.id,
      ownerId: empresaUser.id,
      isFeatured: true,
      isActive: true,
      isUrban: true,
      priceLevel: 2,
      priceUpdatedAt: new Date(),
      priceProposedBy: empresaUser.id,
    },
    {
      name: 'Beer Station',
      description: 'Cervecería de barrio con amplia carta de cervezas artesanales y comida para compartir.',
      descriptionEn: 'Neighbourhood taproom with a wide range of craft beers and sharing plates.',
      address: 'C. 7 Oeste, Santa Cruz de la Sierra',
      phone: '+59169880010',
      website: 'http://beerstationbolivia.com/',
      latitude: -17.7667598,
      longitude: -63.1957113,
      ratingAvg: 4.9,
      ratingCount: 1539,
      categoryId: catBares.id,
      ownerId: empresaUser.id,
      isActive: true,
      isUrban: true,
      priceLevel: 3,
      priceUpdatedAt: new Date(),
      priceProposedBy: empresaUser.id,
    },
    {
      name: 'Comida Típica Suarez',
      description: 'Cocina cruceña de casa: majadito, locro, pique macho y almuerzos populares.',
      descriptionEn: 'Home-style Santa Cruz cooking: majadito, locro, pique macho and popular set lunches.',
      address: 'C. Tao 152, Santa Cruz de la Sierra',
      phone: '+59133330816',
      website: 'https://www.facebook.com/comidatipicasuarez/',
      latitude: -17.7753914,
      longitude: -63.1720989,
      ratingAvg: 4,
      ratingCount: 1125,
      categoryId: catGastro.id,
      ownerId: empresaUser.id,
      isFeatured: true,
      isActive: true,
      isUrban: true,
      priceLevel: 2,
      priceUpdatedAt: new Date(),
      priceProposedBy: empresaUser.id,
      cuisineType: 'Boliviana',
    },
    {
      name: 'Ventura Mall',
      description: 'Principal centro comercial de la ciudad, con tiendas, restaurantes, cine y servicios.',
      descriptionEn: 'The city’s main shopping centre, with retail, dining, cinema and services.',
      address: 'Av. San Martín esquina, Santa Cruz de la Sierra',
      phone: '+59133432021',
      website: 'http://www.venturamall.bo/',
      latitude: -17.7545595,
      longitude: -63.1991301,
      ratingAvg: 4.6,
      ratingCount: 28174,
      categoryId: catComercios.id,
      ownerId: null,
      isActive: true,
      isUrban: true,
      // priceLevel: null — intentionally left null for "price not verified" badge testing
    },
    {
      name: 'Estadio Ramón Tahuichi Aguilera',
      description: 'Estadio de fútbol del Club Blooming y sede de grandes encuentros del fútbol cruceño.',
      descriptionEn: 'Football stadium of Club Blooming and venue for major Santa Cruz matches.',
      address: 'Soliz de Olguín, Santa Cruz de la Sierra',
      phone: '+59175603240',
      website: null,
      latitude: -17.796078,
      longitude: -63.1838305,
      ratingAvg: 4.2,
      ratingCount: 5585,
      categoryId: catDeportes.id,
      ownerId: null,
      isActive: true,
      isUrban: true,
      // priceLevel: null — intentionally left null for "price not verified" badge testing
    },
    {
      name: 'Círculo Aeronáutico',
      description: 'Club aeronáutico con pista en el aeropuerto El Trompillo. Vuelos recreativos y actividades de aviación.',
      descriptionEn: 'Aeronautical club with a runway at El Trompillo airport. Recreational flights and aviation activities.',
      address: 'Av. El Trompillo esquina, Santa Cruz de la Sierra',
      phone: '+59168923523',
      website: 'https://www.facebook.com/circuloaeronauticosc',
      latitude: -17.7983113,
      longitude: -63.1768276,
      ratingAvg: 4.1,
      ratingCount: 174,
      categoryId: catDeportes.id,
      ownerId: empresaUser.id,
      isActive: true,
      isUrban: true,
      // priceLevel: null — intentionally left null for "price not verified" badge testing
    },
    {
      name: 'Cristo Redentor',
      description: 'Monumento de pie sobre la Av. Monseñor Rivero, uno de los miradores más visitados de Santa Cruz.',
      descriptionEn: 'Standing monument on Avenida Monseñor Rivero, one of the most visited viewpoints in Santa Cruz.',
      address: 'Av. Monseñor Rivero, Santa Cruz de la Sierra',
      phone: null,
      website: null,
      latitude: -17.7704785,
      longitude: -63.1825119,
      ratingAvg: 4.6,
      ratingCount: 7044,
      categoryId: catAtracciones.id,
      ownerId: null,
      isFeatured: true,
      isActive: true,
      isUrban: true,
      // priceLevel: null — intentionally left null for "price not verified" badge testing
    },
    {
      name: 'Plaza 24 de Septiembre',
      description: 'Plaza principal de Santa Cruz, rodeada de la Catedral, la Casa de Cultura y cafés del casco histórico.',
      descriptionEn: 'Main square of Santa Cruz, framed by the Cathedral, the Cultural Centre and cafés of the old town.',
      address: 'Ayacucho, Santa Cruz de la Sierra',
      phone: null,
      website: null,
      latitude: -17.7835192,
      longitude: -63.1821095,
      ratingAvg: 4.6,
      ratingCount: 8082,
      categoryId: catParques.id,
      ownerId: null,
      isFeatured: true,
      isActive: true,
      isUrban: true,
      priceLevel: 1,
      priceUpdatedAt: new Date(),
      priceProposedBy: empresaUser.id,
    },
    {
      name: 'Los Tajibos, Santa Cruz de la Sierra',
      description: 'Hotel de referencia en Equipetrol, con piscina, restaurante, spa y amplios jardines.',
      descriptionEn: 'Landmark hotel in Equipetrol with pool, restaurant, spa and extensive gardens.',
      address: 'Los Tajibos 455, Santa Cruz de la Sierra',
      phone: '+59133421000',
      website: 'https://www.marriott.com/en-us/hotels/vvitx-los-tajibos-santa-cruz-de-la-sierra-a-tribute-portfolio-hotel/overview/',
      latitude: -17.7646671,
      longitude: -63.1964922,
      ratingAvg: 4.6,
      ratingCount: 5882,
      categoryId: catHoteles.id,
      ownerId: empresaUser.id,
      isFeatured: true,
      isActive: true,
      isUrban: true,
      priceLevel: 4,
      priceUpdatedAt: new Date(),
      priceProposedBy: empresaUser.id,
    },
    {
      name: 'Hotel Camino Real',
      description: 'Hotel clásico sobre la Av. San Martín con restaurante, bar y salones para eventos.',
      descriptionEn: 'Classic hotel on Avenida San Martín with restaurant, bar and event halls.',
      address: 'Av. San Martín & C. K, Santa Cruz de la Sierra',
      phone: '+59175570609',
      website: 'http://www.caminoreal.com.bo/hotel-santa-cruz/',
      latitude: -17.7562575,
      longitude: -63.1988603,
      ratingAvg: 4.6,
      ratingCount: 4013,
      categoryId: catHoteles.id,
      ownerId: empresaUser.id,
      isActive: true,
      isUrban: true,
      priceLevel: 4,
      priceUpdatedAt: new Date(),
      priceProposedBy: empresaUser.id,
    },
    {
      name: 'Marriott Santa Cruz de la Sierra Hotel',
      description: 'Hotel internacional en el cuarto anillo, con centro de negocios, piscina y restaurantes.',
      descriptionEn: 'International hotel on the fourth ring road with business centre, pool and restaurants.',
      address: '4to Anillo entre Radial 23 y Av. Las Ramblas, Santa Cruz de la Sierra',
      phone: '+59133424848',
      website: 'https://www.marriott.com/en-us/hotels/vvimc-marriott-santa-cruz-de-la-sierra-hotel/overview/',
      latitude: -17.761405,
      longitude: -63.2024068,
      ratingAvg: 4.6,
      ratingCount: 2690,
      categoryId: catHoteles.id,
      ownerId: empresaUser.id,
      isFeatured: true,
      isActive: true,
      isUrban: true,
      priceLevel: 4,
      priceUpdatedAt: new Date(),
      priceProposedBy: empresaUser.id,
    },
    {
      name: 'Yotau All Suites Hotel',
      description: 'Hotel de suites en el centro con desayuno incluido, gimnasio y servicio de mayordomía.',
      descriptionEn: 'All-suites hotel downtown with breakfast, gym and concierge service.',
      address: 'Av. San Martín 7, Santa Cruz de la Sierra',
      phone: '+59133122050',
      website: 'http://www.yotau.com.bo/',
      latitude: -17.7714492,
      longitude: -63.191435,
      ratingAvg: 4.3,
      ratingCount: 1457,
      categoryId: catHoteles.id,
      ownerId: empresaUser.id,
      isFeatured: true,
      isActive: true,
      isUrban: true,
      priceLevel: 4,
      priceUpdatedAt: new Date(),
      priceProposedBy: empresaUser.id,
    },
    {
      name: 'Hotel Terranova Suites',
      description: 'Suites amplias junto al séptimo anillo, con piscina, restaurante y estacionamiento.',
      descriptionEn: 'Spacious suites near the seventh ring road with pool, restaurant and parking.',
      address: 'Av. Cristo Redentor 400 m al oeste sobre el 7mo anillo, Santa Cruz de la Sierra',
      phone: '+59133425900',
      website: 'http://www.hotelterranova.com.bo/',
      latitude: -17.7218473,
      longitude: -63.1736231,
      ratingAvg: 4.2,
      ratingCount: 992,
      categoryId: catHoteles.id,
      ownerId: empresaUser.id,
      isActive: true,
      isUrban: true,
      priceLevel: 3,
      priceUpdatedAt: new Date(),
      priceProposedBy: empresaUser.id,
    },
    {
      name: 'Hampton by Hilton Santa Cruz/Equipetrol',
      description: 'Hotel de negocios en Equipetrol con desayuno incluido y acceso al centro comercial cercano.',
      descriptionEn: 'Business hotel in Equipetrol with complimentary breakfast and easy access to the adjacent mall.',
      address: 'Calle E Equipetrol, Av. Esq, Santa Cruz de la Sierra',
      phone: '+59133434010',
      website: 'https://www.hilton.com/en/hotels/srzeqhx-hampton-santa-cruz-equipetrol-bolivia/',
      latitude: -17.760923,
      longitude: -63.198019,
      ratingAvg: 4.5,
      ratingCount: 862,
      categoryId: catHoteles.id,
      ownerId: empresaUser.id,
      isActive: true,
      isUrban: true,
      priceLevel: 3,
      priceUpdatedAt: new Date(),
      priceProposedBy: empresaUser.id,
    },
    {
      name: 'Swissotel Santa Cruz de la Sierra',
      description: 'Hotel de cinco estrellas con spa, piscina climatizada y varias opciones de restauración.',
      descriptionEn: 'Five-star hotel with spa, heated pool and several dining options.',
      address: 'Canal Isuto, Santa Cruz de la Sierra',
      phone: '+59133611200',
      website: 'https://all.accor.com/hotel/B5I9/index.es.shtml',
      latitude: -17.7459852,
      longitude: -63.195595,
      ratingAvg: 4.6,
      ratingCount: 573,
      categoryId: catHoteles.id,
      ownerId: empresaUser.id,
      isFeatured: true,
      isActive: true,
      isUrban: true,
      priceLevel: 4,
      priceUpdatedAt: new Date(),
      priceProposedBy: empresaUser.id,
    },
    {
      name: 'Hotel Novotel SCZ',
      description: 'Hotel contemporáneo en el centro con restaurante, gimnasio y salas de reuniones.',
      descriptionEn: 'Contemporary downtown hotel with restaurant, gym and meeting rooms.',
      address: 'Av. Roca y Coronado 901, Santa Cruz de la Sierra',
      phone: '+59176691119',
      website: 'https://all.accor.com/hotel/A1J5/index.es.shtml',
      latitude: -17.7855669,
      longitude: -63.2130967,
      ratingAvg: 4.5,
      ratingCount: 561,
      categoryId: catHoteles.id,
      ownerId: empresaUser.id,
      isActive: true,
      isUrban: true,
      priceLevel: 4,
      priceUpdatedAt: new Date(),
      priceProposedBy: empresaUser.id,
    },
    {
      name: 'ibis Santa Cruz de la Sierra',
      description: 'Hotel de diseño sobre la Av. Cristóbal de Mendoza, económico y bien comunicado.',
      descriptionEn: 'Design-led, good-value hotel on Avenida Cristóbal de Mendoza with easy transport links.',
      address: 'Av. Cristóbal De Mendoza, Santa Cruz de la Sierra',
      phone: '+59169000028',
      website: 'https://all.accor.com/hotel/A151/index.es.shtml',
      latitude: -17.7724783,
      longitude: -63.1906254,
      ratingAvg: 4.5,
      ratingCount: 386,
      categoryId: catHoteles.id,
      ownerId: empresaUser.id,
      isFeatured: true,
      isActive: true,
      isUrban: true,
      priceLevel: 2,
      priceUpdatedAt: new Date(),
      priceProposedBy: empresaUser.id,
    },
    {
      name: 'Cosmopolitano Hotel Boutique',
      description: 'Hotel boutique en el casco histórico, con cafetería, repostería y estilo contemporáneo.',
      descriptionEn: 'Boutique hotel in the historic centre with café, bakery and contemporary styling.',
      address: 'Pari 70, Santa Cruz de la Sierra',
      phone: '+59175010995',
      website: 'http://www.cosmopolitano.com.bo/',
      latitude: -17.7870976,
      longitude: -63.1819789,
      ratingAvg: 4.6,
      ratingCount: 364,
      categoryId: catHoteles.id,
      ownerId: empresaUser.id,
      isFeatured: true,
      isActive: true,
      isUrban: true,
      priceLevel: 3,
      priceUpdatedAt: new Date(),
      priceProposedBy: empresaUser.id,
    },
    {
      name: 'Alfonsina Hotel Boutique by Inboccalupo',
      description: 'Hotel boutique con terraza, restaurante y desayuno cruceño en Equipetrol.',
      descriptionEn: 'Boutique hotel with terrace, restaurant and Santa Cruz-style breakfast in Equipetrol.',
      address: 'Alfonsina Storni 12, Santa Cruz de la Sierra',
      phone: '+59133355605',
      website: 'http://www.alfonsina.bo/',
      latitude: -17.7669992,
      longitude: -63.1924226,
      ratingAvg: 4.7,
      ratingCount: 288,
      categoryId: catHoteles.id,
      ownerId: empresaUser.id,
      isActive: true,
      isUrban: true,
      priceLevel: 3,
      priceUpdatedAt: new Date(),
      priceProposedBy: empresaUser.id,
    },
    {
      name: 'Chalet la Suisse',
      description: 'Restaurante europeo de larga tradición en Equipetrol, especializado en fondue y carnes.',
      descriptionEn: 'Long-established European restaurant in Equipetrol, known for fondue and grilled meats.',
      address: 'C. los Gomeros 98, Santa Cruz de la Sierra',
      phone: '+59170441133',
      website: 'http://chaletlasuisse.com/santacruz/',
      latitude: -17.7647613,
      longitude: -63.2004892,
      ratingAvg: 4.7,
      ratingCount: 1972,
      categoryId: catRestaurantes.id,
      ownerId: empresaUser.id,
      isFeatured: true,
      isActive: true,
      isUrban: true,
      priceLevel: 3,
      priceUpdatedAt: new Date(),
      priceProposedBy: empresaUser.id,
      cuisineType: 'Europea',
    },
    {
      name: 'Bravissimo',
      description: 'Trattoria italiana en el centro con pastas, pizzas al horno y carta de vinos.',
      descriptionEn: 'Downtown Italian trattoria with pastas, wood-fired pizzas and a wine list.',
      address: 'Cañada Strongest 46, Santa Cruz de la Sierra',
      phone: '+59133345013',
      website: null,
      latitude: -17.7727249,
      longitude: -63.1828247,
      ratingAvg: 4.6,
      ratingCount: 1193,
      categoryId: catRestaurantes.id,
      ownerId: empresaUser.id,
      isActive: true,
      isUrban: true,
      priceLevel: 3,
      priceUpdatedAt: new Date(),
      priceProposedBy: empresaUser.id,
      cuisineType: 'Italiana',
    },
    {
      name: 'Aviator',
      description: 'Restaurante de ambiente aeronáutico con alitas, hamburguesas y parrilla.',
      descriptionEn: 'Aviation-themed restaurant serving wings, burgers and grill dishes.',
      address: 'Dr. Leonardo Nava, Santa Cruz de la Sierra',
      phone: '+59175552233',
      website: null,
      latitude: -17.7612,
      longitude: -63.1980234,
      ratingAvg: 4.5,
      ratingCount: 2144,
      categoryId: catRestaurantes.id,
      ownerId: empresaUser.id,
      isActive: true,
      isUrban: true,
      priceLevel: 2,
      priceUpdatedAt: new Date(),
      priceProposedBy: empresaUser.id,
      cuisineType: 'Parrilla',
    },
    {
      name: 'Mangarosa Brasserie',
      description: 'Brasserie de fusión en la Av. San Martín con cocina de autor, coctelería y brunch.',
      descriptionEn: 'Fusion brasserie on Avenida San Martín with chef-led cooking, cocktails and brunch.',
      address: 'Av. San Martín, Santa Cruz de la Sierra',
      phone: '+59175093165',
      website: null,
      latitude: -17.7574332,
      longitude: -63.1996284,
      ratingAvg: 4.7,
      ratingCount: 394,
      categoryId: catRestaurantes.id,
      ownerId: empresaUser.id,
      isFeatured: true,
      isActive: true,
      isUrban: true,
      priceLevel: 3,
      priceUpdatedAt: new Date(),
      priceProposedBy: empresaUser.id,
      cuisineType: 'Fusión',
    },
    {
      name: 'Restaurante MATONI',
      description: 'Cocina italiana de cocina al momento en el centro, con pasta fresca y menú del día.',
      descriptionEn: 'Freshly made Italian cooking downtown, with handmade pasta and a daily menu.',
      address: 'Murillo 185, Santa Cruz de la Sierra',
      phone: null,
      website: 'https://instagram.com/matonipp',
      latitude: -17.7816643,
      longitude: -63.1796696,
      ratingAvg: 4.9,
      ratingCount: 248,
      categoryId: catRestaurantes.id,
      ownerId: empresaUser.id,
      isFeatured: true,
      isActive: true,
      isUrban: true,
      priceLevel: 3,
      priceUpdatedAt: new Date(),
      priceProposedBy: empresaUser.id,
      cuisineType: 'Italiana',
    },
    {
      name: 'ROKANI el Bosque',
      description: 'Restaurante de cocina latina contemporánea en una casona con jardín, ideal para cenar.',
      descriptionEn: 'Contemporary Latin cuisine in a garden townhouse, a popular dinner destination.',
      address: 'Av. Marcelo Terceros Bánzer 400, Santa Cruz de la Sierra',
      phone: '+59177611400',
      website: null,
      latitude: -17.7608222,
      longitude: -63.1919746,
      ratingAvg: 4.7,
      ratingCount: 265,
      categoryId: catRestaurantes.id,
      ownerId: empresaUser.id,
      isActive: true,
      isUrban: true,
      priceLevel: 3,
      priceUpdatedAt: new Date(),
      priceProposedBy: empresaUser.id,
      cuisineType: 'Fusión',
    },
    {
      name: 'Restaurante Mar y Fuego',
      description: 'Parrilla y cocina de mar en la zona norte, con cortes a la brasa y mariscos.',
      descriptionEn: 'Grill and seafood in the northern part of the city, with flame-grilled cuts and shellfish.',
      address: 'Av. Mutualista, Santa Cruz de la Sierra',
      phone: '+59175273966',
      website: null,
      latitude: -17.7668443,
      longitude: -63.1626662,
      ratingAvg: 4.4,
      ratingCount: 414,
      categoryId: catRestaurantes.id,
      ownerId: empresaUser.id,
      isActive: true,
      isUrban: true,
      priceLevel: 3,
      priceUpdatedAt: new Date(),
      priceProposedBy: empresaUser.id,
      cuisineType: 'Mariscos',
    },
    {
      name: 'La Tabla Boulevard',
      description: 'Parrilla sobre la Av. San Martín con carnes a la parrilla, entrada y ambiente informal.',
      descriptionEn: 'Grill on Avenida San Martín serving barbecue, starters and a casual atmosphere.',
      address: 'Av. San Martín esquina, Santa Cruz de la Sierra',
      phone: '+59177347091',
      website: null,
      latitude: -17.7660568,
      longitude: -63.1947354,
      ratingAvg: 4.4,
      ratingCount: 404,
      categoryId: catRestaurantes.id,
      ownerId: empresaUser.id,
      isActive: true,
      isUrban: true,
      priceLevel: 3,
      priceUpdatedAt: new Date(),
      priceProposedBy: empresaUser.id,
      cuisineType: 'Parrilla',
    },
    {
      name: 'Restaurant La Jatata',
      description: 'Cocina familiar cruceña con porciones generosas y precios accesibles.',
      descriptionEn: 'Family Santa Cruz kitchen with generous portions and friendly prices.',
      address: 'Rurrenabaque 3405, Santa Cruz de la Sierra',
      phone: '+59170828232',
      website: null,
      latitude: -17.7527684,
      longitude: -63.1658275,
      ratingAvg: 4.3,
      ratingCount: 368,
      categoryId: catRestaurantes.id,
      ownerId: empresaUser.id,
      isActive: true,
      isUrban: true,
      priceLevel: 2,
      priceUpdatedAt: new Date(),
      priceProposedBy: empresaUser.id,
      cuisineType: 'Boliviana',
    },
    {
      name: 'Regiones Bolivia',
      description: 'Restaurante de fusión con música en vivo, cocina de distintas regiones del país.',
      descriptionEn: 'Fusion restaurant with live music and dishes from Bolivia’s different regions.',
      address: 'Santa Cruz de la Sierra',
      phone: '+59162242200',
      website: null,
      latitude: -17.7530731,
      longitude: -63.1996184,
      ratingAvg: 4.8,
      ratingCount: 271,
      categoryId: catRestaurantes.id,
      ownerId: empresaUser.id,
      isFeatured: true,
      isActive: true,
      isUrban: true,
      priceLevel: 3,
      priceUpdatedAt: new Date(),
      priceProposedBy: empresaUser.id,
      cuisineType: 'Fusión',
    },
    {
      name: 'El Bosque De Las Hadas',
      description: 'Restaurante con terraza y jardín en el casco antiguo, ideal para almuerzos y cenas.',
      descriptionEn: 'Restaurant with terrace and garden in the old town, suited to lunch and dinner.',
      address: 'Calle Cochabamba 675, Gral Saavedra, Santa Cruz de la Sierra',
      phone: '+59178364647',
      website: 'https://www.facebook.com/ELBOSQUEDEHADASSC/',
      latitude: -17.7899368,
      longitude: -63.1772018,
      ratingAvg: 4.6,
      ratingCount: 939,
      categoryId: catRestaurantes.id,
      ownerId: empresaUser.id,
      isActive: true,
      isUrban: true,
      priceLevel: 2,
      priceUpdatedAt: new Date(),
      priceProposedBy: empresaUser.id,
      cuisineType: 'Boliviana',
    },
    {
      name: 'Bodegon Porteño',
      description: 'Cocina argentina con carnes, empanadas y parrilla en un ambiente de bodega.',
      descriptionEn: 'Argentine kitchen with meats, empanadas and grill in a wine-cellar setting.',
      address: 'Hugo Wast 45, Santa Cruz de la Sierra',
      phone: '+59175361477',
      website: null,
      latitude: -17.7663226,
      longitude: -63.1928032,
      ratingAvg: 4.8,
      ratingCount: 41,
      categoryId: catRestaurantes.id,
      ownerId: empresaUser.id,
      isActive: true,
      isUrban: true,
      priceLevel: 3,
      priceUpdatedAt: new Date(),
      priceProposedBy: empresaUser.id,
      cuisineType: 'Argentina',
    },
    {
      name: 'Eustaquio Restaurant',
      description: 'Comida de campo cruceña con platos tradicionales y porciones abundantes.',
      descriptionEn: 'Santa Cruz country cooking with traditional dishes and hearty portions.',
      address: 'Sirionó 3090, Santa Cruz de la Sierra',
      phone: '+59177371888',
      website: null,
      latitude: -17.7893667,
      longitude: -63.2102686,
      ratingAvg: 4.8,
      ratingCount: 13,
      categoryId: catRestaurantes.id,
      ownerId: empresaUser.id,
      isActive: true,
      isUrban: true,
      priceLevel: 1,
      priceUpdatedAt: new Date(),
      priceProposedBy: empresaUser.id,
      cuisineType: 'Boliviana',
    },
    {
      name: 'La Petilla',
      description: 'Cocina cruceña clásica en pleno centro, referente para saice, majadito y pique.',
      descriptionEn: 'Classic Santa Cruz cooking in the heart of the city, a reference for saice, majadito and pique.',
      address: 'Santa Cruz de la Sierra',
      phone: '+59160940299',
      website: null,
      latitude: -17.7799103,
      longitude: -63.171239,
      ratingAvg: 4,
      ratingCount: 934,
      categoryId: catGastro.id,
      ownerId: empresaUser.id,
      isActive: true,
      isUrban: true,
      priceLevel: 2,
      priceUpdatedAt: new Date(),
      priceProposedBy: empresaUser.id,
      cuisineType: 'Boliviana',
    },
    {
      name: 'Botanica Restaurant',
      description: 'Cocina de fusión con producto local y menú de temporada en la Av. San Martín.',
      descriptionEn: 'Fusion cooking using local produce, with a seasonal menu on Avenida San Martín.',
      address: 'Av. San Martín 1010, Santa Cruz de la Sierra',
      phone: '+59177313999',
      website: 'https://www.instagram.com/botanica.bo/',
      latitude: -17.7624296,
      longitude: -63.1971587,
      ratingAvg: 4.5,
      ratingCount: 544,
      categoryId: catGastro.id,
      ownerId: empresaUser.id,
      isFeatured: true,
      isActive: true,
      isUrban: true,
      priceLevel: 3,
      priceUpdatedAt: new Date(),
      priceProposedBy: empresaUser.id,
      cuisineType: 'Fusión',
    },
    {
      name: 'Patio Del Majau',
      description: 'Patio comedor con cocina tradicional y platos de la tierra en la zona de la Mutualista.',
      descriptionEn: 'Courtyard eatery serving traditional cooking and regional dishes near Mutualista.',
      address: 'Av. Mutualista, Santa Cruz de la Sierra',
      phone: '+59175303641',
      website: null,
      latitude: -17.7701389,
      longitude: -63.1666526,
      ratingAvg: 4.1,
      ratingCount: 503,
      categoryId: catGastro.id,
      ownerId: empresaUser.id,
      isActive: true,
      isUrban: true,
      priceLevel: 2,
      priceUpdatedAt: new Date(),
      priceProposedBy: empresaUser.id,
      cuisineType: 'Boliviana',
    },
    {
      name: 'El patio de la brocheta',
      description: 'Brochetas y parrilla al aire libre en el sur de la ciudad, con terraza amplia.',
      descriptionEn: 'Skewers and open-air grill in the south of the city, with a large terrace.',
      address: 'Calle 1 5110, Santa Cruz de la Sierra',
      phone: '+59171383888',
      website: null,
      latitude: -17.8489131,
      longitude: -63.1845695,
      ratingAvg: 4.5,
      ratingCount: 201,
      categoryId: catGastro.id,
      ownerId: empresaUser.id,
      isActive: true,
      isUrban: true,
      priceLevel: 2,
      priceUpdatedAt: new Date(),
      priceProposedBy: empresaUser.id,
      cuisineType: 'Parrilla',
    },
    {
      name: 'La Esquina del Silpancho',
      description: 'Silpancho y otros clásicos cruceños servidos al paso a precios populares.',
      descriptionEn: 'Silpancho and other Santa Cruz classics served quick and at popular prices.',
      address: 'Santa Cruz de la Sierra',
      phone: '+59170489603',
      website: null,
      latitude: -17.7525584,
      longitude: -63.1958526,
      ratingAvg: 4.5,
      ratingCount: 88,
      categoryId: catGastro.id,
      ownerId: empresaUser.id,
      isActive: true,
      isUrban: true,
      priceLevel: 1,
      priceUpdatedAt: new Date(),
      priceProposedBy: empresaUser.id,
      cuisineType: 'Boliviana',
    },
    {
      name: 'Irish Pub',
      description: 'Pub irlandés frente a la Plaza 24 de Septiembre, con cervezas, alitas y ambiente nocturno.',
      descriptionEn: 'Irish pub facing Plaza 24 de Septiembre, serving beer, wings and late-night atmosphere.',
      address: '24 de Septiembre, Santa Cruz de la Sierra',
      phone: '+59133338118',
      website: null,
      latitude: -17.7830735,
      longitude: -63.1815583,
      ratingAvg: 4.4,
      ratingCount: 2525,
      categoryId: catBares.id,
      ownerId: empresaUser.id,
      isFeatured: true,
      isActive: true,
      isUrban: true,
      priceLevel: 3,
      priceUpdatedAt: new Date(),
      priceProposedBy: empresaUser.id,
    },
    {
      name: 'SBC - Los Cusis',
      description: 'Gastropub en Los Cusis con cerveza propia, hamburguesas y comida de autor.',
      descriptionEn: 'Gastropub in Los Cusis with house beer, burgers and creative food.',
      address: 'Av. Los Cusis 157, Santa Cruz de la Sierra',
      phone: '+59177300500',
      website: 'https://sbc.com.bo/',
      latitude: -17.7655625,
      longitude: -63.1703125,
      ratingAvg: 4.6,
      ratingCount: 2293,
      categoryId: catBares.id,
      ownerId: empresaUser.id,
      isFeatured: true,
      isActive: true,
      isUrban: true,
      priceLevel: 3,
      priceUpdatedAt: new Date(),
      priceProposedBy: empresaUser.id,
    },
    {
      name: 'DUDA POP PUB',
      description: 'Pub en el casco histórico con tragos, música y terraza sobre la Calle Florida.',
      descriptionEn: 'Old-town pub with cocktails, music and a terrace onto Calle Florida.',
      address: 'C. Florida 228, Santa Cruz de la Sierra',
      phone: '+59177600655',
      website: 'https://www.facebook.com/dudapub/',
      latitude: -17.7818235,
      longitude: -63.1843338,
      ratingAvg: 4.3,
      ratingCount: 1283,
      categoryId: catBares.id,
      ownerId: empresaUser.id,
      isActive: true,
      isUrban: true,
      priceLevel: 2,
      priceUpdatedAt: new Date(),
      priceProposedBy: empresaUser.id,
    },
    {
      name: 'Patio Madera - Urbari',
      description: 'Cervecería artesanal con patio amplio, comida para compartir y música en vivo.',
      descriptionEn: 'Craft brewery with a large courtyard, sharing food and live music.',
      address: 'Av. Barrientos, Santa Cruz de la Sierra',
      phone: '+59169168252',
      website: 'http://www.cervezamadera.com/',
      latitude: -17.7928249,
      longitude: -63.1963995,
      ratingAvg: 4.5,
      ratingCount: 1106,
      categoryId: catBares.id,
      ownerId: empresaUser.id,
      isFeatured: true,
      isActive: true,
      isUrban: true,
      priceLevel: 3,
      priceUpdatedAt: new Date(),
      priceProposedBy: empresaUser.id,
    },
    {
      name: 'Moes Bar SCZ',
      description: 'Bar de anillo con cócteles, cerveza y cocina de pub junto al Ventura Mall.',
      descriptionEn: 'Ring-road bar serving cocktails, beer and pub food next to Ventura Mall.',
      address: '4to Anillo, Blvd. Ventura Mall, Santa Cruz de la Sierra',
      phone: '+59167875679',
      website: null,
      latitude: -17.7526603,
      longitude: -63.1944583,
      ratingAvg: 4.3,
      ratingCount: 532,
      categoryId: catBares.id,
      ownerId: empresaUser.id,
      isActive: true,
      isUrban: true,
      priceLevel: 3,
      priceUpdatedAt: new Date(),
      priceProposedBy: empresaUser.id,
    },
    {
      name: 'Bonita Brunch & Bar',
      description: 'Brunch, café de especialidad y coctelería en Equipetrol, abierto todo el día.',
      descriptionEn: 'Brunch, speciality coffee and cocktails in Equipetrol, open all day.',
      address: 'Los Pinos 3, Santa Cruz de la Sierra',
      phone: '+59175688887',
      website: 'https://bonitasirari.aforo.click/',
      latitude: -17.7657218,
      longitude: -63.2011361,
      ratingAvg: 4.5,
      ratingCount: 384,
      categoryId: catBares.id,
      ownerId: empresaUser.id,
      isActive: true,
      isUrban: true,
      priceLevel: 3,
      priceUpdatedAt: new Date(),
      priceProposedBy: empresaUser.id,
    },
    {
      name: 'Camaleón Resto Bar',
      description: 'Resto bar cénico con pizza, tragos y ambiente animado en el centro.',
      descriptionEn: 'Central resto bar serving pizza, drinks and a lively atmosphere.',
      address: 'Santa Cruz de la Sierra',
      phone: '+59169231365',
      website: 'https://www.facebook.com/camaleonrestobarscz',
      latitude: -17.7884697,
      longitude: -63.1833486,
      ratingAvg: 4.7,
      ratingCount: 212,
      categoryId: catBares.id,
      ownerId: empresaUser.id,
      isActive: true,
      isUrban: true,
      priceLevel: 3,
      priceUpdatedAt: new Date(),
      priceProposedBy: empresaUser.id,
    },
    {
      name: 'D\' Castilla Bistró',
      description: 'Bistró y café en la Radial Castilla con desayunos, brunch y repostería propia.',
      descriptionEn: 'Bistró and café on Radial Castilla serving breakfast, brunch and house pastry.',
      address: 'Radial Castilla 1187, Santa Cruz de la Sierra',
      phone: '+59176664066',
      website: null,
      latitude: -17.8076715,
      longitude: -63.2106566,
      ratingAvg: 4.8,
      ratingCount: 645,
      categoryId: catCafes.id,
      ownerId: empresaUser.id,
      isFeatured: true,
      isActive: true,
      isUrban: true,
      priceLevel: 2,
      priceUpdatedAt: new Date(),
      priceProposedBy: empresaUser.id,
    },
    {
      name: 'Alto Tostado Coffee Roasters',
      description: 'Tostador de café de especialidad con barra de filtro, espressos y pastelería.',
      descriptionEn: 'Speciality coffee roaster with filter bar, espresso and pastries.',
      address: 'Av. Busch y Patio Design, Santa Cruz de la Sierra',
      phone: '+59169250564',
      website: 'http://www.altotostado.com/',
      latitude: -17.7716723,
      longitude: -63.2017603,
      ratingAvg: 4.6,
      ratingCount: 285,
      categoryId: catCafes.id,
      ownerId: empresaUser.id,
      isFeatured: true,
      isActive: true,
      isUrban: true,
      priceLevel: 2,
      priceUpdatedAt: new Date(),
      priceProposedBy: empresaUser.id,
    },
    {
      name: 'Café Jardin',
      description: 'Café tranquilo con jardín, ideal para trabajar o tomar un té por la tarde.',
      descriptionEn: 'Quiet garden café, good for working or an afternoon tea.',
      address: 'C. las Dalias 23, Santa Cruz de la Sierra',
      phone: null,
      website: null,
      latitude: -17.7625031,
      longitude: -63.1996938,
      ratingAvg: 4.3,
      ratingCount: 210,
      categoryId: catCafes.id,
      ownerId: empresaUser.id,
      isActive: true,
      isUrban: true,
      priceLevel: 2,
      priceUpdatedAt: new Date(),
      priceProposedBy: empresaUser.id,
    },
    {
      name: 'Cofi Centro',
      description: 'Café de especialidad en pleno centro, con granos de origen y repostería artesanal.',
      descriptionEn: 'Speciality café in the city centre, with single-origin beans and artisan pastry.',
      address: 'Libertad esquina, Santa Cruz de la Sierra',
      phone: '+59178000213',
      website: 'https://www.instagram.com/cofi.bo/',
      latitude: -17.7826553,
      longitude: -63.1827638,
      ratingAvg: 4.7,
      ratingCount: 158,
      categoryId: catCafes.id,
      ownerId: empresaUser.id,
      isActive: true,
      isUrban: true,
      priceLevel: 2,
      priceUpdatedAt: new Date(),
      priceProposedBy: empresaUser.id,
    },
    {
      name: 'Veinticuatro Coffee & Brew Bar',
      description: 'Coffee bar con métodos de extracción, cold brew y desayunos ligeros.',
      descriptionEn: 'Coffee bar with brewing methods, cold brew and light breakfasts.',
      address: '6 Este 25, Santa Cruz de la Sierra',
      phone: '+59178525807',
      website: 'http://www.24coffeebar.com/',
      latitude: -17.7667122,
      longitude: -63.1943042,
      ratingAvg: 4.5,
      ratingCount: 107,
      categoryId: catCafes.id,
      ownerId: empresaUser.id,
      isActive: true,
      isUrban: true,
      priceLevel: 2,
      priceUpdatedAt: new Date(),
      priceProposedBy: empresaUser.id,
    },
    {
      name: 'Vacafria Ice Cream',
      description: 'Heladería histórica del centro con sabores artesanales y postres.',
      descriptionEn: 'Historic downtown ice cream parlour with artisan flavours and desserts.',
      address: 'Alameda Junín 40, Santa Cruz de la Sierra',
      phone: '+59177610119',
      website: 'http://heladosvacafria.blogspot.com/',
      latitude: -17.7827559,
      longitude: -63.1831777,
      ratingAvg: 4.4,
      ratingCount: 1140,
      categoryId: catCafes.id,
      ownerId: empresaUser.id,
      isFeatured: true,
      isActive: true,
      isUrban: true,
      priceLevel: 1,
      priceUpdatedAt: new Date(),
      priceProposedBy: empresaUser.id,
    },
    {
      name: 'Caffé del Barrio',
      description: 'Cafetería de barrio con café de origen, tostado artesanal y ambiente familiar.',
      descriptionEn: 'Neighbourhood café with origin coffee, artisan roasting and a family atmosphere.',
      address: 'La Riva 124, Santa Cruz de la Sierra',
      phone: null,
      website: 'https://www.instagram.com/caffedelbarrio_bo',
      latitude: -17.7913376,
      longitude: -63.181897,
      ratingAvg: 4.8,
      ratingCount: 55,
      categoryId: catCafes.id,
      ownerId: empresaUser.id,
      isActive: true,
      isUrban: true,
      priceLevel: 1,
      priceUpdatedAt: new Date(),
      priceProposedBy: empresaUser.id,
    },
    {
      name: 'Manzana Uno Espacio de Arte',
      description: 'Espacio cultural en el centro con exposiciones de arte contemporáneo, talleres y eventos.',
      descriptionEn: 'Downtown cultural space with contemporary art exhibitions, workshops and events.',
      address: 'Independencia y, Santa Cruz de la Sierra',
      phone: '+59133395792',
      website: 'http://www.manzanauno.org.bo/',
      latitude: -17.7841689,
      longitude: -63.182489,
      ratingAvg: 4.5,
      ratingCount: 2260,
      categoryId: catMuseos.id,
      ownerId: null,
      isFeatured: true,
      isActive: true,
      isUrban: true,
      priceLevel: 1,
      priceUpdatedAt: new Date(),
      priceProposedBy: empresaUser.id,
    },
    {
      name: 'Casa Cultural Melchor Pinto',
      description: 'Casa colonial convertida en centro cultural, con muestras de arte y patrimonio cruceño.',
      descriptionEn: 'Colonial house turned cultural centre, hosting art shows and Santa Cruz heritage.',
      address: 'Sucre 50, Santa Cruz de la Sierra',
      phone: '+59133323082',
      website: 'https://casamelchorpinto.com/',
      latitude: -17.7838017,
      longitude: -63.1809757,
      ratingAvg: 4.7,
      ratingCount: 986,
      categoryId: catMuseos.id,
      ownerId: null,
      isActive: true,
      isUrban: true,
      priceLevel: 1,
      priceUpdatedAt: new Date(),
      priceProposedBy: empresaUser.id,
    },
    {
      name: 'Casa Municipal de Cultura Raúl Otero Reiche',
      description: 'Centro cultural municipal con galerías, biblioteca y programación artística gratuita.',
      descriptionEn: 'Municipal cultural centre with galleries, library and free arts programming.',
      address: 'Libertad 65, Santa Cruz de la Sierra',
      phone: '+59133345500',
      website: null,
      latitude: -17.783252,
      longitude: -63.182712,
      ratingAvg: 4.5,
      ratingCount: 527,
      categoryId: catMuseos.id,
      ownerId: null,
      isActive: true,
      isUrban: true,
      priceLevel: 1,
      priceUpdatedAt: new Date(),
      priceProposedBy: empresaUser.id,
    },
    {
      name: 'Museo Beni Altillo',
      description: 'Museo de historia regional con piezas arqueológicas y objetos de la vida cruceña.',
      descriptionEn: 'Regional history museum with archaeological pieces and Santa Cruz everyday objects.',
      address: 'Calle 8 Sur, Santa Cruz de la Sierra',
      phone: '+59133332783',
      website: null,
      latitude: -17.7830053,
      longitude: -63.1804119,
      ratingAvg: 4.6,
      ratingCount: 448,
      categoryId: catMuseos.id,
      ownerId: null,
      isActive: true,
      isUrban: true,
      priceLevel: 1,
      priceUpdatedAt: new Date(),
      priceProposedBy: empresaUser.id,
    },
    {
      name: 'Museo de Arte Contemporáneo',
      description: 'Museo dedicado al arte contemporáneo boliviano, con salas de exposición temporal.',
      descriptionEn: 'Museum devoted to contemporary Bolivian art, with temporary exhibition rooms.',
      address: 'Sucre y Potosí, Santa Cruz de la Sierra',
      phone: '+59133340926',
      website: 'https://www.facebook.com/Museo-de-Arte-Contemporaneo-Santa-Cruz',
      latitude: -17.7835311,
      longitude: -63.176965,
      ratingAvg: 4.5,
      ratingCount: 288,
      categoryId: catMuseos.id,
      ownerId: null,
      isFeatured: true,
      isActive: true,
      isUrban: true,
      priceLevel: 1,
      priceUpdatedAt: new Date(),
      priceProposedBy: empresaUser.id,
    },
    {
      name: 'Museo Artecampo',
      description: 'Arte originario y popular de las tierras bajas bolivianas, con piezas de artesanos locales.',
      descriptionEn: 'Indigenous and folk art of the Bolivian lowlands, with pieces by local artisans.',
      address: '3er Anillo Externo de Circunvalación, Santa Cruz de la Sierra',
      phone: '+59167844731',
      website: 'http://www.museoartecampo.com/',
      latitude: -17.7866395,
      longitude: -63.2064446,
      ratingAvg: 4.7,
      ratingCount: 144,
      categoryId: catMuseos.id,
      ownerId: null,
      isActive: true,
      isUrban: true,
      priceLevel: 1,
      priceUpdatedAt: new Date(),
      priceProposedBy: empresaUser.id,
    },
    {
      name: 'Indana Mall',
      description: 'Centro comercial en la zona oeste con tiendas, cines, restaurantes y supermercado.',
      descriptionEn: 'Shopping centre in the western part of the city with retail, cinema, dining and supermarket.',
      address: 'Av. Mario R. Gutiérrez 3080, Santa Cruz de la Sierra',
      phone: null,
      website: null,
      latitude: -17.7928604,
      longitude: -63.2049629,
      ratingAvg: 4.1,
      ratingCount: 4238,
      categoryId: catComercios.id,
      ownerId: null,
      isActive: true,
      isUrban: true,
      priceLevel: 2,
      priceUpdatedAt: new Date(),
      priceProposedBy: empresaUser.id,
    },
    {
      name: '7 Calles Shopping Mall',
      description: 'Mall histórico en el casco colonial, con tiendas de ropa, tecnología y gastronomía.',
      descriptionEn: 'Historic mall in the colonial core, with fashion, technology and dining.',
      address: 'Isabel La Católica 131, Santa Cruz de la Sierra',
      phone: '+59175594977',
      website: null,
      latitude: -17.7867541,
      longitude: -63.1859781,
      ratingAvg: 3.9,
      ratingCount: 4107,
      categoryId: catComercios.id,
      ownerId: null,
      isActive: true,
      isUrban: true,
      priceLevel: 2,
      priceUpdatedAt: new Date(),
      priceProposedBy: empresaUser.id,
    },
    {
      name: 'Patio Design Lifestyle Center',
      description: 'Centro de estilo de vida con diseño, gastronomía y tiendas especializadas.',
      descriptionEn: 'Lifestyle centre combining design, dining and specialist shops.',
      address: 'Av. Noel Kempff Mercado, Santa Cruz de la Sierra',
      phone: '+59133364141',
      website: 'https://www.facebook.com/PatioDesignSCZ',
      latitude: -17.7715198,
      longitude: -63.2019765,
      ratingAvg: 4.6,
      ratingCount: 3857,
      categoryId: catComercios.id,
      ownerId: null,
      isFeatured: true,
      isActive: true,
      isUrban: true,
      priceLevel: 3,
      priceUpdatedAt: new Date(),
      priceProposedBy: empresaUser.id,
    },
    {
      name: 'Shopping Bolívar',
      description: 'Galería comercial en el centro con locales de ropa, calzado y accesorios.',
      descriptionEn: 'Downtown shopping gallery with fashion, footwear and accessory stores.',
      address: 'Bolívar y, Santa Cruz de la Sierra',
      phone: null,
      website: 'http://www.gzstores.com/',
      latitude: -17.7829807,
      longitude: -63.1810735,
      ratingAvg: 4.1,
      ratingCount: 3832,
      categoryId: catComercios.id,
      ownerId: null,
      isActive: true,
      isUrban: true,
      priceLevel: 1,
      priceUpdatedAt: new Date(),
      priceProposedBy: empresaUser.id,
    },
    {
      name: 'Cañoto Mall',
      description: 'Centro comercial cénico con tiendas, food court y salas de juegos.',
      descriptionEn: 'Central shopping centre with shops, food court and arcade.',
      address: 'Buenos Aires, Santa Cruz de la Sierra',
      phone: '+59133351403',
      website: null,
      latitude: -17.7806156,
      longitude: -63.1897747,
      ratingAvg: 3.9,
      ratingCount: 3397,
      categoryId: catComercios.id,
      ownerId: null,
      isActive: true,
      isUrban: true,
      priceLevel: 2,
      priceUpdatedAt: new Date(),
      priceProposedBy: empresaUser.id,
    },
    {
      name: 'Shopping Fidalga',
      description: 'Centro comercial con supermercado, farmacia, tiendas y restaurants en el este.',
      descriptionEn: 'Shopping centre with supermarket, pharmacy, shops and restaurants in the east of the city.',
      address: 'Av. Cristo Redentor y Av. Pedro Ribera Méndez, Santa Cruz de la Sierra',
      phone: '+59133412525',
      website: 'https://fidalga.com.bo/',
      latitude: -17.7584827,
      longitude: -63.1781405,
      ratingAvg: 4.3,
      ratingCount: 2959,
      categoryId: catComercios.id,
      ownerId: null,
      isActive: true,
      isUrban: true,
      priceLevel: 2,
      priceUpdatedAt: new Date(),
      priceProposedBy: empresaUser.id,
    },
    {
      name: 'Parque Urbano',
      description: 'Gran parque urbano con lago, circuito ciclístico, zoológico y espacios para correr.',
      descriptionEn: 'Large urban park with a lake, cycling loop, zoo and running areas.',
      address: 'Av. Argentina, Santa Cruz de la Sierra',
      phone: '+59171338825',
      website: null,
      latitude: -17.793556,
      longitude: -63.1743194,
      ratingAvg: 4.1,
      ratingCount: 13205,
      categoryId: catParques.id,
      ownerId: null,
      isFeatured: true,
      isActive: true,
      isUrban: true,
      priceLevel: 1,
      priceUpdatedAt: new Date(),
      priceProposedBy: empresaUser.id,
    },
    {
      name: 'Parque El Arenal',
      description: 'Parque histórico del centro con arboleda, pista para patinete y áreas de juego.',
      descriptionEn: 'Historic downtown park with mature trees, skate track and play areas.',
      address: 'Santa Cruz de la Sierra',
      phone: null,
      website: null,
      latitude: -17.7775491,
      longitude: -63.1805149,
      ratingAvg: 3.7,
      ratingCount: 9995,
      categoryId: catParques.id,
      ownerId: null,
      isActive: true,
      isUrban: true,
      priceLevel: 1,
      priceUpdatedAt: new Date(),
      priceProposedBy: empresaUser.id,
    },
    {
      name: 'La Rinconada Ecoparque',
      description: 'Ecoparque a orillas del río Piraí con senderos, tirolesa y restaurante.',
      descriptionEn: 'Riverside eco-park on the Piraí with trails, zip line and restaurant.',
      address: 'Km 7 Camino a Porongo, Santa Cruz de la Sierra',
      phone: '+59167898907',
      website: 'http://www.larinconada.com.bo/',
      latitude: -17.7829485,
      longitude: -63.2459471,
      ratingAvg: 4.7,
      ratingCount: 3156,
      categoryId: catParques.id,
      ownerId: null,
      isFeatured: true,
      isActive: true,
      isUrban: true,
      priceLevel: 2,
      priceUpdatedAt: new Date(),
      priceProposedBy: empresaUser.id,
    },
    {
      name: 'Los Mangales Park',
      description: 'Parque natural con aves nativas, senderos interpretativos y espacios de descanso.',
      descriptionEn: 'Natural park with native birds, interpretive trails and rest areas.',
      address: 'Av. El Palmar, Santa Cruz de la Sierra',
      phone: '+59133644857',
      website: 'http://www.gmsantacruz.gob.bo/',
      latitude: -17.7918944,
      longitude: -63.2124028,
      ratingAvg: 4.4,
      ratingCount: 2226,
      categoryId: catParques.id,
      ownerId: null,
      isActive: true,
      isUrban: true,
      priceLevel: 1,
      priceUpdatedAt: new Date(),
      priceProposedBy: empresaUser.id,
    },
    {
      name: 'Catedral Metropolitana Basílica Menor de San Lorenzo',
      description: 'Catedral de Santa Cruz frente a la Plaza 24 de Septiembre, con vitrales y visitas guiadas.',
      descriptionEn: 'Santa Cruz Cathedral facing Plaza 24 de Septiembre, with stained glass and guided visits.',
      address: 'Plaza 24 de Septiembre, Santa Cruz de la Sierra',
      phone: '+59133324683',
      website: 'https://www.facebook.com/LaCatedral.SantaCruzdelaSierra.Bolivia/',
      latitude: -17.7841718,
      longitude: -63.1817672,
      ratingAvg: 4.7,
      ratingCount: 3366,
      categoryId: catAtracciones.id,
      ownerId: null,
      isFeatured: true,
      isActive: true,
      isUrban: true,
      priceLevel: 1,
      priceUpdatedAt: new Date(),
      priceProposedBy: empresaUser.id,
    },
    {
      name: 'Santuario de la Purísima Concepción de Cotoca',
      description: 'Santuario histórico en Cotoca, a 17 km de Santa Cruz, meta de peregrinaciones.',
      descriptionEn: 'Historic sanctuary in Cotoca, 17 km from Santa Cruz and a pilgrimage destination.',
      address: 'Cotoca, Santa Cruz de la Sierra',
      phone: null,
      website: null,
      latitude: -17.7547654,
      longitude: -62.9967239,
      ratingAvg: 4.7,
      ratingCount: 2260,
      categoryId: catAtracciones.id,
      ownerId: null,
      isActive: true,
      isUrban: true,
      priceLevel: 1,
      priceUpdatedAt: new Date(),
      priceProposedBy: empresaUser.id,
    },
    {
      name: 'Laguna Capigüara',
      description: 'Laguna natural al oeste de la ciudad, ideal para kayak, senderismo y avistamiento de aves.',
      descriptionEn: 'Natural lagoon west of the city, good for kayaking, hiking and birdwatching.',
      address: 'Porongo, Santa Cruz de la Sierra',
      phone: '+59175590326',
      website: null,
      latitude: -17.8107133,
      longitude: -63.2824553,
      ratingAvg: 4.1,
      ratingCount: 733,
      categoryId: catAtracciones.id,
      ownerId: null,
      isActive: true,
      isUrban: true,
      priceLevel: 1,
      priceUpdatedAt: new Date(),
      priceProposedBy: empresaUser.id,
    },
    {
      name: 'Poligimnasio Santa Rosita',
      description: 'Centro deportivo con gimnasio, canchas y clases grupales en el centro.',
      descriptionEn: 'Sports centre with gym, courts and group classes downtown.',
      address: 'Mataral, Santa Cruz de la Sierra',
      phone: '+59176318047',
      website: null,
      latitude: -17.7887261,
      longitude: -63.2004533,
      ratingAvg: 4.1,
      ratingCount: 392,
      categoryId: catDeportes.id,
      ownerId: empresaUser.id,
      isActive: true,
      isUrban: true,
      priceLevel: 2,
      priceUpdatedAt: new Date(),
      priceProposedBy: empresaUser.id,
    },
    {
      name: 'Sport Motion Center',
      description: 'Gimnasio y centro de acondicionamiento con entrenamiento funcional y clases.',
      descriptionEn: 'Gym and conditioning centre with functional training and classes.',
      address: 'Santa Cruz de la Sierra',
      phone: '+59133444151',
      website: 'https://www.facebook.com/SportmotionBo',
      latitude: -17.7304859,
      longitude: -63.1669654,
      ratingAvg: 4.7,
      ratingCount: 370,
      categoryId: catDeportes.id,
      ownerId: empresaUser.id,
      isFeatured: true,
      isActive: true,
      isUrban: true,
      priceLevel: 2,
      priceUpdatedAt: new Date(),
      priceProposedBy: empresaUser.id,
    },
    {
      name: 'Reyes Athletic Club',
      description: 'Club atlético con gimnasio, pista y programas de entrenamiento personal.',
      descriptionEn: 'Athletic club with gym, track and personal training programmes.',
      address: 'Julio Salmon 521, Santa Cruz de la Sierra',
      phone: '+59133579383',
      website: 'https://wa.me/59133579383',
      latitude: -17.7892091,
      longitude: -63.194348,
      ratingAvg: 4.3,
      ratingCount: 243,
      categoryId: catDeportes.id,
      ownerId: empresaUser.id,
      isActive: true,
      isUrban: true,
      priceLevel: 2,
      priceUpdatedAt: new Date(),
      priceProposedBy: empresaUser.id,
    },
    {
      name: 'Green Lovers',
      description: 'Restaurante vegano con platos de temporada, bowls y opciones sin gluten en la zona oeste.',
      descriptionEn: 'Vegan restaurant serving seasonal dishes, bowls and gluten-free options in the west of the city.',
      address: 'Calle 28, Santa Cruz de la Sierra',
      phone: '+59170202000',
      website: 'https://www.facebook.com/GreenLoversSCZ/',
      latitude: -17.7607646,
      longitude: -63.1956536,
      ratingAvg: 4.4,
      ratingCount: 606,
      categoryId: catRestaurantes.id,
      ownerId: empresaUser.id,
      isActive: true,
      isUrban: true,
      priceLevel: 2,
      priceUpdatedAt: new Date(),
      priceProposedBy: empresaUser.id,
      cuisineType: 'Vegetariana',
    },
    {
      name: 'Pollos Campeón - Sucursal Cañoto',
      description: 'Pollos a la brasa y comida rápida boliviana, con ejecutivo familiar y servicio al paso.',
      descriptionEn: 'Bolivian rotisserie chicken and fast food, with family set meals and takeaway service.',
      address: 'Av. Cañoto 571, Santa Cruz de la Sierra',
      phone: '+59179899998',
      website: 'http://www.polloscampeon.com/',
      latitude: -17.7860491,
      longitude: -63.1885611,
      ratingAvg: 4,
      ratingCount: 2284,
      categoryId: catGastro.id,
      ownerId: empresaUser.id,
      isActive: true,
      isUrban: true,
      priceLevel: 1,
      priceUpdatedAt: new Date(),
      priceProposedBy: empresaUser.id,
      cuisineType: 'Comida Rápida',
    }
  ];

  const places: any[] = [];
  for (const placeData of placesData) {
    const place = await prisma.place.create({ data: placeData });
    places.push(place);
  }
  console.log(`Created ${places.length} places`);
  console.log(`Created ${await seedArPlaces(prisma)} AR places`);

  // â”€â”€ Place Photos â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€
  const photoUrls = [
    'https://images.unsplash.com/photo-1517248135467-4c7edcad34c4?w=800',
    'https://images.unsplash.com/photo-1555396273-367ea4eb4db5?w=800',
    'https://images.unsplash.com/photo-1552566626-52f8b828add9?w=800',
    'https://images.unsplash.com/photo-1414235077428-338989a2e8c0?w=800',
    'https://images.unsplash.com/photo-1424847651672-bf20a4b0982b?w=800',
    'https://images.unsplash.com/photo-1571896349842-33c89424de2d?w=800',
    'https://images.unsplash.com/photo-1520250497591-112f2f40a3f4?w=800',
    'https://images.unsplash.com/photo-1564501049412-61c2a3083791?w=800',
  ];

  for (let i = 0; i < places.length; i++) {
    await prisma.placePhoto.create({
      data: {
        placeId: places[i].id,
        url: photoUrls[i % photoUrls.length],
        altText: `Foto de ${places[i].name}`,
        displayOrder: 1,
      },
    });
  }
  console.log('Created place photos');

  // â”€â”€ Place Hours â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€
  for (const place of places) {
    for (let day = 0; day < 7; day++) {
      const hourData: any = {
        placeId: place.id,
        dayOfWeek: day,
        isClosed: day === 6,
        openTime: day === 6 ? null : '08:00',
        closeTime: day === 6 ? null : (day === 5 ? '23:00' : '22:00'),
      };

      await prisma.placeHour.create({ data: hourData });
    }
  }
  console.log('Created place hours');

  // â”€â”€ Events â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€
  const now = new Date();
  const events = await Promise.all([
    prisma.event.create({
      data: {
        name: 'Festival de la Chinita',
        description: 'Festival cultural con mÃºsica, danza y gastronomÃ­a tÃ­pica cruceÃ±a.',
        descriptionEn: 'Cultural festival with music, dance and traditional Santa Cruz cuisine.',
        dateStart: new Date(now.getTime() + 7 * 86400000),
        dateEnd: new Date(now.getTime() + 10 * 86400000),
        location: 'Parque Urbano Lomas de Arena',
        latitude: -17.8200,
        longitude: -63.2200,
        category: 'Festival',
        isActive: true,
      },
    }),
    prisma.event.create({
      data: {
        name: 'Noche de Jazz en Equipetrol',
        description: 'PresentaciÃ³n de bandas locales de jazz con entrada libre.',
        descriptionEn: 'Local jazz bands performing with free admission.',
        dateStart: new Date(now.getTime() + 3 * 86400000),
        dateEnd: new Date(now.getTime() + 3 * 86400000 + 5 * 3600000),
        location: 'Av. San MartÃ­n, Equipetrol',
        latitude: -17.7754,
        longitude: -63.1715,
        category: 'MÃºsica',
        isActive: true,
      },
    }),
    prisma.event.create({
      data: {
        name: 'Feria Artesanal del Toro',
        description: 'MÃ¡s de 100 artesanos exponen y venden sus creaciones.',
        descriptionEn: 'More than 100 artisans exhibiting and selling their creations.',
        dateStart: new Date(now.getTime() + 14 * 86400000),
        dateEnd: new Date(now.getTime() + 16 * 86400000),
        location: 'Plaza 24 de Septiembre',
        latitude: -17.7840,
        longitude: -63.1810,
        category: 'Feria',
        isActive: true,
      },
    }),
    prisma.event.create({
      data: {
        name: 'MaratÃ³n de Santa Cruz 2026',
        description: 'Carrera oficial de 10K y 21K por las principales avenidas de la ciudad.',
        descriptionEn: 'Official 10K and 21K race through the city main avenues.',
        dateStart: new Date(now.getTime() + 21 * 86400000),
        dateEnd: new Date(now.getTime() + 21 * 86400000 + 6 * 3600000),
        location: 'Av. Principal, Santa Cruz',
        latitude: -17.7833,
        longitude: -63.1821,
        category: 'Deporte',
        isActive: true,
      },
    }),
    prisma.event.create({
      data: {
        name: 'Festival GastronÃ³mico CruceÃ±o',
        description: 'DegustaciÃ³n de platos tÃ­picos cruceÃ±os con chefs reconocidos.',
        descriptionEn: 'Tasting of traditional Santa Cruz dishes with renowned chefs.',
        dateStart: new Date(now.getTime() + 5 * 86400000),
        dateEnd: new Date(now.getTime() + 7 * 86400000),
        location: 'Ventura Mall',
        latitude: -17.7545595,
        longitude: -63.1991301,
        category: 'GastronomÃ­a',
        isActive: true,
      },
    }),
    prisma.event.create({
      data: {
        name: 'Concierto BenÃ©fico',
        description: 'Concierto a beneficio de los damnificados por inundaciones.',
        descriptionEn: 'Benefit concert for flood victims.',
        dateStart: new Date(now.getTime() + 1 * 86400000),
        dateEnd: new Date(now.getTime() + 1 * 86400000 + 4 * 3600000),
        location: 'Teatro AQP',
        latitude: -17.7810,
        longitude: -63.1790,
        category: 'MÃºsica',
        isActive: true,
      },
    }),
    prisma.event.create({
      data: {
        name: 'Ruta del Vino y el Queso',
        description: 'Recorrido gastronÃ³mico por las mejores bodegas de la zona.',
        descriptionEn: 'Gastronomic tour through the best wineries in the area.',
        dateStart: now,
        dateEnd: new Date(now.getTime() + 6 * 3600000),
        location: 'Zona de Sacaba',
        latitude: -17.4000,
        longitude: -66.0500,
        category: 'GastronomÃ­a',
        isActive: true,
      },
    }),
    prisma.event.create({
      data: {
        name: 'Almuerzo Cultural en la ChancherÃ­a',
        description: 'Almuerzo tradicional con shows de mÃºsica en vivo.',
        descriptionEn: 'Traditional lunch with live music shows.',
        dateStart: new Date(now.getTime() + 5 * 3600000),
        dateEnd: new Date(now.getTime() + 8 * 3600000),
        location: 'La ChancherÃ­a, Centro',
        latitude: -17.7830,
        longitude: -63.1820,
        category: 'GastronomÃ­a',
        isActive: true,
      },
    }),
  ]);
  // All seeded events must be publicly visible (approved) — Módulo 9
  await prisma.event.updateMany({
    where: { status: 'pending' },
    data: { status: 'approved' },
  });
  console.log(`Created ${events.length} events`);

  // â”€â”€ Safety Zones (Santa Cruz de la Sierra) â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€
  const safetyZones = await Promise.all([
    prisma.safetyZone.create({
      data: {
        name: 'Plan 3000',
        latitude: -17.8400,
        longitude: -63.0900,
        radioKm: 2.5,
        nivelRiesgo: 'alto',
        description: 'Zona perifÃ©rica con alta incidencia de delitos. Se recomienda evitar caminar de noche.',
        city: 'Santa Cruz de la Sierra',
        isActive: true,
      },
    }),
    prisma.safetyZone.create({
      data: {
        name: 'Mercado La Ramada',
        latitude: -17.7740,
        longitude: -63.1900,
        radioKm: 1.0,
        nivelRiesgo: 'alto',
        description: 'Zona comercial con riesgo de carterismo en horas pico.',
        city: 'Santa Cruz de la Sierra',
        isActive: true,
      },
    }),
    prisma.safetyZone.create({
      data: {
        name: 'Villa Primero de Mayo',
        latitude: -17.7400,
        longitude: -63.2100,
        radioKm: 2.0,
        nivelRiesgo: 'alto',
        description: 'Zona perifÃ©rica con calles poco iluminadas.',
        city: 'Santa Cruz de la Sierra',
        isActive: true,
      },
    }),
    prisma.safetyZone.create({
      data: {
        name: 'Centro - Vida Nocturna',
        latitude: -17.7830,
        longitude: -63.1790,
        radioKm: 1.2,
        nivelRiesgo: 'medio',
        description: 'Zona cÃ©ntrica con bares y locales nocturnos. PrecauciÃ³n en horarios tardÃ­os.',
        city: 'Santa Cruz de la Sierra',
        isActive: true,
      },
    }),
    prisma.safetyZone.create({
      data: {
        name: 'Zona Norte - Av. Banzer',
        latitude: -17.7550,
        longitude: -63.1820,
        radioKm: 1.5,
        nivelRiesgo: 'bajo',
        description: 'Avenida principal bien iluminada y con alta concurrencia.',
        city: 'Santa Cruz de la Sierra',
        isActive: true,
      },
    }),
    prisma.safetyZone.create({
      data: {
        name: 'Equipetrol - Zona Sur',
        latitude: -17.7770,
        longitude: -63.1690,
        radioKm: 1.0,
        nivelRiesgo: 'bajo',
        description: 'Zona residencial y gastronÃ³mica con buenas condiciones de seguridad.',
        city: 'Santa Cruz de la Sierra',
        isActive: true,
      },
    }),
  ]);
  console.log(`Created ${safetyZones.length} safety zones`);

  // â”€â”€ Promotions â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€
  const futureEnd = new Date(now.getTime() + 30 * 86400000);
  const promotions = await Promise.all([
    prisma.promotion.create({
      data: {
        placeId: places[0].id,
        title: '2x1 en almuerzos',
        titleEn: '2x1 on lunches',
        description: 'Todos los martes y jueves, el segundo almuerzo es gratis.',
        descriptionEn: 'Every Tuesday and Thursday, the second lunch is free.',
        discountPercentage: 50,
        startDate: now,
        endDate: futureEnd,
        isActive: true,
      },
    }),
    prisma.promotion.create({
      data: {
        placeId: places[2].id,
        title: '15% OFF en hospedaje',
        titleEn: '15% OFF on lodging',
        description: 'Descuento para reservas de 3 noches o mÃ¡s.',
        descriptionEn: 'Discount for bookings of 3 nights or more.',
        discountPercentage: 15,
        startDate: now,
        endDate: futureEnd,
        isActive: true,
      },
    }),
    prisma.promotion.create({
      data: {
        placeId: places[5].id,
        title: 'Café y repostería -30%',
        titleEn: 'Coffee & pastries -30%',
        description: 'Café de especialidad y repostería artesanal con 30% de descuento los domingos.',
        descriptionEn: 'Specialty coffee and artisan pastries with 30% off on Sundays.',
        discountPercentage: 30,
        startDate: now,
        endDate: futureEnd,
        isActive: true,
      },
    }),
    prisma.promotion.create({
      data: {
        placeId: places[7].id,
        title: 'Combo familiar',
        titleEn: 'Family combo',
        description: 'Combo familiar de comida cruceña para 4 personas con bebida incluida a precio especial.',
        descriptionEn: 'Family combo of traditional Santa Cruz cuisine for 4 people with drink included at special price.',
        discountPercentage: 20,
        startDate: now,
        endDate: futureEnd,
        isActive: true,
      },
    }),
    prisma.promotion.create({
      data: {
        placeId: places[1].id,
        title: 'Cena romÃ¡ntica',
        titleEn: 'Romantic dinner',
        description: 'Cena para dos con botella de vino incluida por solo Bs. 250.',
        descriptionEn: 'Dinner for two with bottle of wine included for just Bs. 250.',
        discountPercentage: 25,
        startDate: now,
        endDate: futureEnd,
        isActive: true,
      },
    }),
  ]);
  console.log(`Created ${promotions.length} promotions`);

  // â”€â”€ Reviews â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€
  const reviews = await Promise.all([
    prisma.review.create({
      data: {
        userId: usuario1.id,
        placeId: places[0].id,
        rating: 5,
        comment: 'Los anticuchos son los mejores de Santa Cruz. AtenciÃ³n excelente.',
        photos: '[]',
        status: 'PUBLISHED',
      },
    }),
    prisma.review.create({
      data: {
        userId: usuario2.id,
        placeId: places[0].id,
        rating: 4,
        comment: 'Muy buena comida pero a veces tarda mucho en servir.',
        photos: '[]',
        status: 'PUBLISHED',
      },
    }),
    prisma.review.create({
      data: {
        userId: usuario3.id,
        placeId: places[1].id,
        rating: 4,
        comment: 'Comida cruceña auténtica y porciones abundantes. Recomiendo el saice.',
        photos: '[]',
        status: 'PUBLISHED',
      },
    }),
    prisma.review.create({
      data: {
        userId: usuario1.id,
        placeId: places[2].id,
        rating: 5,
        comment: 'Hotel increÃ­ble, la piscina y el spa son de primera.',
        photos: '[]',
        status: 'PUBLISHED',
      },
    }),
    prisma.review.create({
      data: {
        userId: usuario2.id,
        placeId: places[3].id,
        rating: 5,
        comment: 'Lugar perfecto para desconectar. Las dunas son impresionantes.',
        photos: '[]',
        status: 'PUBLISHED',
      },
    }),
    prisma.review.create({
      data: {
        userId: usuario3.id,
        placeId: places[4].id,
        rating: 4,
        comment: 'Muy interesante las exhibiciones. Los niÃ±os lo disfrutaron mucho.',
        photos: '[]',
        status: 'PUBLISHED',
      },
    }),
    prisma.review.create({
      data: {
        userId: usuario1.id,
        placeId: places[5].id,
        rating: 5,
        comment: 'El mejor cafÃ© de la ciudad. El latte es espectacular.',
        photos: '[]',
        status: 'PUBLISHED',
      },
    }),
    prisma.review.create({
      data: {
        userId: usuario2.id,
        placeId: places[6].id,
        rating: 4,
        comment: 'Gran variedad de cervezas artesanales y buen ambiente para compartir.',
        photos: '[]',
        status: 'PUBLISHED',
      },
    }),
    prisma.review.create({
      data: {
        userId: usuario3.id,
        placeId: places[7].id,
        rating: 5,
        comment: 'Majadito y pique macho excelentes, porciones generosas y precio justo.',
        photos: '[]',
        status: 'PUBLISHED',
      },
    }),
    prisma.review.create({
      data: {
        userId: usuario1.id,
        placeId: places[11].id,
        rating: 5,
        comment: 'Vista panorÃ¡mica hermosa. Obligatorio al atardecer.',
        photos: '[]',
        status: 'PUBLISHED',
      },
    }),
  ]);
  console.log(`Created ${reviews.length} reviews`);

  // â”€â”€ Update place ratings based on reviews â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€
  for (const place of places) {
    const placeReviews = await prisma.review.findMany({
      where: { placeId: place.id, status: 'PUBLISHED' },
    });
    if (placeReviews.length > 0) {
      const avg = placeReviews.reduce((sum, r) => sum + r.rating, 0) / placeReviews.length;
      await prisma.place.update({
        where: { id: place.id },
        data: { ratingAvg: avg, ratingCount: placeReviews.length },
      });
    }
  }
  console.log('Updated place ratings');

  // â”€â”€ Favorites â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€
  const favorites = await Promise.all([
    prisma.favorite.create({ data: { userId: usuario1.id, placeId: places[0].id } }),
    prisma.favorite.create({ data: { userId: usuario1.id, placeId: places[3].id } }),
    prisma.favorite.create({ data: { userId: usuario1.id, placeId: places[11].id } }),
    prisma.favorite.create({ data: { userId: usuario2.id, placeId: places[2].id } }),
    prisma.favorite.create({ data: { userId: usuario2.id, placeId: places[5].id } }),
    prisma.favorite.create({ data: { userId: usuario3.id, placeId: places[7].id } }),
    prisma.favorite.create({ data: { userId: usuario3.id, placeId: places[4].id } }),
  ]);
  console.log(`Created ${favorites.length} favorites`);

  // â”€â”€ Search History â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€
  const searchHistory = await Promise.all([
    prisma.searchHistory.create({ data: { userId: usuario1.id, query: 'restaurantes', resultsCount: 4 } }),
    prisma.searchHistory.create({ data: { userId: usuario1.id, query: 'hoteles equipetrol', resultsCount: 2 } }),
    prisma.searchHistory.create({ data: { userId: usuario2.id, query: 'cafÃ©', resultsCount: 3 } }),
    prisma.searchHistory.create({ data: { userId: usuario2.id, query: 'eventos hoy', resultsCount: 2 } }),
    prisma.searchHistory.create({ data: { userId: usuario3.id, query: 'playa', resultsCount: 0 } }),
  ]);
  console.log(`Created ${searchHistory.length} search history entries`);

  // â”€â”€ Notifications â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€
  const notifications = await Promise.all([
    prisma.notification.create({
      data: {
        userId: usuario1.id,
        title: 'Nuevo evento cerca tuyo',
        body: 'El Festival de la Chinita comenzarÃ¡ pronto. Â¡No te lo pierdas!',
        type: 'event',
        data: JSON.stringify({ eventId: events[0].id }),
        isRead: false,
      },
    }),
    prisma.notification.create({
      data: {
        userId: usuario1.id,
        title: 'PromociÃ³n especial',
        body: '2x1 en almuerzos en La Casa del Camba. Solo por tiempo limitado.',
        type: 'promotion',
        data: JSON.stringify({ promotionId: promotions[0].id }),
        isRead: false,
      },
    }),
    prisma.notification.create({
      data: {
        userId: usuario2.id,
        title: 'Tu reseÃ±a fue aprobada',
        body: 'Tu reseña sobre La Casa del Camba ya es visible para otros usuarios.',
        type: 'review',
        data: JSON.stringify({}),
        isRead: true,
      },
    }),
    prisma.notification.create({
      data: {
        userId: usuario3.id,
        title: 'Bienvenida a BoliviaExperience',
        body: 'Explora los mejores lugares de Santa Cruz. Â¡Comienza ahora!',
        type: 'system',
        data: JSON.stringify({}),
        isRead: false,
      },
    }),
  ]);
  console.log(`Created ${notifications.length} notifications`);

  // â”€â”€ Traveler Photos â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€
  const travelerPhotosData = [
    {
      userId: usuario1.id,
      title: 'Atardecer en Lomas de Arena',
      description:
        'Las dunas de arena al atardecer son un espectÃ¡culo Ãºnico. La laguna refleja el cielo naranja y rojo, vale la pena llegar temprano para subir la duna mÃ¡s alta.',
      imageUrl:
        'https://images.unsplash.com/photo-1500530855697-b586d89ba3ee?w=1200',
    },
    {
      userId: usuario2.id,
      title: 'Vista desde el Cristo Redentor',
      description:
        'Desde la cima se ve toda Santa Cruz. Fui al amanecer y la niebla sobre la ciudad era increÃ­ble. 365 escalones hasta arriba.',
      imageUrl:
        'https://images.unsplash.com/photo-1519840318084-a03230e3303c?w=1200',
    },
    {
      userId: usuario3.id,
      title: 'La Casa del Camba',
      description:
        'AlmorcÃ© anticuchos y saice, la comida cruceÃ±a es deliciosa. El ambiente familiar y la atenciÃ³n de primera.',
      imageUrl:
        'https://images.unsplash.com/photo-1466978913421-dad2ebd01d17?w=1200',
    },
    {
      userId: usuario1.id,
      title: 'Plaza 24 de Septiembre',
      description:
        'El corazÃ³n de Santa Cruz. Las palmeras, la catedral y la gente paseando. Ideal para un cafÃ© en la tarde.',
      imageUrl:
        'https://images.unsplash.com/photo-1515886657613-9f3515b0c78f?w=1200',
    },
    {
      userId: usuario2.id,
      title: 'Parque EcolÃ³gico Guembe',
      description:
        'El mariposario mÃ¡s grande del mundo estÃ¡ aquÃ­. Miles de mariposas volando a tu alrededor, experiencia inolvidable.',
      imageUrl:
        'https://images.unsplash.com/photo-1544551763-46a013bb70d5?w=1200',
    },
    {
      userId: usuario3.id,
      title: 'El Palmar de las Islas',
      description:
        'Un paraÃ­so escondido a 20 km de la ciudad. Palmeras, lagunas turquesas y tranquilidad total.',
      imageUrl:
        'https://images.unsplash.com/photo-1506929562872-bb421503ef21?w=1200',
    },
    {
      userId: usuario1.id,
      title: 'Museo de Historia Natural Noel Kempff',
      description:
        'Perfecto para aprender sobre la fauna del oriente boliviano. Los dinosaurios y la colecciÃ³n de mariposas impresionan.',
      imageUrl:
        'https://images.unsplash.com/photo-1547471080-7cc2caa01a7e?w=1200',
    },
    {
      userId: usuario2.id,
      title: 'Ventura Mall de noche',
      description:
        'El centro comercial mÃ¡s grande de Bolivia. De noche se ve espectacular con las luces. Ideal para compras y cine.',
      imageUrl:
        'https://images.unsplash.com/photo-1441986300917-64674bd600d8?w=1200',
    },
    {
      userId: usuario3.id,
      title: 'Bioparque Santa Cruz',
      description:
        'Un espacio verde enorme en plena ciudad. Perfecto para un paseo familiar, hay animales rescatados y senderos sombreados.',
      imageUrl:
        'https://images.unsplash.com/photo-1470770903676-69b98201ea1c?w=1200',
    },
  ];

  const travelerPhotos = [];
  for (const photoData of travelerPhotosData) {
    const photo = await prisma.travelerPhoto.create({ data: photoData });
    travelerPhotos.push(photo);
  }
  console.log(`Created ${travelerPhotos.length} traveler photos`);

  // â”€â”€ Traveler Photo Likes â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€
  const likeCombos = [
    [travelerPhotos[0].id, usuario1.id],
    [travelerPhotos[0].id, usuario2.id],
    [travelerPhotos[0].id, usuario3.id],
    [travelerPhotos[1].id, usuario1.id],
    [travelerPhotos[1].id, usuario3.id],
    [travelerPhotos[2].id, usuario2.id],
    [travelerPhotos[3].id, usuario1.id],
    [travelerPhotos[3].id, usuario2.id],
    [travelerPhotos[4].id, usuario3.id],
    [travelerPhotos[5].id, usuario2.id],
    [travelerPhotos[6].id, usuario1.id],
    [travelerPhotos[7].id, usuario3.id],
  ];

  for (const [photoId, userId] of likeCombos) {
    await prisma.travelerPhotoLike.create({
      data: { photoId: photoId as string, userId: userId as string },
    });
  }
  console.log(`Created ${likeCombos.length} traveler photo likes`);

  // â”€â”€ Trip Demos â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€

  const trip1 = await prisma.trip.create({
    data: {
      userId: usuario1.id,
      name: 'Santa Cruz 3 DÃ­as â€” Low Cost',
      description: 'Recorrido econÃ³mico por los mejores lugares de Santa Cruz',
      destination: 'Santa Cruz',
      startDate: new Date(now.getTime() + 14 * 86400000),
      endDate: new Date(now.getTime() + 17 * 86400000),
      budgetType: 'low_cost',
      budgetMin: 500,
      budgetMax: 1000,
      tourismType: 'ambos',
      groupType: 'solo',
      isPublic: true,
    },
  });

  const trip1Day1 = await prisma.tripDay.create({ data: { tripId: trip1.id, dayNumber: 1, date: new Date(now.getTime() + 14 * 86400000), description: 'Aventura en dunas' } });
  const trip1Day2 = await prisma.tripDay.create({ data: { tripId: trip1.id, dayNumber: 2, date: new Date(now.getTime() + 15 * 86400000), description: 'Cultura y gastronomÃ­a' } });
  const trip1Day3 = await prisma.tripDay.create({ data: { tripId: trip1.id, dayNumber: 3, date: new Date(now.getTime() + 16 * 86400000), description: 'Compras y vida nocturna' } });

  await prisma.tripItem.create({ data: { tripDayId: trip1Day1.id, placeId: places[3].id, title: 'Lomas de Arena', description: 'Senderismo y dunas', timeSlot: 'morning', orderIndex: 0 } });
  await prisma.tripItem.create({ data: { tripDayId: trip1Day1.id, placeId: places[7].id, title: 'Comida Típica Suarez', description: 'Almuerzo criollo', timeSlot: 'afternoon', orderIndex: 1 } });
  await prisma.tripItem.create({ data: { tripDayId: trip1Day2.id, placeId: places[11].id, title: 'Cristo Redentor', description: 'Vista panorÃ¡mica', timeSlot: 'morning', orderIndex: 0 } });
  await prisma.tripItem.create({ data: { tripDayId: trip1Day2.id, placeId: places[4].id, title: 'Museo Noel Kempff', description: 'Exhibiciones naturales', timeSlot: 'afternoon', orderIndex: 1 } });
  await prisma.tripItem.create({ data: { tripDayId: trip1Day2.id, placeId: places[5].id, title: 'Pekelicious Cafetería', description: 'Café artesanal', timeSlot: 'evening', orderIndex: 2 } });
  await prisma.tripItem.create({ data: { tripDayId: trip1Day3.id, placeId: places[8].id, title: 'Ventura Mall', description: 'Compras', timeSlot: 'afternoon', orderIndex: 0 } });
  await prisma.tripItem.create({ data: { tripDayId: trip1Day3.id, placeId: places[6].id, title: 'Beer Station', description: 'Cervecería artesanal', timeSlot: 'evening', orderIndex: 1 } });

  const trip2 = await prisma.trip.create({
    data: {
      userId: usuario1.id,
      name: 'Santa Cruz Premium â€” 4 DÃ­as',
      description: 'Experiencia premium con los mejores lugares',
      destination: 'Santa Cruz',
      startDate: new Date(now.getTime() + 28 * 86400000),
      endDate: new Date(now.getTime() + 32 * 86400000),
      budgetType: 'luxury',
      budgetMin: 3000,
      budgetMax: 5000,
      tourismType: 'urbano',
      groupType: 'pareja',
      isPublic: true,
    },
  });

  const trip2Day1 = await prisma.tripDay.create({ data: { tripId: trip2.id, dayNumber: 1, date: new Date(now.getTime() + 28 * 86400000), description: 'Llegada y check-in' } });
  const trip2Day2 = await prisma.tripDay.create({ data: { tripId: trip2.id, dayNumber: 2, date: new Date(now.getTime() + 29 * 86400000), description: 'DÃ­a de aventura' } });
  const trip2Day3 = await prisma.tripDay.create({ data: { tripId: trip2.id, dayNumber: 3, date: new Date(now.getTime() + 30 * 86400000), description: 'GastronomÃ­a y cultura' } });
  const trip2Day4 = await prisma.tripDay.create({ data: { tripId: trip2.id, dayNumber: 4, date: new Date(now.getTime() + 31 * 86400000), description: 'Despedida' } });

  await prisma.tripItem.create({ data: { tripDayId: trip2Day1.id, placeId: places[2].id, title: 'Hotel Cortez', description: 'Check-in premium', timeSlot: 'morning', orderIndex: 0 } });
  await prisma.tripItem.create({ data: { tripDayId: trip2Day1.id, placeId: places[1].id, title: 'El Aljibe Comida Típica', description: 'Cena de bienvenida', timeSlot: 'evening', orderIndex: 1 } });
  await prisma.tripItem.create({ data: { tripDayId: trip2Day2.id, placeId: places[3].id, title: 'Tour Lomas de Arena', description: 'Aventura completa', timeSlot: 'full_day', orderIndex: 0 } });
  await prisma.tripItem.create({ data: { tripDayId: trip2Day3.id, placeId: places[11].id, title: 'Cristo Redentor', description: 'Vista panorÃ¡mica al amanecer', timeSlot: 'morning', orderIndex: 0 } });
  await prisma.tripItem.create({ data: { tripDayId: trip2Day3.id, placeId: places[0].id, title: 'La Casa del Camba', description: 'Almuerzo tradicional', timeSlot: 'afternoon', orderIndex: 1 } });
  await prisma.tripItem.create({ data: { tripDayId: trip2Day3.id, placeId: places[6].id, title: 'Beer Station', description: 'Noche de jazz', timeSlot: 'evening', orderIndex: 2 } });
  await prisma.tripItem.create({ data: { tripDayId: trip2Day4.id, placeId: places[10].id, title: 'Círculo Aeronáutico', description: 'Actividades deportivas', timeSlot: 'morning', orderIndex: 0 } });
  await prisma.tripItem.create({ data: { tripDayId: trip2Day4.id, placeId: places[5].id, title: 'Pekelicious Cafetería', description: 'Despedida con café', timeSlot: 'afternoon', orderIndex: 1 } });

  console.log('Created 2 demo trips with days and items');

  // â”€â”€ Home Experiences (Productos tipo experiencia + reseÃ±as) â”€â”€
  // Socio premium para probar el badge "Socio recomendado"
  const premiumSocio = await prisma.user.create({
    data: {
      email: 'premium@toursbolivia.com',
      name: 'AndrÃ©s Quiroga',
      password: hashedPassword,
      role: 'empresa',
      language: 'es',
      isPremium: true,
      businessName: 'Bolivia Premium Tours',
    },
  });

  // CaracterÃ­sticas especÃ­ficas por categorÃ­a
  await prisma.place.update({
    where: { id: places[2].id },
    data: { specialFeature: 'Piscina y Spa' },
  });
  await prisma.place.update({
    where: { id: places[0].id },
    data: { cuisineType: 'CruceÃ±a' },
  });
  await prisma.place.update({
    where: { id: places[1].id },
    data: { cuisineType: 'Boliviana' },
  });
  await prisma.place.update({
    where: { id: places[7].id },
    data: { cuisineType: 'Boliviana' },
  });

  // CategorÃ­a del lugar definida por el administrador (secciÃ³n "Top atracciones")
  const categoriaPlaceUpdates: Record<number, string> = {
    0: 'GastronomÃ­a',
    1: 'GastronomÃ­a',
    3: 'Parques y Naturaleza',
    4: 'Sitio cultural',
    5: 'CafeterÃ­a',
    6: 'Bares y Vida Nocturna',
    7: 'GastronomÃ­a',
    8: 'Shopping mall',
    9: 'Deportes y RecreaciÃ³n',
    10: 'Aire libre',
    11: 'Sitio turÃ­stico',
    12: 'Punto de referencia',
  };
  for (const [idx, categoriaPlace] of Object.entries(categoriaPlaceUpdates)) {
    const placeIdx = Number(idx);
    if (places[placeIdx]) {
      await prisma.place.update({
        where: { id: places[placeIdx].id },
        data: { categoriaPlace },
      });
    }
  }
  console.log('Updated place categoriaPlace');

  // Lugares curados para la colecciÃ³n "Experiencias imprescindibles"
  const essentialPlaceIdx = [0, 3, 4, 11, 12];
  for (const placeIdx of essentialPlaceIdx) {
    if (places[placeIdx]) {
      await prisma.place.update({
        where: { id: places[placeIdx].id },
        data: { esImprescindible: true },
      });
    }
  }
  console.log('Updated place esImprescindible');

  const experienceData = [
    {
      socioId: premiumSocio.id,
      name: 'Tour Salar de Uyuni',
      description: 'Recorrido completo por el mayor desierto de sal del mundo con espejo de agua y geyseres.',
      descriptionEn: 'Full tour of the world\'s largest salt flat with water mirror and geysers.',
      type: 'experiencia',
      experienceCategory: 'Aventura',
      subcategoriaTour: 'multi_dia',
      tramosPrecioJson: JSON.stringify([
        { min: 1, max: 3, precio: 320 },
        { min: 4, max: 6, precio: 280 },
        { min: 7, max: 15, precio: 250 },
      ]),
      price: 0,
      pricePerAdult: 250,
      priceVarByGroup: true,
      currency: 'BOB',
      modalidadReserva: 'solicitud',
      photoUrl: 'https://images.unsplash.com/photo-1551698618-1dfe5d97d256?w=800',
      ratingAvg: 4.9,
      ratingCount: 24,
    },
    {
      socioId: premiumSocio.id,
      placeId: places[0].id,
      name: 'Cata y Maridaje de Comida CruceÃ±a',
      description: 'Experiencia gastronÃ³mica con platos tÃ­picos y maridaje de vinos locales.',
      descriptionEn: 'Gastronomic experience with typical dishes and local wine pairing.',
      type: 'experiencia',
      experienceCategory: 'GastronomÃ­a',
      subcategoriaTour: 'cultural_rural',
      tramosPrecioJson: JSON.stringify([
        { min: 1, max: 3, precio: 75 },
        { min: 4, max: 6, precio: 65 },
      ]),
      price: 0,
      pricePerAdult: 60,
      priceVarByGroup: true,
      currency: 'BOB',
      modalidadReserva: 'solicitud',
      photoUrl: 'https://images.unsplash.com/photo-1414235077428-338989a2e8c0?w=800',
      ratingAvg: 4.8,
      ratingCount: 12,
    },
    {
      socioId: empresaUser.id,
      placeId: places[11].id,
      name: 'Atardecer en el Cristo Redentor',
      description: 'Caminata al mirador con vista panorÃ¡mica de Santa Cruz al atardecer.',
      descriptionEn: 'Hike to the viewpoint with panoramic views of Santa Cruz at sunset.',
      type: 'experiencia',
      experienceCategory: 'Tours de Noche',
      subcategoriaTour: 'caminata_turistica',
      tramosPrecioJson: JSON.stringify([
        { min: 1, max: 4, precio: 35 },
        { min: 5, max: 12, precio: 30 },
      ]),
      price: 0,
      pricePerAdult: 35,
      priceVarByGroup: false,
      currency: 'BOB',
      modalidadReserva: 'instantanea',
      photoUrl: 'https://images.unsplash.com/photo-1564501049412-61c2a3083791?w=800',
      ratingAvg: 4.6,
      ratingCount: 18,
    },
    {
      socioId: empresaUser.id,
      placeId: places[3].id,
      name: 'Senderismo Lomas de Arena',
      description: 'Ruta guiada por las dunas, lagunas y flora nativa de la reserva.',
      descriptionEn: 'Guided route through the dunes, lagoons and native flora of the reserve.',
      type: 'experiencia',
      experienceCategory: 'Naturaleza',
      subcategoriaTour: 'naturaleza_vida_salvaje',
      tramosPrecioJson: JSON.stringify([
        { min: 1, max: 5, precio: 25 },
        { min: 6, max: 12, precio: 20 },
      ]),
      price: 0,
      pricePerAdult: 25,
      priceVarByGroup: false,
      currency: 'BOB',
      modalidadReserva: 'instantanea',
      photoUrl: 'https://images.unsplash.com/photo-1571896349842-33c89424de2d?w=800',
      ratingAvg: 4.2,
      ratingCount: 9,
    },
    {
      socioId: premiumSocio.id,
      placeId: places[10].id,
      name: 'Vuelo en Parapente sobre Santa Cruz',
      description: 'Vuelo tÃ¡ndem con instructor certificado sobre el rÃ­o PiraÃ­.',
      descriptionEn: 'Tandem flight with certified instructor over the PiraÃ­ river.',
      type: 'experiencia',
      experienceCategory: 'Aventura',
      price: 0,
      pricePerAdult: 120,
      priceVarByGroup: false,
      currency: 'BOB',
      modalidadReserva: 'solicitud',
      photoUrl: 'https://images.unsplash.com/photo-1520250497591-112f2f40a3f4?w=800',
      ratingAvg: 4.7,
      ratingCount: 15,
    },
    {
      socioId: empresaUser.id,
      placeId: places[4].id,
      name: 'Tour Guiado Museo Noel Kempff',
      description: 'Visita guiada con especialista por las colecciones de fauna y flora.',
      descriptionEn: 'Guided visit with a specialist through the fauna and flora collections.',
      type: 'experiencia',
      experienceCategory: 'Cultura',
      subcategoriaTour: 'recorrido_historico',
      tramosPrecioJson: JSON.stringify([
        { min: 1, max: 4, precio: 40 },
        { min: 5, max: 12, precio: 35 },
      ]),
      price: 0,
      pricePerAdult: 40,
      priceVarByGroup: false,
      currency: 'BOB',
      modalidadReserva: 'instantanea',
      photoUrl: 'https://images.unsplash.com/photo-1564501049412-61c2a3083791?w=800',
      ratingAvg: 4.3,
      ratingCount: 8,
    },
    {
      socioId: premiumSocio.id,
      placeId: places[6].id,
      name: 'Noche de Jazz',
      description: 'Mesa reservada con coctelerÃ­a de autor y mÃºsica en vivo.',
      descriptionEn: 'Reserved table with signature cocktails and live music.',
      type: 'experiencia',
      experienceCategory: 'Vida Nocturna',
      price: 0,
      pricePerAdult: 90,
      priceVarByGroup: false,
      currency: 'BOB',
      modalidadReserva: 'instantanea',
      photoUrl: 'https://images.unsplash.com/photo-1424847651672-bf20a4b0982b?w=800',
      ratingAvg: 4.5,
      ratingCount: 6,
    },
    {
      socioId: empresaUser.id,
      placeId: places[5].id,
      name: 'Taller de CafÃ© Artesanal',
      description: 'Aprende el proceso del grano a la taza con baristas locales.',
      descriptionEn: 'Learn the bean-to-cup process with local baristas.',
      type: 'experiencia',
      experienceCategory: 'GastronomÃ­a',
      price: 0,
      pricePerAdult: 30,
      priceVarByGroup: false,
      currency: 'BOB',
      modalidadReserva: 'instantanea',
      photoUrl: 'https://images.unsplash.com/photo-1495474472287-4d71bcdd2085?w=800',
      ratingAvg: 4.1,
      ratingCount: 4,
    },
    {
      socioId: premiumSocio.id,
      name: 'Tras las huellas del jaguar: expediciÃ³n de 3 dÃ­as a Kaa-Iya',
      description: 'ExpediciÃ³n de 3 dÃ­as a la mayor Ã¡rea protegida de SudamÃ©rica en busca de vida salvaje.',
      descriptionEn: '3-day expedition to South America\'s largest protected area in search of wildlife.',
      type: 'experiencia',
      experienceCategory: 'ExpediciÃ³n',
      subcategoriaTour: 'naturaleza_vida_salvaje',
      tramosPrecioJson: JSON.stringify([
        { min: 1, max: 3, precio: 400 },
        { min: 4, max: 6, precio: 360 },
        { min: 7, max: 12, precio: 320 },
      ]),
      price: 0,
      pricePerAdult: 400,
      priceVarByGroup: true,
      currency: 'BOB',
      modalidadReserva: 'solicitud',
      photoUrl: 'https://images.unsplash.com/photo-1546182990-dffeafbe841d?w=800',
      ratingAvg: 4.8,
      ratingCount: 11,
    },
    {
      socioId: empresaUser.id,
      placeId: places[12].id,
      name: 'Tour Privado por el Centro HistÃ³rico de Santa Cruz',
      description: 'Recorrido privado a medida por las plazas y edificios histÃ³ricos de la ciudad.',
      descriptionEn: 'Private tailor-made tour through the historic squares and buildings of the city.',
      type: 'experiencia',
      experienceCategory: 'Visitas TurÃ­sticas Privadas',
      subcategoriaTour: 'visita_privada',
      tramosPrecioJson: JSON.stringify([
        { min: 1, max: 2, precio: 90 },
        { min: 3, max: 6, precio: 70 },
      ]),
      price: 0,
      pricePerAdult: 90,
      priceVarByGroup: true,
      currency: 'BOB',
      modalidadReserva: 'instantanea',
      photoUrl: 'https://images.unsplash.com/photo-1564501049412-61c2a3083791?w=800',
      ratingAvg: 4.7,
      ratingCount: 14,
    },
    {
      socioId: premiumSocio.id,
      placeId: places[27].id,
      name: 'Experiencia Privada y de Lujo: GastronomÃ­a con Maridaje Premium',
      description: 'Cena privada de lujo con chef personal, sommelier y traslado en vehÃ­culo de alta gama.',
      descriptionEn: 'Private luxury dinner with personal chef, sommelier and high-end vehicle transfer.',
      type: 'experiencia',
      experienceCategory: 'Privado y de Lujo',
      subcategoriaTour: 'privada_lujo',
      tramosPrecioJson: JSON.stringify([
        { min: 1, max: 2, precio: 220 },
        { min: 3, max: 6, precio: 180 },
      ]),
      price: 0,
      pricePerAdult: 220,
      priceVarByGroup: true,
      currency: 'BOB',
      modalidadReserva: 'solicitud',
      photoUrl: 'https://images.unsplash.com/photo-1414235077428-338989a2e8c0?w=800',
      ratingAvg: 4.9,
      ratingCount: 9,
    },
    {
      socioId: empresaUser.id,
      placeId: places[70].id,
      name: 'Caminata Guiada por el Parque EcolÃ³gico',
      description: 'Caminata turÃ­stica con guÃ­a especializado por senderos y Ã¡reas verdes.',
      descriptionEn: 'Guided walking tour through trails and green areas.',
      type: 'experiencia',
      experienceCategory: 'Caminata TurÃ­stica',
      subcategoriaTour: 'caminata_turistica',
      tramosPrecioJson: JSON.stringify([
        { min: 1, max: 5, precio: 30 },
        { min: 6, max: 15, precio: 25 },
      ]),
      price: 0,
      pricePerAdult: 30,
      priceVarByGroup: true,
      currency: 'BOB',
      modalidadReserva: 'instantanea',
      photoUrl: 'https://images.unsplash.com/photo-1571896349842-33c89424de2d?w=800',
      ratingAvg: 4.4,
      ratingCount: 7,
    },
  ];

  const experiences: any[] = [];
  // Detalle de experiencia completado por el socio (mostrado en la pantalla de detalle)
  const experienceDetails: Record<number, Record<string, any>> = {
    0: {
      duration: '8 horas',
      minAge: 5,
      maxAge: 70,
      maxGroup: 15,
      guideLanguage: 'es',
      mobileTicket: true,
      advanceDays: 23,
      policiesJson: JSON.stringify(['GarantÃ­a de precio mÃ¡s bajo', 'CancelaciÃ³n gratuita']),
    },
    1: {
      duration: '2 horas',
      minAge: 18,
      maxAge: 80,
      maxGroup: 12,
      guideLanguage: 'es',
      mobileTicket: true,
      advanceDays: 15,
      policiesJson: JSON.stringify(['MenÃº fijo confirmado al reservar', 'Reembolso 50% hasta 24 h']),
    },
    2: {
      duration: '3 horas',
      minAge: 5,
      maxAge: 80,
      maxGroup: 20,
      guideLanguage: 'es',
      mobileTicket: true,
      advanceDays: 7,
      policiesJson: JSON.stringify(['Llegar 30 min antes', 'CancelaciÃ³n gratuita']),
    },
    3: {
      duration: '4 horas',
      minAge: 6,
      maxAge: 65,
      maxGroup: 18,
      guideLanguage: 'es',
      mobileTicket: true,
      advanceDays: 10,
      policiesJson: JSON.stringify(['Recomendado llevar agua', 'GarantÃ­a de precio mÃ¡s bajo']),
    },
    4: {
      duration: '1 hora',
      minAge: 12,
      maxAge: 60,
      maxGroup: 8,
      guideLanguage: 'es',
      mobileTicket: true,
      advanceDays: 30,
      policiesJson: JSON.stringify(['Prohibido para embarazadas', 'Reembolso 50% hasta 48 h']),
    },
    5: {
      duration: '3 horas',
      minAge: 8,
      maxAge: 80,
      maxGroup: 15,
      guideLanguage: 'es',
      mobileTicket: true,
      advanceDays: 5,
      policiesJson: JSON.stringify(['Entrada incluida', 'CancelaciÃ³n gratuita']),
    },
    6: {
      duration: '4 horas',
      minAge: 18,
      maxAge: 80,
      maxGroup: 10,
      guideLanguage: 'es',
      mobileTicket: true,
      advanceDays: 14,
      policiesJson: JSON.stringify(['CÃ³digo de vestimenta informal', 'Reembolso 50% hasta 24 h']),
    },
    7: {
      duration: '2 horas',
      minAge: 10,
      maxAge: 80,
      maxGroup: 16,
      guideLanguage: 'es',
      mobileTicket: true,
      advanceDays: 3,
      policiesJson: JSON.stringify(['Grupo reducido', 'CancelaciÃ³n gratuita']),
    },
  };

  for (let i = 0; i < experienceData.length; i++) {
    const created = await prisma.product.create({
      data: { ...experienceData[i], ...(experienceDetails[i] ?? {}) },
    });
    experiences.push(created);
  }
  console.log(`Created ${experiences.length} home experiences`);

  // DuraciÃ³n real en dÃ­as + colecciÃ³n curada "Experiencias imprescindibles"
  const essentialProductIdx = [0, 1, 3, 4, 8, 10];
  const duracionDiasByIdx: Record<number, number> = { 0: 3, 8: 3 };
  for (let i = 0; i < experiences.length; i++) {
    await prisma.product.update({
      where: { id: experiences[i].id },
      data: {
        duracionDias: duracionDiasByIdx[i] ?? 1,
        esImprescindible: essentialProductIdx.includes(i),
      },
    });
  }
  console.log('Updated experience duracionDias & esImprescindible');

  // â”€â”€ Slots de disponibilidad ("Reserva tu lugar") â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€
  const isoDate = (d: Date) =>
    `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
  const slotTimes = ['09:00', '14:00', '18:00'];
  for (let i = 0; i < experiences.length; i++) {
    const base = new Date(now.getTime() + ((i % 3) + 1) * 86400000);
    await prisma.productSlot.create({
      data: {
        productId: experiences[i].id,
        date: isoDate(base),
        time: slotTimes[i % slotTimes.length],
        capacity: 10,
      },
    });
    await prisma.productSlot.create({
      data: {
        productId: experiences[i].id,
        date: isoDate(new Date(base.getTime() + 86400000)),
        time: slotTimes[(i + 1) % slotTimes.length],
        capacity: 10,
      },
    });
  }
  console.log(`Created ${experiences.length * 2} product slots`);

  // â”€â”€ Product Reviews â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€
  const reviewCombos: Array<[number, string, number, string]> = [
    [0, usuario1.id, 5, 'IncreÃ­ble, el espejo de agua es de otro mundo.'],
    [0, usuario2.id, 5, 'GuÃ­as excelentes y organizaciÃ³n impecable.'],
    [0, usuario3.id, 4, 'Muy lindo, aunque el viaje fue algo largo.'],
    [1, usuario1.id, 5, 'La mejor cata que he probado en Bolivia.'],
    [1, usuario2.id, 5, 'Comida increÃ­ble y buen maridaje.'],
    [2, usuario1.id, 5, 'Vistas espectaculares al atardecer.'],
    [2, usuario3.id, 4, 'Muy recomendado, ideal para fotos.'],
    [4, usuario2.id, 5, 'Aventura Ãºnica con total seguridad.'],
    [4, usuario3.id, 4, 'Emocionante, vale cada centavo.'],
    [6, usuario1.id, 5, 'Noche perfecta con buena mÃºsica.'],
  ];

  for (const [expIdx, userId, rating, comment] of reviewCombos) {
    await prisma.productReview.create({
      data: {
        productId: experiences[expIdx].id,
        userId,
        rating,
        comment,
        status: 'PUBLISHED',
      },
    });
  }
  console.log(`Created ${reviewCombos.length} product reviews`);

  // â”€â”€ PolÃ­ticas de cancelaciÃ³n (plantillas reutilizables) â”€â”€â”€â”€â”€â”€â”€â”€â”€
  const RULES = {
    flexible: JSON.stringify([
      { hastaHoras: 72, reembolso: 100 },
      { hastaHoras: 24, reembolso: 50 },
      { reembolso: 0 },
    ]),
    estandar: JSON.stringify([
      { hastaHoras: 48, reembolso: 100 },
      { hastaHoras: 24, reembolso: 50 },
      { reembolso: 0 },
    ]),
    estricta: JSON.stringify([
      { hastaHoras: 48, reembolso: 50 },
      { reembolso: 0 },
    ]),
  };
  const policyNames: Record<string, string> = {
    flexible: 'Flexible',
    estandar: 'EstÃ¡ndar',
    estricta: 'Estricta',
  };
  const policyDescs: Record<string, string> = {
    flexible: 'Reembolso 100% hasta 72h, 50% hasta 24h, 0% despuÃ©s',
    estandar: 'Reembolso 100% hasta 48h, 50% hasta 24h, 0% despuÃ©s',
    estricta: 'Reembolso 50% hasta 48h, 0% despuÃ©s',
  };
  const policyRows: Record<string, string> = {};
  for (const [key, rules] of Object.entries(RULES)) {
    const existing = await prisma.cancellationPolicy.findFirst({
      where: { name: policyNames[key] },
    });
    if (existing) {
      policyRows[key] = existing.id;
    } else {
      const pol = await prisma.cancellationPolicy.create({
        data: {
          name: policyNames[key],
          description: policyDescs[key],
          rulesJson: rules,
        },
      });
      policyRows[key] = pol.id;
    }
  }
  console.log('Created cancellation policies');

  // â”€â”€ Productos hospedaje (hoteles) â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€
  // 1 producto hospedaje por hotel con los campos de la tarjeta de hotel.
  const hotelProductSeeds = [
    {
      placeName: 'Hotel Cortez',
      name: 'Habitación Superior',
      price: 80,
      capacity: 2,
      caracteristicas: 'Hotel histórico en el centro de Santa Cruz, con restaurante y servicio ejecutivo.',
      comodidades: ['wifi', 'restaurante', 'parqueo', 'bar'],
      tipoPropiedad: 'hotel',
      estrellas: 5,
      textoPrecio: 'Precio por noche (incluye comisiones)',
      cashbackActivo: true,
      cashbackPorcentaje: 5,
      premiado: false,
      tieneOferta: false,
      reembolsable: false,
      pagoDiferido: false,
    },
    {
      placeName: 'Los Tajibos, Santa Cruz de la Sierra',
      name: 'Habitación Deluxe',
      price: 140,
      capacity: 2,
      caracteristicas: 'Hotel de referencia en Equipetrol con piscina, restaurante, spa y amplios jardines.',
      comodidades: ['wifi', 'piscina', 'parqueo', 'restaurante', 'gimnasio', 'spa', 'bar', 'negocio'],
      tipoPropiedad: 'hotel',
      estrellas: 5,
      textoPrecio: 'Precio por noche (impuestos no incluidos)',
      cashbackActivo: true,
      cashbackPorcentaje: 8,
      premiado: false,
      tieneOferta: false,
      reembolsable: false,
      pagoDiferido: false,
    },
    {
      placeName: 'ibis Santa Cruz de la Sierra',
      name: 'Habitación Económica',
      price: 60,
      capacity: 2,
      caracteristicas: 'Hotel de diseño sobre la Av. Cristóbal de Mendoza, económico y bien comunicado.',
      comodidades: ['wifi', 'desayuno', 'restaurante'],
      tipoPropiedad: 'hotel',
      estrellas: 3,
      textoPrecio: 'Precio por noche (incluye comisiones)',
      cashbackActivo: false,
      cashbackPorcentaje: null,
      premiado: false,
      tieneOferta: false,
      reembolsable: true,
      pagoDiferido: false,
    },
    {
      placeName: 'Cosmopolitano Hotel Boutique',
      name: 'Habitación Boutique',
      price: 90,
      capacity: 2,
      caracteristicas: 'Hotel boutique en el casco histórico, con cafetería, repostería y estilo contemporáneo.',
      comodidades: ['wifi', 'desayuno', 'aire', 'accesible'],
      tipoPropiedad: 'hotel',
      estrellas: 4,
      textoPrecio: 'Precio por noche (con desayuno)',
      cashbackActivo: true,
      cashbackPorcentaje: 5,
      premiado: true,
      tieneOferta: false,
      reembolsable: true,
      pagoDiferido: true,
    },
    {
      placeName: 'Yotau All Suites Hotel',
      name: 'Suite Familiar',
      price: 120,
      capacity: 4,
      caracteristicas: 'Hotel de suites en el centro con desayuno incluido, gimnasio y servicio de mayordomía.',
      comodidades: ['wifi', 'desayuno', 'parqueo', 'restaurante', 'bar', 'gimnasio'],
      tipoPropiedad: 'hotel',
      estrellas: 4,
      textoPrecio: 'Precio por noche (impuestos no incluidos)',
      cashbackActivo: true,
      cashbackPorcentaje: 10,
      premiado: false,
      tieneOferta: true,
      reembolsable: false,
      pagoDiferido: false,
    },
    {
      placeName: 'Alfonsina Hotel Boutique by Inboccalupo',
      name: 'Habitación Doble',
      price: 35,
      capacity: 2,
      caracteristicas: 'Hotel boutique con terraza, restaurante y desayuno cruceño en Equipetrol.',
      comodidades: ['wifi', 'desayuno'],
      tipoPropiedad: 'hotel',
      estrellas: 4,
      textoPrecio: 'Precio por noche (incluye comisiones)',
      cashbackActivo: false,
      cashbackPorcentaje: null,
      premiado: false,
      tieneOferta: false,
      reembolsable: true,
      pagoDiferido: false,
    },
    {
      placeName: 'Hotel Terranova Suites',
      name: 'Habitación con Patio',
      price: 50,
      capacity: 3,
      caracteristicas: 'Suites amplias junto al séptimo anillo, con piscina, restaurante y estacionamiento.',
      comodidades: ['wifi', 'parqueo', 'piscina'],
      tipoPropiedad: 'hotel',
      estrellas: 4,
      textoPrecio: 'Precio por noche (incluye comisiones)',
      cashbackActivo: true,
      cashbackPorcentaje: 3,
      premiado: true,
      tieneOferta: false,
      reembolsable: false,
      pagoDiferido: true,
    },
    {
      placeName: 'Hotel Camino Real',
      name: 'Habitación Negocios',
      price: 85,
      capacity: 3,
      caracteristicas: 'Hotel clásico sobre la Av. San Martín con restaurante, bar y salones para eventos.',
      comodidades: ['wifi', 'piscina', 'parqueo', 'restaurante', 'negocio'],
      tipoPropiedad: 'hotel',
      estrellas: 4,
      textoPrecio: 'Precio por noche (incluye comisiones)',
      cashbackActivo: true,
      cashbackPorcentaje: 6,
      premiado: false,
      tieneOferta: true,
      reembolsable: false,
      pagoDiferido: false,
    },
    {
      placeName: 'Marriott Santa Cruz de la Sierra Hotel',
      name: 'Habitación Superior',
      price: 110,
      capacity: 2,
      caracteristicas: 'Hotel internacional en el cuarto anillo, con centro de negocios, piscina y restaurantes.',
      comodidades: ['wifi', 'restaurante', 'bar', 'gimnasio', 'aire', 'piscina'],
      tipoPropiedad: 'hotel',
      estrellas: 5,
      textoPrecio: 'Precio por noche (impuestos no incluidos)',
      cashbackActivo: false,
      cashbackPorcentaje: null,
      premiado: false,
      tieneOferta: false,
      reembolsable: true,
      pagoDiferido: false,
    },
    {
      placeName: 'Hotel Novotel SCZ',
      name: 'Habitación Superior',
      price: 70,
      capacity: 2,
      caracteristicas: 'Hotel contemporáneo en el centro con restaurante, gimnasio y salas de reuniones.',
      comodidades: ['wifi', 'desayuno', 'mascotas', 'accesible'],
      tipoPropiedad: 'hotel',
      estrellas: 4,
      textoPrecio: 'Precio por noche (con desayuno)',
      cashbackActivo: true,
      cashbackPorcentaje: 7,
      premiado: false,
      tieneOferta: false,
      reembolsable: true,
      pagoDiferido: true,
    },
    {
      placeName: 'Swissotel Santa Cruz de la Sierra',
      name: 'Suite Panorámica',
      price: 150,
      capacity: 2,
      caracteristicas: 'Hotel de cinco estrellas con spa, piscina climatizada y varias opciones de restauración.',
      comodidades: ['wifi', 'piscina', 'parqueo', 'restaurante', 'gimnasio', 'spa', 'bar', 'negocio'],
      tipoPropiedad: 'hotel',
      estrellas: 5,
      textoPrecio: 'Precio por noche (impuestos no incluidos)',
      cashbackActivo: true,
      cashbackPorcentaje: 12,
      premiado: true,
      tieneOferta: true,
      reembolsable: false,
      pagoDiferido: true,
    },
    {
      placeName: 'Hampton by Hilton Santa Cruz/Equipetrol',
      name: 'Habitación Estándar',
      price: 25,
      capacity: 1,
      caracteristicas: 'Hotel de negocios en Equipetrol con desayuno incluido y acceso al centro comercial cercano.',
      comodidades: ['wifi', 'desayuno', 'bar'],
      tipoPropiedad: 'hotel',
      estrellas: 4,
      textoPrecio: 'Precio por noche (incluye comisiones)',
      cashbackActivo: false,
      cashbackPorcentaje: null,
      premiado: false,
      tieneOferta: false,
      reembolsable: false,
      pagoDiferido: false,
    },
  ];

  for (const seed of hotelProductSeeds) {
    const place = places.find((p: any) => p.name === seed.placeName);
    if (!place) continue;
    await prisma.product.create({
      data: {
        socioId: premiumSocio.id,
        placeId: place.id,
        type: 'hospedaje',
        name: seed.name,
        description: place.description,
        descriptionEn: place.descriptionEn,
        price: seed.price,
        currency: 'BOB',
        capacity: seed.capacity,
        modalidadReserva: 'instantanea',
        policyId: policyRows.estandar,
        caracteristicas: seed.caracteristicas,
        comodidadesJson: JSON.stringify(seed.comodidades),
        tipoPropiedad: seed.tipoPropiedad,
        estrellas: seed.estrellas,
        textoPrecio: seed.textoPrecio,
        cashbackActivo: seed.cashbackActivo,
        cashbackPorcentaje: seed.cashbackPorcentaje,
        premiado: seed.premiado,
        tieneOferta: seed.tieneOferta,
        reembolsable: seed.reembolsable,
        pagoDiferido: seed.pagoDiferido,
        priceUpdatedAt: new Date(),
      },
    });
  }
  console.log(`Created ${hotelProductSeeds.length} hotel products`);

  // â”€â”€ Mesas de restaurantes (colecciÃ³n "Restaurantes") â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€
  // 1 producto type 'mesa' por restaurante con modalidad de reserva
  // 4 instantanea / 3 solicitud / 2 ninguna (informativa, sin reserva).
  const catBySlug = new Map(categories.map((c: any) => [c.slug, c.id]));
  const restaurantProductSeeds = [
    { placeName: 'Restaurante Mar y Fuego', name: 'Mesa para 4 personas', price: 110, capacity: 4, modalidadReserva: 'solicitud', cocinaSlug: 'cocina-mariscos', cashbackActivo: true, cashbackPorcentaje: 5, comodidades: ['aire', 'parqueo', 'música', 'barra', 'reservas'], caracteristicas: 'Parrilla y cocina de mar en la zona norte, con cortes a la brasa y mariscos frescos.', photoUrl: 'https://images.unsplash.com/photo-1504674900247-0877df9cc836?w=800' },
    { placeName: 'La Casa del Camba', name: 'Mesa para 2 personas', price: 60, capacity: 2, modalidadReserva: 'instantanea', cocinaSlug: 'cocina-boliviana', cashbackActivo: true, cashbackPorcentaje: 5, comodidades: ['wifi', 'aire', 'terraza', 'música'], caracteristicas: 'Comida cruceña tradicional con anticuchos, saice y majadito, atención familiar y ambiente criollo.', photoUrl: 'https://images.unsplash.com/photo-1552566626-52f8b828add9?w=800' },
    { placeName: 'La Tabla Boulevard', name: 'Mesa para 6 personas', price: 70, capacity: 6, modalidadReserva: 'solicitud', cocinaSlug: 'cocina-parrilla', cashbackActivo: false, cashbackPorcentaje: null, comodidades: ['aire', 'parqueo', 'reservas', 'música', 'niños'], caracteristicas: 'Parrilla sobre la Av. San Martín con carnes a la brasa, entrada y ambiente informal.', photoUrl: 'https://images.unsplash.com/photo-1558030006-450675393462?w=800' },
    { placeName: 'La Petilla', name: 'Mesa para 2 personas', price: 55, capacity: 2, modalidadReserva: 'instantanea', cocinaSlug: 'cocina-boliviana', cashbackActivo: true, cashbackPorcentaje: 5, comodidades: ['wifi', 'aire', 'terraza', 'reservas'], caracteristicas: 'Cocina cruceña clásica en pleno centro, referente para saice, majadito y pique.', photoUrl: 'https://images.unsplash.com/photo-1543353071-873f17a7a088?w=800' },
    { placeName: 'Mangarosa Brasserie', name: 'Mesa para 4 personas', price: 85, capacity: 4, modalidadReserva: 'solicitud', cocinaSlug: 'cocina-internacional', cashbackActivo: true, cashbackPorcentaje: 8, comodidades: ['wifi', 'aire', 'reservas', 'música', 'cócteles'], caracteristicas: 'Brasserie de fusión con cocina de autor, coctelería y brunch sobre la Av. San Martín.', photoUrl: 'https://images.unsplash.com/photo-1414235077428-338989a2e8c0?w=800' },
    { placeName: 'Pollos Campeón - Sucursal Cañoto', name: 'Mesa para 4 personas', price: 30, capacity: 4, modalidadReserva: 'ninguna', cocinaSlug: 'cocina-comida-rapida', cashbackActivo: false, cashbackPorcentaje: null, comodidades: ['wifi', 'aire', 'delivery', 'niños', 'música'], caracteristicas: 'Pollos a la brasa y comida rápida boliviana con ejecutivo familiar y servicio al paso. Solo información, sin reserva online.', photoUrl: 'https://images.unsplash.com/photo-1568901346375-23c9450c58cd?w=800' },
    { placeName: 'Green Lovers', name: 'Mesa para 4 personas', price: 45, capacity: 4, modalidadReserva: 'instantanea', cocinaSlug: 'cocina-vegetariana-vegana', cashbackActivo: false, cashbackPorcentaje: null, comodidades: ['wifi', 'aire', 'terraza', 'vegana'], caracteristicas: 'Restaurante vegano con platos de temporada, bowls y opciones sin gluten.', photoUrl: 'https://images.unsplash.com/photo-1546069901-ba9599a7e63c?w=800' },
    { placeName: 'Bravissimo', name: 'Mesa para 2 personas', price: 95, capacity: 2, modalidadReserva: 'instantanea', cocinaSlug: 'cocina-internacional', cashbackActivo: true, cashbackPorcentaje: 10, comodidades: ['wifi', 'aire', 'barra', 'delivery'], caracteristicas: 'Trattoria italiana en el centro con pastas, pizzas al horno y carta de vinos.', photoUrl: 'https://images.unsplash.com/photo-1579584425555-c3ce17fd4351?w=800' },
    { placeName: 'Pekelicious Cafetería - Pastelería', name: 'Mesa para 2 personas', price: 25, capacity: 2, modalidadReserva: 'ninguna', cocinaSlug: 'cocina-postres', cashbackActivo: false, cashbackPorcentaje: null, comodidades: ['wifi', 'aire', 'terraza', 'niños'], caracteristicas: 'Cafetería y pastelería con repostería artesanal, tortas a medida y café de especialidad. Solo información, sin reserva online.', photoUrl: 'https://images.unsplash.com/photo-1551024506-0bccd828d307?w=800' },
  ];

  for (const seed of restaurantProductSeeds) {
    const place = places.find((p: any) => p.name === seed.placeName);
    if (!place) continue;
    await prisma.product.create({
      data: {
        socioId: premiumSocio.id,
        placeId: place.id,
        type: 'mesa',
        name: seed.name,
        description: place.description,
        descriptionEn: place.descriptionEn,
        price: seed.price,
        currency: 'BOB',
        capacity: seed.capacity,
        modalidadReserva: seed.modalidadReserva,
        policyId: seed.modalidadReserva === 'ninguna' ? null : policyRows.estandar,
        caracteristicas: seed.caracteristicas,
        comodidadesJson: JSON.stringify(seed.comodidades),
        textoPrecio: 'Precio promedio por persona',
        tipoCocinaId: catBySlug.get(seed.cocinaSlug) ?? null,
        cashbackActivo: seed.cashbackActivo,
        cashbackPorcentaje: seed.cashbackPorcentaje,
        premiado: false,
        tieneOferta: false,
        reembolsable: true,
        pagoDiferido: false,
        photoUrl: seed.photoUrl,
        priceUpdatedAt: new Date(),
      },
    });
  }
  console.log(`Created ${restaurantProductSeeds.length} restaurant mesa products`);

  // â”€â”€ Reservas de ejemplo (todos los estados del ciclo de vida) â”€â”€â”€â”€â”€â”€â”€â”€â”€
  // Fase 1: productId; el app legacy tambiÃ©n envÃ­a placeId (se resuelve a producto).
  const hotelProducts = await prisma.product.findMany({ where: { type: 'hospedaje' } });
  const mesaProducts = await prisma.product.findMany({ where: { type: 'mesa' } });
  if (experiences.length >= 6 && hotelProducts.length >= 3 && mesaProducts.length >= 8) {
    const usdRate = 6.96;
    const round2 = (n: number) => Math.round(n * 100) / 100;
    const toUsd = (bob: number) => round2(bob / usdRate);
    const commission = (sub: number) => round2(sub * 0.1);

    const isoD = (d: Date) =>
      `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
    const d7ago = new Date(now.getTime() - 7 * 86400000);
    const d3ago = new Date(now.getTime() - 3 * 86400000);
    const d1ago = new Date(now.getTime() - 1 * 86400000);
    const dpend = new Date(now.getTime() + 1 * 86400000);
    const timeSlot = '19:00';

    const escrowPay = (
      id: string,
      reservationId: string,
      userId: string,
      productName: string,
      bobAmount: number,
      status: string,
      timestamps: { paidAt?: Date; heldAt?: Date; releasedAt?: Date; refundedAt?: Date },
    ) =>
      prisma.payment.create({
        data: {
          id,
          userId,
          reservationId,
          amount: toUsd(bobAmount),
          currency: 'USD',
          description: `Reserva: ${productName}`,
          type: 'reservation',
          referenceId: reservationId,
          provider: 'stripe',
          idempotencyKey: `seed:${id}`,
          subtotal: bobAmount,
          commissionRate: 0.1,
          commissionAmount: commission(bobAmount),
          exchangeRateSnapshot: usdRate,
          status,
          paidAt: timestamps.paidAt,
          heldAt: timestamps.heldAt,
          releasedAt: timestamps.releasedAt,
          refundedAt: timestamps.refundedAt,
        },
      });

    // 1. InstantÃ¡nea pendiente de pago â†’ botÃ³n "Pagar con QR".
    const exp0 = hotelProducts[1];
    const totalR1 = round2(Number(exp0.price) * 2);
    const r1 = await prisma.reservation.create({
      data: {
        userId: usuario1.id,
        productId: exp0.id,
        placeId: exp0.placeId,
        date: dpend,
        time: timeSlot,
        partySize: 2,
        status: 'pending',
        modalidad: 'instantanea',
        responseDeadline: new Date(now.getTime() + 15 * 60 * 1000),
        totalAmount: totalR1,
        notes: 'Dos boletos, salida temprano.',
        contactPhone: '591 70000123',
      },
    });
    await prisma.payment.create({
      data: {
        id: 'PAY-SEED-1',
        userId: usuario1.id,
        reservationId: r1.id,
        amount: toUsd(totalR1),
        currency: 'USD',
        description: `Reserva: ${exp0.name}`,
        type: 'reservation',
        referenceId: r1.id,
        provider: 'qr_banco_local',
        idempotencyKey: 'seed:PAY-SEED-1',
        subtotal: totalR1,
        commissionRate: 0.1,
        commissionAmount: commission(totalR1),
        exchangeRateSnapshot: usdRate,
        qrData: 'SEED-QR-TEST',
        status: 'pending',
      },
    });

    // 2. Solicitud pendiente (esperando respuesta del socio, sin pago).
    const mesaSol = mesaProducts[2];
    const r2 = await prisma.reservation.create({
      data: {
        userId: usuario2.id,
        productId: mesaSol.id,
        placeId: mesaSol.placeId,
        date: dpend,
        time: '20:30',
        partySize: 6,
        status: 'pending',
        modalidad: 'solicitud',
        responseDeadline: new Date(now.getTime() + 24 * 60 * 60 * 1000),
        totalAmount: round2(Number(mesaSol.price) * 6),
        notes: 'CumpleaÃ±os, mesa al fondo.',
        contactPhone: '591 70000234',
      },
    });

    // 3. Solicitud confirmada â†’ pago en escrow (held), esperando servicio.
    const mesaElPalmar = mesaProducts[0];
    const totalR3 = round2(Number(mesaElPalmar.price) * 2);
    const r3 = await prisma.reservation.create({
      data: {
        userId: usuario1.id,
        productId: mesaElPalmar.id,
        placeId: mesaElPalmar.placeId,
        date: d1ago,
        time: timeSlot,
        partySize: 2,
        status: 'confirmed',
        modalidad: 'solicitud',
        responseDeadline: new Date(d1ago.getTime() + 24 * 60 * 60 * 1000),
        respondedAt: d1ago,
        confirmedAt: new Date(d1ago.getTime() + 60 * 60 * 1000),
        totalAmount: totalR3,
        notes: 'Mesa junto a la ventana.',
        contactPhone: '591 70000123',
      },
    });
    await escrowPay('PAY-SEED-2', r3.id, usuario1.id, mesaElPalmar.name, totalR3, 'held', {
      paidAt: new Date(d1ago.getTime() + 90 * 60 * 1000),
      heldAt: new Date(d1ago.getTime() + 90 * 60 * 1000),
    });

    // 4. Solicitud rechazada por el socio.
    const mesaHuerta = mesaProducts[4];
    const r4 = await prisma.reservation.create({
      data: {
        userId: usuario3.id,
        productId: mesaHuerta.id,
        placeId: mesaHuerta.placeId,
        date: dpend,
        time: '13:00',
        partySize: 2,
        status: 'rejected',
        modalidad: 'solicitud',
        responseDeadline: new Date(now.getTime() + 24 * 60 * 60 * 1000),
        respondedAt: now,
        totalAmount: round2(Number(mesaHuerta.price) * 2),
        notes: 'MenÃº ejecutivo.',
      },
    });

    // 5. Reserva completada â†’ pago liberado (released).
    const hotel1 = hotelProducts[0];
    const totalR5 = round2(Number(hotel1.price) * 2);
    const r5 = await prisma.reservation.create({
      data: {
        userId: usuario1.id,
        productId: hotel1.id,
        placeId: hotel1.placeId,
        date: d7ago,
        time: '14:00',
        partySize: 2,
        status: 'completed',
        modalidad: 'instantanea',
        totalAmount: totalR5,
        completedAt: new Date(d7ago.getTime() + 3 * 86400000),
        contactPhone: '591 70000123',
      },
    });
    await escrowPay('PAY-SEED-3', r5.id, usuario1.id, hotel1.name, totalR5, 'released', {
      paidAt: d7ago,
      heldAt: d7ago,
      releasedAt: new Date(d7ago.getTime() + 3 * 86400000),
    });

    // 6. Reserva cancelada â†’ pago reembolsado (refunded).
    const exp3 = hotelProducts[2];
    const totalR6 = round2(Number(exp3.price) * 2);
    const r6 = await prisma.reservation.create({
      data: {
        userId: usuario2.id,
        productId: exp3.id,
        placeId: exp3.placeId,
        date: d3ago,
        time: '09:30',
        partySize: 2,
        status: 'cancelled',
        modalidad: 'instantanea',
        totalAmount: totalR6,
        cancelledAt: new Date(d3ago.getTime() + 86400000),
        cancelReason: 'Cambio de planes del usuario',
      },
    });
    await escrowPay('PAY-SEED-4', r6.id, usuario2.id, exp3.name, totalR6, 'refunded', {
      paidAt: d3ago,
      heldAt: d3ago,
      refundedAt: new Date(d3ago.getTime() + 86400000),
    });

    // 7. Reserva expirada (no se pagÃ³ a tiempo) â†’ pago cancelado.
    const exp5 = mesaProducts[7];
    const totalR7 = round2(Number(exp5.price) * 2);
    const r7 = await prisma.reservation.create({
      data: {
        userId: usuario3.id,
        productId: exp5.id,
        placeId: exp5.placeId,
        date: d3ago,
        time: timeSlot,
        partySize: 2,
        status: 'expirada',
        modalidad: 'instantanea',
        totalAmount: totalR7,
      },
    });
    await escrowPay('PAY-SEED-5', r7.id, usuario3.id, exp5.name, totalR7, 'cancelled', {});

    // 8. No-show: la reserva se mantuvo retenida y el servicio no se prestÃ³.
    const exp2 = mesaProducts[6];
    const totalR8 = round2(Number(exp2.price) * 3);
    const r8 = await prisma.reservation.create({
      data: {
        userId: usuario2.id,
        productId: exp2.id,
        placeId: exp2.placeId,
        date: d7ago,
        time: '16:30',
        partySize: 3,
        status: 'no_show',
        modalidad: 'instantanea',
        totalAmount: totalR8,
      },
    });
    await escrowPay('PAY-SEED-6', r8.id, usuario2.id, exp2.name, totalR8, 'held', {
      paidAt: new Date(d7ago.getTime() + 3600000),
      heldAt: new Date(d7ago.getTime() + 3600000),
    });

    console.log(`Created 8 example reservations (pending, solicitud, confirmed, rejected, completed, cancelled, expirada, no_show)`);
  } else {
    console.warn('Skipped example reservations: seed de productos insuficiente');
  }

  // ———— Soporte y resolución de conflictos (Módulo 7) ————
  try {
    const firstReservation = await prisma.reservation.findFirst({
      orderBy: { createdAt: 'asc' },
    });
    if (firstReservation) {
      const user = await prisma.user.findUnique({ where: { id: firstReservation.userId } });
      const ticket = await prisma.supportTicket.create({
        data: {
          userId: firstReservation.userId,
          reservationId: firstReservation.id,
          type: 'reservation',
          subject: 'Mi reserva no aparece confirmada',
          description: 'Reservé una mesa el sábado pasado y el pago aparece retenido. Ya no aparece confirmada.',
        },
      });
      await prisma.supportTicketMessage.create({
        data: {
          ticketId: ticket.id,
          authorId: user?.id ?? firstReservation.userId,
          body: 'Reservé una mesa el sábado pasado y el pago aparece retenido. Ya no aparece confirmada.',
        },
      });
      console.log(`Created 1 example support ticket (${ticket.id})`);
    }
  } catch (e) {
    console.warn('Skipped example support ticket:', (e as Error).message);
  }

  // â”€â”€ Fotos especÃ­ficas de hoteles y plaza â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€
  const placePhotoOverride: Record<string, string[]> = {
    'Plaza 24 de Septiembre': [
      'https://images.unsplash.com/photo-1533090161767-e6ffed986c88?w=800',
      'https://images.unsplash.com/photo-1515886657613-9f3515b0c78f?w=800',
    ],
    'Hotel Cortez': [
      'https://images.unsplash.com/photo-1566073771259-6a8506099945?w=800',
      'https://images.unsplash.com/photo-1582719508461-905c673771fd?w=800',
    ],
    'Los Tajibos, Santa Cruz de la Sierra': [
      'https://images.unsplash.com/photo-1571003123894-1f0594d2b5d9?w=800',
      'https://images.unsplash.com/photo-1551882547-ff40c63fe5fa?w=800',
    ],
    'ibis Santa Cruz de la Sierra': [
      'https://images.unsplash.com/photo-1522708323590-d24dbb6b0267?w=800',
      'https://images.unsplash.com/photo-1505693416388-ac5ce068fe85?w=800',
    ],
    'Cosmopolitano Hotel Boutique': [
      'https://images.unsplash.com/photo-1540518614846-7eded433c457?w=800',
      'https://images.unsplash.com/photo-1578683010236-d716f9a3f461?w=800',
    ],
    'Yotau All Suites Hotel': [
      'https://images.unsplash.com/photo-1542314831-068cd1dbfeeb?w=800',
      'https://images.unsplash.com/photo-1582719471384-894fbb16e074?w=800',
    ],
    'Alfonsina Hotel Boutique by Inboccalupo': [
      'https://images.unsplash.com/photo-1541167760496-1628856ab772?w=800',
      'https://images.unsplash.com/photo-1571896349842-33c89424de2d?w=800',
    ],
    'Hotel Terranova Suites': [
      'https://images.unsplash.com/photo-1512918728675-ed5a9ecdebfd?w=800',
      'https://images.unsplash.com/photo-1493809842364-78817add7ffb?w=800',
    ],
    'Hotel Camino Real': [
      'https://images.unsplash.com/photo-1590490360182-c33d57733427?w=800',
      'https://images.unsplash.com/photo-1595576508898-0ad5c789a61?w=800',
    ],
    'Marriott Santa Cruz de la Sierra Hotel': [
      'https://images.unsplash.com/photo-1618773928121-c32242e63f39?w=800',
      'https://images.unsplash.com/photo-1590490360182-c33d57733427?w=800',
    ],
    'Hotel Novotel SCZ': [
      'https://images.unsplash.com/photo-1470770841072-f978cf4d019e?w=800',
      'https://images.unsplash.com/photo-1500530855697-b586d89ba3ee?w=800',
    ],
    'Swissotel Santa Cruz de la Sierra': [
      'https://images.unsplash.com/photo-1566073771259-6a8506099945?w=800',
      'https://images.unsplash.com/photo-1551882547-ff40c63fe5fa?w=800',
    ],
    'Hampton by Hilton Santa Cruz/Equipetrol': [
      'https://images.unsplash.com/photo-1555854877-bab0e564b8d5?w=800',
      'https://images.unsplash.com/photo-1520277739336-7bf67edfa768?w=800',
    ],
    'La Petilla': [
      'https://images.unsplash.com/photo-1543353071-873f17a7a088?w=800',
      'https://images.unsplash.com/photo-1552566626-52f8b828add9?w=800',
    ],
    'Bravissimo': [
      'https://images.unsplash.com/photo-1579584425555-c3ce17fd4351?w=800',
      'https://images.unsplash.com/photo-1553621042-f6e147245754?w=800',
    ],
    'Green Lovers': [
      'https://images.unsplash.com/photo-1546069901-ba9599a7e63c?w=800',
      'https://images.unsplash.com/photo-1512621776951-a57141f2eefd?w=800',
    ],
    'Pollos Campeón - Sucursal Cañoto': [
      'https://images.unsplash.com/photo-1568901346375-23c9450c58cd?w=800',
      'https://images.unsplash.com/photo-1553979459-d2229ba7433b?w=800',
    ],
    'Restaurante Mar y Fuego': [
      'https://images.unsplash.com/photo-1504674900247-0877df9cc836?w=800',
      'https://images.unsplash.com/photo-1559737558-2f5a35f4523b?w=800',
    ],
    'Pekelicious Cafetería - Pastelería': [
      'https://images.unsplash.com/photo-1551024506-0bccd828d307?w=800',
      'https://images.unsplash.com/photo-1486427944299-d1955d23e34d?w=800',
    ],
  };
  for (const [placeName, urls] of Object.entries(placePhotoOverride)) {
    const place = places.find((p: any) => p.name === placeName);
    if (!place) continue;
    await prisma.placePhoto.deleteMany({ where: { placeId: place.id } });
    for (let i = 0; i < urls.length; i++) {
      await prisma.placePhoto.create({
        data: {
          placeId: place.id,
          url: urls[i],
          altText: `Foto de ${placeName}`,
          displayOrder: i + 1,
        },
      });
    }
  }
  console.log(`Updated photos for ${Object.keys(placePhotoOverride).length} places`);

  // â”€â”€ GamificaciÃ³n â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€
  const badgeDefs = [
    { key: 'explorador', name: 'Explorador', nameEn: 'Explorer', description: 'Completa tu primera reserva', descriptionEn: 'Complete your first booking', icon: 'explore', condition: 'reservations>=1', points: 100 },
    { key: 'viajero-frecuente', name: 'Viajero Frecuente', nameEn: 'Frequent Traveler', description: 'Completa 5 reservas', descriptionEn: 'Complete 5 bookings', icon: 'flight', condition: 'reservations>=5', points: 250 },
    { key: 'aventurero', name: 'Aventurero', nameEn: 'Adventurer', description: 'Completa 10 reservas', descriptionEn: 'Complete 10 bookings', icon: 'hiking', condition: 'reservations>=10', points: 500 },
    { key: 'reviewer', name: 'CrÃ­tico TurÃ­stico', nameEn: 'Travel Critic', description: 'Publica 3 reseÃ±as', descriptionEn: 'Publish 3 reviews', icon: 'rate_review', condition: 'reviews>=3', points: 150 },
    { key: 'coleccionista', name: 'Coleccionista', nameEn: 'Collector', description: 'Guarda 5 favoritos', descriptionEn: 'Save 5 favorites', icon: 'favorite', condition: 'favorites>=5', points: 100 },
  ];
  const badges = await Promise.all(
    badgeDefs.map((b) =>
      prisma.badge.upsert({
        where: { key: b.key },
        update: b,
        create: b,
      }),
    ),
  );
  const badgeByKey = Object.fromEntries(badges.map((b) => [b.key, b]));

  await prisma.userBadge.createMany({
    data: [
      { userId: usuario1.id, badgeId: badgeByKey.explorador.id },
      { userId: usuario1.id, badgeId: badgeByKey.reviewer.id },
      { userId: usuario1.id, badgeId: badgeByKey.coleccionista.id },
      { userId: usuario2.id, badgeId: badgeByKey.explorador.id },
      { userId: usuario2.id, badgeId: badgeByKey.reviewer.id },
      { userId: usuario3.id, badgeId: badgeByKey.explorador.id },
    ],
  });
  await prisma.user.updateMany({
    where: { id: { in: [usuario1.id, usuario2.id, usuario3.id] } },
    data: { points: { increment: 350 } },
  });
  console.log(`Created ${badges.length} badges`);

  // â”€â”€ ConfiguraciÃ³n de plataforma â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€
  const platformConfigs = [
    // Tasa de conversiÃ³n BOB â†’ USD para cobros con proveedores en USD
    // (stripe / paypal). El QR del banco opera en BOB y no usa esta tasa.
    { key: 'exchange_rate_usd_bob', value: '6.96' },
    { key: 'commission_rate', value: '0.1' },
    { key: 'instantanea_payment_minutes', value: '15' },
    // Horas que el pago queda "held" tras completar/no-show antes de que el
    // cron lo libere automáticamente al socio (ver releasePendingEscrow).
    { key: 'escrow_auto_release_hours', value: '48' },
    // Feature flags de proveedores de pago (default: stripe=true, resto=false)
    { key: 'payments_provider_stripe_enabled', value: 'true' },
    { key: 'payments_provider_paypal_enabled', value: 'true' },
    { key: 'payments_provider_qr_banco_local_enabled', value: 'false' },
  ];
  for (const cfg of platformConfigs) {
    await prisma.platformConfig.upsert({
      where: { key: cfg.key },
      update: { value: cfg.value },
      create: { key: cfg.key, value: cfg.value },
    });
  }
  console.log(`Seeded ${platformConfigs.length} platform configs`);

  console.log('Seed completed successfully!');
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
