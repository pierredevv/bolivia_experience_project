import { Controller, Get } from "@nestjs/common";
import { ApiTags, ApiOperation } from "@nestjs/swagger";
import { PlatformConfigService } from "./platform-config.service";

/**
 * Config pública de la plataforma: solo valores que son seguros de exponer
 * sin autenticación y que la app necesita antes de loguear (ej. tasa de
 * cambio para mostrar precios convertidos en el catálogo).
 */
@ApiTags("config")
@Controller("config")
export class PlatformConfigController {
  constructor(private readonly platformConfig: PlatformConfigService) {}

  @Get("public")
  @ApiOperation({ summary: "Get public platform config (no auth required)" })
  async getPublicConfig() {
    const exchangeRateUsdBob = await this.platformConfig.getFloat(
      "exchange_rate_usd_bob",
      6.96,
    );
    return { exchangeRateUsdBob };
  }
}
