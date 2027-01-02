import { Test, TestingModule } from "@nestjs/testing";
import { ProductsService } from "./products.service";
import { PrismaService } from "../../prisma/prisma.service";

describe("ProductsService", () => {
  let service: ProductsService;

  const mockPrisma = {
    place: { findUnique: jest.fn() },
    product: {
      create: jest.fn(),
      update: jest.fn(),
      findUnique: jest.fn(),
    },
    cancellationPolicy: {
      findMany: jest.fn(),
    },
  };

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [
        ProductsService,
        { provide: PrismaService, useValue: mockPrisma },
      ],
    }).compile();

    service = module.get<ProductsService>(ProductsService);
    jest.clearAllMocks();
  });

  it("should be defined", () => {
    expect(service).toBeDefined();
  });

  describe("create", () => {
    it("persiste subcategoriaTour y tramosPrecio (como JSON) al crear un tour", async () => {
      mockPrisma.product.create.mockResolvedValue({ id: "p1" });

      await service.create("socio-1", {
        type: "experiencia",
        name: "Tour a Samaipata",
        price: 150,
        modalidadReserva: "instantanea",
        subcategoriaTour: "multi_dia",
        tramosPrecio: [
          { min: 1, max: 2, precio: 180 },
          { min: 3, max: 6, precio: 150 },
        ],
      } as any);

      expect(mockPrisma.product.create).toHaveBeenCalledWith(
        expect.objectContaining({
          data: expect.objectContaining({
            subcategoriaTour: "multi_dia",
            tramosPrecioJson: JSON.stringify([
              { min: 1, max: 2, precio: 180 },
              { min: 3, max: 6, precio: 150 },
            ]),
          }),
        }),
      );
    });

    it("no manda tramosPrecioJson si no se envía tramosPrecio", async () => {
      mockPrisma.product.create.mockResolvedValue({ id: "p1" });

      await service.create("socio-1", {
        type: "mesa",
        name: "Mesa para 4",
        price: 60,
        modalidadReserva: "instantanea",
      } as any);

      expect(mockPrisma.product.create).toHaveBeenCalledWith(
        expect.objectContaining({
          data: expect.objectContaining({ tramosPrecioJson: undefined }),
        }),
      );
    });
  });

  describe("update", () => {
    it("persiste subcategoriaTour y tramosPrecio al editar", async () => {
      mockPrisma.product.findUnique.mockResolvedValue({
        id: "p1",
        socioId: "socio-1",
      });
      mockPrisma.product.update.mockResolvedValue({ id: "p1" });

      await service.update("socio-1", "p1", {
        subcategoriaTour: "caminata_turistica",
        tramosPrecio: [{ min: 1, max: 10, precio: 90 }],
      } as any);

      expect(mockPrisma.product.update).toHaveBeenCalledWith(
        expect.objectContaining({
          data: expect.objectContaining({
            subcategoriaTour: "caminata_turistica",
            tramosPrecioJson: JSON.stringify([{ min: 1, max: 10, precio: 90 }]),
          }),
        }),
      );
    });
  });

  describe("findCancellationPolicies", () => {
    it("devuelve solo las políticas activas, ordenadas por nombre", async () => {
      mockPrisma.cancellationPolicy.findMany.mockResolvedValue([
        { id: "cp1", name: "Flexible" },
      ]);

      const result = await service.findCancellationPolicies();

      expect(mockPrisma.cancellationPolicy.findMany).toHaveBeenCalledWith({
        where: { isActive: true },
        orderBy: { name: "asc" },
      });
      expect(result).toEqual([{ id: "cp1", name: "Flexible" }]);
    });
  });
});
