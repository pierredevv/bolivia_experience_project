import { INestApplication, ValidationPipe } from "@nestjs/common";
import { JwtService } from "@nestjs/jwt";
import { Test } from "@nestjs/testing";
import { PrismaClient } from "@prisma/client";
import * as request from "supertest";
import { seedArPlaces } from "../prisma/seed-ar-places";
import { AppModule } from "../src/app.module";
import { AllExceptionsFilter } from "../src/common/filters/all-exceptions.filter";
import { TransformInterceptor } from "../src/common/interceptors/transform.interceptor";

describe("Realidad aumentada (e2e)", () => {
  const prisma = new PrismaClient();
  const tag = `e2e-ar-${Date.now()}`;
  // En medio del Atlántico: sin datos del seed alrededor.
  const LAT = -20;
  const LON = -25;
  let app: INestApplication;
  let adminToken: string;
  let userToken: string;
  let placeId: string;
  let categoryId: string;
  const userIds: string[] = [];

  beforeAll(async () => {
    const module = await Test.createTestingModule({
      imports: [AppModule],
    }).compile();
    app = module.createNestApplication();
    app.setGlobalPrefix("api/v1");
    app.useGlobalInterceptors(new TransformInterceptor());
    app.useGlobalFilters(new AllExceptionsFilter());
    app.useGlobalPipes(
      new ValidationPipe({
        whitelist: true,
        forbidNonWhitelisted: true,
        transform: true,
        transformOptions: { enableImplicitConversion: true },
      }),
    );
    await app.init();

    const jwt = app.get(JwtService, { strict: false });
    const tokenFor = async (role: string) => {
      const user = await prisma.user.create({
        data: { email: `${tag}-${role}@example.com`, name: tag, role },
      });
      userIds.push(user.id);
      return jwt.sign({ sub: user.id, type: "access" });
    };
    adminToken = await tokenFor("admin");
    userToken = await tokenFor("usuario");

    const category = await prisma.category.create({
      data: { name: tag, nameEn: tag, icon: "museum", slug: tag },
    });
    categoryId = category.id;
    const place = await prisma.place.create({
      data: { name: tag, address: "x", latitude: LAT, longitude: LON, categoryId },
    });
    placeId = place.id;
  }, 30000);

  afterAll(async () => {
    await prisma.arPlace.deleteMany({ where: { source: tag } });
    await prisma.place.deleteMany({ where: { id: placeId } });
    await prisma.category.deleteMany({ where: { id: categoryId } });
    await prisma.user.deleteMany({ where: { id: { in: userIds } } });
    await app.close();
    await prisma.$disconnect();
  });

  const http = () => request(app.getHttpServer());
  const nearby = (query: object) =>
    http().get("/api/v1/ar-places/nearby").query(query);
  const nearbyIds = async (query: object = {}) => {
    const res = await nearby({ latitude: LAT, longitude: LON, ...query }).expect(200);
    return res.body.data.map((p: { id: string }) => p.id);
  };
  const admin = (method: "get" | "post" | "put" | "delete", path = "") =>
    http()
      [method](`/api/v1/admin/ar-places${path}`)
      .set("Authorization", `Bearer ${adminToken}`);
  const text = { title: "Punto", description: "Historia", source: tag };

  it("el admin crea, edita, desactiva y borra; la app ve cada cambio", async () => {
    const created = await admin("post")
      .send({ ...text, placeId, latitude: null, longitude: null })
      .expect(201);
    const id = created.body.data.id;

    const res = await nearby({ latitude: LAT, longitude: LON }).expect(200);
    expect(res.body.data).toEqual([
      {
        id,
        ...text,
        latitude: LAT,
        longitude: LON,
        distanceMeters: 0,
        placeId,
        placeName: tag,
      },
    ]);

    // Con coordenadas propias deja de usar las del lugar: unos 1.112 m al norte.
    await admin("put", `/${id}`)
      .send({ latitude: LAT + 0.01, longitude: LON })
      .expect(200);
    expect(await nearbyIds({ radius: 1000 })).toEqual([]);
    expect(await nearbyIds({ radius: 1200 })).toEqual([id]);

    await admin("put", `/${id}`).send({ isActive: false }).expect(200);
    expect(await nearbyIds()).toEqual([]);
    const list = await admin("get").expect(200);
    expect(list.body.data.map((p: { id: string }) => p.id)).toContain(id);

    await admin("delete", `/${id}`).expect(200);
    await admin("delete", `/${id}`).expect(404);
  });

  it("un lugar desactivado oculta sus puntos", async () => {
    const { body } = await admin("post").send({ ...text, placeId }).expect(201);
    expect(await nearbyIds()).toEqual([body.data.id]);

    await prisma.place.update({ where: { id: placeId }, data: { isActive: false } });
    expect(await nearbyIds()).toEqual([]);
    await prisma.place.update({ where: { id: placeId }, data: { isActive: true } });
  });

  it("solo un admin puede gestionar los puntos", async () => {
    await http().get("/api/v1/admin/ar-places").expect(401);
    for (const send of [
      () => http().get("/api/v1/admin/ar-places"),
      () => http().post("/api/v1/admin/ar-places").send({ ...text, placeId }),
      () => http().put("/api/v1/admin/ar-places/x").send({}),
      () => http().delete("/api/v1/admin/ar-places/x"),
    ]) {
      await send().set("Authorization", `Bearer ${userToken}`).expect(403);
    }
  });

  it.each([
    ["sin ubicación", {}],
    ["con media coordenada", { latitude: -17 }],
    ["con un lugar inexistente", { placeId: "no-existe" }],
    ["sin fuente", { latitude: -17, longitude: -63, source: "  " }],
    ["sin título", { latitude: -17, longitude: -63, title: null }],
    ["con una latitud imposible", { latitude: 91, longitude: -63 }],
  ])("no deja crear un punto %s", async (_, body) => {
    await admin("post").send({ ...text, ...body }).expect(400);
  });

  it("no deja vaciar un campo obligatorio al editar", async () => {
    const { body } = await admin("post").send({ ...text, placeId }).expect(201);
    for (const change of [{ title: null }, { source: "" }, { placeId: null }]) {
      await admin("put", `/${body.data.id}`).send(change).expect(400);
    }
  });

  it.each([
    {},
    { latitude: "abc", longitude: LON },
    { latitude: 91, longitude: LON },
    { latitude: LAT, longitude: LON, radius: 50001 },
  ])("rechaza la consulta %j", async (query) => {
    await nearby(query).expect(400);
  });

  it("los datos iniciales rodean la plaza, y recargarlos no pisa lo editado", async () => {
    await seedArPlaces(prisma);
    const plaza = { latitude: -17.7835192, longitude: -63.1821095, radius: 500 };
    const ids = await nearbyIds(plaza);
    expect(ids.indexOf("ar-plaza-24-de-septiembre")).toBe(0);
    expect(ids).toContain("ar-catedral-san-lorenzo");

    const where = { id: "ar-catedral-san-lorenzo" };
    const original = await prisma.arPlace.findUniqueOrThrow({ where });
    await prisma.arPlace.update({ where, data: { title: "Editado" } });
    expect(await seedArPlaces(prisma)).toBe(0);
    expect((await prisma.arPlace.findUniqueOrThrow({ where })).title).toBe("Editado");
    await prisma.arPlace.update({ where, data: { title: original.title } });
  });
});
