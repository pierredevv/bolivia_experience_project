import { Test } from "@nestjs/testing";
import { INestApplication, ValidationPipe } from "@nestjs/common";
import { PrismaClient } from "@prisma/client";
import * as request from "supertest";
import { AppModule } from "../src/app.module";
import { TransformInterceptor } from "../src/common/interceptors/transform.interceptor";
import { AllExceptionsFilter } from "../src/common/filters/all-exceptions.filter";
import { boliviaDate } from "../src/modules/efemerides/efemerides.service";
import { efemerides, seedEfemerides } from "../prisma/seed-efemerides";

describe("Efemérides (e2e)", () => {
  const prisma = new PrismaClient();
  let app: INestApplication;

  beforeAll(async () => {
    await seedEfemerides(prisma);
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
  }, 30000);

  afterAll(async () => {
    await app.close();
    await prisma.$disconnect();
  });

  const today = (query: Record<string, string>) =>
    request(app.getHttpServer()).get("/api/v1/efemerides/today").query(query);
  const slugs = async (city: string, date: string) => {
    const res = await today({ city, date }).expect(200);
    return res.body.data.items.map((e: { slug: string }) => e.slug);
  };

  it("el 24 de septiembre muestra el hecho de cada región", async () => {
    expect(await slugs("santa-cruz", "2027-09-24")).toEqual([
      "grito-libertario-santa-cruz-1810",
    ]);
    expect(await slugs("cobija", "2027-09-24")).toEqual([
      "creacion-de-pando-1938",
    ]);
    expect(await slugs("oruro", "2027-09-24")).toEqual([]);
  });

  it("las nacionales aparecen en todas las ciudades, después de las locales", async () => {
    expect(await slugs("santa-cruz", "2027-08-06")).toEqual([
      "independencia-1825",
    ]);
    expect(await slugs("trinidad", "2027-11-18")).toEqual([
      "creacion-del-beni-1842",
      "batalla-de-ingavi-1841",
      "himno-nacional-1845",
    ]);
  });

  it("sin fecha usa el día de hoy en Bolivia y Santa Cruz", async () => {
    const before = boliviaDate();
    const res = await today({}).expect(200);
    expect([before, boliviaDate()]).toContain(res.body.data.date);
    expect(res.body.data.city).toBe("santa-cruz");
  });

  it.each(["2027-02-30", "24-09-2027", "2027-09-24T10:00:00Z", "hoy"])(
    "rechaza la fecha %s",
    async (date) => {
      await today({ date }).expect(400);
    },
  );

  it("cargar los datos otra vez no los duplica", async () => {
    const before = await prisma.efemeride.count();
    await seedEfemerides(prisma);
    expect(await prisma.efemeride.count()).toBe(before);
  });

  it("los datos tienen fecha real, fuente y slug único", () => {
    expect(new Set(efemerides.map((e) => e.slug)).size).toBe(efemerides.length);
    for (const e of efemerides) {
      const date = new Date(Date.UTC(2024, e.month - 1, e.day));
      expect([date.getUTCMonth() + 1, date.getUTCDate()]).toEqual([e.month, e.day]);
      expect(e.source).toMatch(/^https:\/\//);
      if (e.city) expect(e.department).toBeDefined();
    }
  });
});
