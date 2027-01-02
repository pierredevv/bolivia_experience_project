import { Injectable } from "@nestjs/common";
import { PrismaService } from "../../prisma/prisma.service";

const DEFAULT_CITY = "santa-cruz";

// Mismos ids que GET /weather/cities, de donde la app toma la ciudad del usuario.
const DEPARTMENT_BY_CITY = new Map(
  Object.entries({
    "santa-cruz": "santa-cruz",
    "la-paz": "la-paz",
    "el-alto": "la-paz",
    cochabamba: "cochabamba",
    sucre: "chuquisaca",
    potosi: "potosi",
    oruro: "oruro",
    tarija: "tarija",
    trinidad: "beni",
    cobija: "pando",
  }),
);

/** Fecha de Bolivia como YYYY-MM-DD, sin depender de la zona del servidor. */
export function boliviaDate(now = new Date()): string {
  return new Intl.DateTimeFormat("en-CA", {
    timeZone: "America/La_Paz",
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  }).format(now);
}

@Injectable()
export class EfemeridesService {
  constructor(private prisma: PrismaService) {}

  async findToday(cityId?: string, date = boliviaDate()) {
    const city =
      cityId && DEPARTMENT_BY_CITY.has(cityId) ? cityId : DEFAULT_CITY;
    const department = DEPARTMENT_BY_CITY.get(city);
    const [, month, day] = date.split("-").map(Number);

    const items = await this.prisma.efemeride.findMany({
      where: {
        isActive: true,
        month,
        day,
        OR: [
          { department: null, city: null },
          { department, city: null },
          { department, city },
        ],
      },
      orderBy: [{ year: "asc" }, { slug: "asc" }],
    });

    // Primero lo más cercano al usuario: ciudad, departamento y país.
    const distance = (e: (typeof items)[number]) =>
      e.city ? 0 : e.department ? 1 : 2;
    items.sort((a, b) => distance(a) - distance(b));

    return { date, city, items };
  }
}
