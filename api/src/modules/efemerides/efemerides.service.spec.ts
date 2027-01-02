import { Test } from "@nestjs/testing";
import { PrismaService } from "../../prisma/prisma.service";
import { boliviaDate, EfemeridesService } from "./efemerides.service";

describe("boliviaDate", () => {
  it("sigue en el mismo día a las 21:00 de Bolivia, cuando en UTC ya es el siguiente", () => {
    expect(boliviaDate(new Date("2027-09-25T01:00:00Z"))).toBe("2027-09-24");
  });

  it("cambia de día a la medianoche de Bolivia", () => {
    expect(boliviaDate(new Date("2027-09-25T03:59:59Z"))).toBe("2027-09-24");
    expect(boliviaDate(new Date("2027-09-25T04:00:00Z"))).toBe("2027-09-25");
  });
});

describe("EfemeridesService", () => {
  const findMany = jest.fn();
  let service: EfemeridesService;

  beforeEach(async () => {
    findMany.mockReset().mockResolvedValue([]);
    const module = await Test.createTestingModule({
      providers: [
        EfemeridesService,
        { provide: PrismaService, useValue: { efemeride: { findMany } } },
      ],
    }).compile();
    service = module.get(EfemeridesService);
  });

  const where = () => findMany.mock.calls[0][0].where;

  it("busca por mes y día las nacionales, las del departamento y las de la ciudad", async () => {
    await service.findToday("el-alto", "2027-03-06");

    expect(where()).toEqual({
      isActive: true,
      month: 3,
      day: 6,
      OR: [
        { department: null, city: null },
        { department: "la-paz", city: null },
        { department: "la-paz", city: "el-alto" },
      ],
    });
  });

  it.each([undefined, "", "lima", "constructor"])(
    "usa Santa Cruz si la ciudad es %p",
    async (city) => {
      const result = await service.findToday(city, "2027-01-01");
      expect(result.city).toBe("santa-cruz");
      expect(where().OR[2]).toEqual({
        department: "santa-cruz",
        city: "santa-cruz",
      });
    },
  );

  it("ordena ciudad, departamento y país", async () => {
    findMany.mockResolvedValue([
      { slug: "pais", department: null, city: null },
      { slug: "depto", department: "la-paz", city: null },
      { slug: "ciudad", department: "la-paz", city: "la-paz" },
    ]);

    const { items } = await service.findToday("la-paz", "2027-01-01");
    expect(items.map((e) => e.slug)).toEqual(["ciudad", "depto", "pais"]);
  });
});
