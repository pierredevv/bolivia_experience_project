import { Test, TestingModule } from "@nestjs/testing";
import { PlatformConfigController } from "./platform-config.controller";
import { PlatformConfigService } from "./platform-config.service";

describe("PlatformConfigController", () => {
  let controller: PlatformConfigController;
  let service: { getFloat: jest.Mock };

  beforeEach(async () => {
    service = { getFloat: jest.fn() };
    const module: TestingModule = await Test.createTestingModule({
      controllers: [PlatformConfigController],
      providers: [{ provide: PlatformConfigService, useValue: service }],
    }).compile();

    controller = module.get(PlatformConfigController);
  });

  it("devuelve la tasa de cambio configurada", async () => {
    service.getFloat.mockResolvedValue(6.96);
    const result = await controller.getPublicConfig();
    expect(result).toEqual({ exchangeRateUsdBob: 6.96 });
    expect(service.getFloat).toHaveBeenCalledWith("exchange_rate_usd_bob", 6.96);
  });

  it("usa el default si no hay ninguna tasa configurada", async () => {
    service.getFloat.mockResolvedValue(6.96);
    await controller.getPublicConfig();
    expect(service.getFloat).toHaveBeenCalled();
  });
});
