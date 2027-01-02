import { BadRequestException, NotFoundException } from "@nestjs/common";
import { Test } from "@nestjs/testing";
import { PrismaService } from "../../prisma/prisma.service";
import { ArPlacesService } from "./ar-places.service";

const PLAZA = { latitude: -17.7835192, longitude: -63.1821095 };
const CATEDRAL = { latitude: -17.7841718, longitude: -63.1817672 };
const text = { title: "t", description: "d", source: "s" };

describe("ArPlacesService", () => {
  const arPlace = {
    findMany: jest.fn(),
    findUnique: jest.fn(),
    create: jest.fn(),
    update: jest.fn(),
    delete: jest.fn(),
  };
  const place = { findUnique: jest.fn() };
  let service: ArPlacesService;

  beforeEach(async () => {
    jest.resetAllMocks();
    const module = await Test.createTestingModule({
      providers: [
        ArPlacesService,
        { provide: PrismaService, useValue: { arPlace, place } },
      ],
    }).compile();
    service = module.get(ArPlacesService);
  });

  const point = (id: string, location: object, extra = {}) => ({
    ...text,
    id,
    placeId: null,
    place: null,
    isActive: true,
    ...location,
    ...extra,
  });

  describe("findNearby", () => {
    it("ordena por distancia y la informa en metros", async () => {
      arPlace.findMany.mockResolvedValue([
        point("catedral", CATEDRAL),
        point("plaza", PLAZA),
      ]);

      const result = await service.findNearby(PLAZA);

      expect(result.map((p) => p.id)).toEqual(["plaza", "catedral"]);
      expect(result[0].distanceMeters).toBe(0);
      expect(result[1].distanceMeters).toBeGreaterThan(75);
      expect(result[1].distanceMeters).toBeLessThan(85);
    });

    it("sin coordenadas propias usa las del lugar", async () => {
      arPlace.findMany.mockResolvedValue([
        point(
          "p",
          { latitude: null, longitude: null },
          { placeId: "x", place: { id: "x", name: "Catedral", ...CATEDRAL } },
        ),
      ]);

      const [result] = await service.findNearby(PLAZA);

      expect(result).toMatchObject({ ...CATEDRAL, placeName: "Catedral" });
    });

    it("descarta las esquinas del recuadro que quedan fuera del círculo", async () => {
      // 900 m al norte y 900 m al este: dentro del recuadro de 1 km, a 1,27 km.
      arPlace.findMany.mockResolvedValue([
        point("esquina", {
          latitude: PLAZA.latitude + 900 / 111195,
          longitude:
            PLAZA.longitude +
            900 / (111195 * Math.cos((PLAZA.latitude * Math.PI) / 180)),
        }),
      ]);

      expect(await service.findNearby({ ...PLAZA, radius: 1000 })).toEqual([]);
      expect(await service.findNearby({ ...PLAZA, radius: 1300 })).toHaveLength(
        1,
      );
    });
  });

  describe("ubicación obligatoria", () => {
    it.each([
      ["sin lugar ni coordenadas", {}],
      ["solo latitud", { latitude: -17.78 }],
      ["solo longitud, aunque tenga lugar", { longitude: -63, placeId: "x" }],
    ])("rechaza crear %s", async (_, location) => {
      place.findUnique.mockResolvedValue({ id: "x" });
      await expect(service.create({ ...text, ...location })).rejects.toThrow(
        BadRequestException,
      );
      expect(arPlace.create).not.toHaveBeenCalled();
    });

    it("rechaza un lugar que no existe", async () => {
      place.findUnique.mockResolvedValue(null);
      await expect(
        service.create({ ...text, placeId: "nada" }),
      ).rejects.toThrow(BadRequestException);
    });

    it("acepta la coordenada 0", async () => {
      await service.create({ ...text, latitude: 0, longitude: 0 });
      expect(arPlace.create).toHaveBeenCalled();
    });

    it("no deja quitar la única ubicación al editar", async () => {
      arPlace.findUnique.mockResolvedValue(point("p", PLAZA));
      await expect(
        service.update("p", { latitude: null, longitude: null }),
      ).rejects.toThrow(BadRequestException);
      expect(arPlace.update).not.toHaveBeenCalled();
    });

    it("al editar otro campo conserva la ubicación", async () => {
      arPlace.findUnique.mockResolvedValue(point("p", PLAZA));
      await service.update("p", { title: "nuevo" });
      expect(arPlace.update.mock.calls[0][0].data).toEqual({ title: "nuevo" });
    });
  });

  it("editar o borrar algo que no existe responde 404", async () => {
    arPlace.findUnique.mockResolvedValue(null);
    await expect(service.update("x", {})).rejects.toThrow(NotFoundException);
    await expect(service.remove("x")).rejects.toThrow(NotFoundException);
    expect(arPlace.delete).not.toHaveBeenCalled();
  });
});
