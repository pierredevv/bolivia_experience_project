import {
  Controller,
  Get,
  Post,
  Put,
  Patch,
  Delete,
  Query,
  Param,
  Body,
  UseGuards,
} from "@nestjs/common";
import {
  ApiTags,
  ApiOperation,
  ApiResponse,
  ApiBearerAuth,
} from "@nestjs/swagger";
import { AdminService } from "./admin.service";
import {
  AdminUsersDto,
  AdminReviewsDto,
  UpdateProductCashbackDto,
  UpdateProductPremiadoDto,
  CreateSafetyZoneDto,
  UpdateSafetyZoneDto,
  UpdateExchangeRateDto,
  UpdatePlatformConfigDto,
  CreateCancellationPolicyDto,
  UpdateCancellationPolicyDto,
  ADMIN_CONFIG_KEYS,
} from "./dto";
import { JwtAuthGuard } from "../../common/guards/jwt-auth.guard";
import { RolesGuard } from "../../common/guards/roles.guard";
import { Roles } from "../../common/decorators/roles.decorator";
import { PlatformConfigService } from "../platform-config/platform-config.service";

@ApiTags("admin")
@Controller("admin")
@UseGuards(JwtAuthGuard, RolesGuard)
@Roles("admin")
@ApiBearerAuth()
export class AdminController {
  constructor(
    private readonly adminService: AdminService,
    private readonly platformConfig: PlatformConfigService,
  ) {}

  @Get("users")
  @ApiOperation({ summary: "List all users (admin only)" })
  @ApiResponse({ status: 200, description: "Paginated users list" })
  async getUsers(@Query() dto: AdminUsersDto) {
    return this.adminService.findAllUsers(dto);
  }

  @Get("reviews")
  @ApiOperation({ summary: "List all reviews (admin only)" })
  @ApiResponse({ status: 200, description: "Paginated reviews list" })
  async getReviews(@Query() dto: AdminReviewsDto) {
    return this.adminService.findAllReviews(dto);
  }

  @Get("dashboard")
  @ApiOperation({ summary: "Get admin dashboard stats" })
  @ApiResponse({ status: 200, description: "Dashboard statistics" })
  async getDashboard() {
    return this.adminService.getDashboardStats();
  }

  @Get("businesses")
  @ApiOperation({ summary: "List businesses with approval status filter" })
  @ApiResponse({ status: 200, description: "Businesses list" })
  async getBusinesses(@Query("status") status?: string) {
    return this.adminService.findBusinesses(status);
  }

  @Patch("businesses/:id/approve")
  @ApiOperation({ summary: "Approve a pending business" })
  @ApiResponse({ status: 200, description: "Business approved" })
  async approveBusiness(@Param("id") id: string) {
    return this.adminService.approveBusiness(id);
  }

  @Patch("businesses/:id/suspend")
  @ApiOperation({ summary: "Suspend a business" })
  @ApiResponse({ status: 200, description: "Business suspended" })
  async suspendBusiness(@Param("id") id: string) {
    return this.adminService.suspendBusiness(id);
  }

  @Patch("businesses/:id/premium")
  @ApiOperation({ summary: "Toggle premium status of a business (socio recomendado)" })
  @ApiResponse({ status: 200, description: "Premium status toggled" })
  async togglePremium(@Param("id") id: string) {
    return this.adminService.togglePremium(id);
  }

  @Patch("products/:id/cashback")
  @ApiOperation({
    summary: "Set cashback status/percentage for a hotel product (admin only)",
  })
  @ApiResponse({ status: 200, description: "Cashback updated" })
  async setProductCashback(
    @Param("id") id: string,
    @Body() dto: UpdateProductCashbackDto,
  ) {
    return this.adminService.setProductCashback(id, dto);
  }

  @Patch("products/:id/premiado")
  @ApiOperation({
    summary: "Toggle 'premiado' flag for a hotel product (admin only)",
  })
  @ApiResponse({ status: 200, description: "Premiado flag updated" })
  async toggleProductPremiado(
    @Param("id") id: string,
    @Body() dto: UpdateProductPremiadoDto,
  ) {
    return this.adminService.toggleProductPremiado(id, dto);
  }

  @Get("settings")
  @ApiOperation({ summary: "Get admin settings" })
  @ApiResponse({ status: 200, description: "Admin settings" })
  async getSettings() {
    return this.adminService.getSettings();
  }

  @Put("settings")
  @ApiOperation({ summary: "Update admin settings" })
  @ApiResponse({ status: 200, description: "Settings updated" })
  async updateSettings(@Body() body: Record<string, any>) {
    return this.adminService.updateSettings(body);
  }

  @Get("config/exchange-rate-usd-bob")
  @ApiOperation({ summary: "Get the BOB to USD exchange rate used for USD providers" })
  @ApiResponse({ status: 200, description: "Current exchange rate" })
  async getExchangeRate() {
    const rate = await this.platformConfig.getFloat(
      "exchange_rate_usd_bob",
      1,
    );
    return { exchangeRateUsdBob: rate };
  }

  @Put("config/exchange-rate-usd-bob")
  @ApiOperation({ summary: "Update the BOB to USD exchange rate used for USD providers" })
  @ApiResponse({ status: 200, description: "Exchange rate updated" })
  async updateExchangeRate(@Body() dto: UpdateExchangeRateDto) {
    await this.platformConfig.set(
      "exchange_rate_usd_bob",
      String(dto.rate),
    );
    return { exchangeRateUsdBob: dto.rate };
  }

  @Get("config")
  @ApiOperation({ summary: "Get the configurable PlatformConfig keys and their current values" })
  @ApiResponse({ status: 200, description: "Current platform config" })
  async getPlatformConfig() {
    const defaults: Record<(typeof ADMIN_CONFIG_KEYS)[number], number> = {
      exchange_rate_usd_bob: 6.96,
      commission_rate: 0.1,
      instantanea_payment_minutes: 15,
      solicitud_payment_hours: 24,
      escrow_auto_release_hours: 48,
    };
    const entries = await Promise.all(
      ADMIN_CONFIG_KEYS.map(async (key) => [
        key,
        await this.platformConfig.getFloat(key, defaults[key]),
      ] as const),
    );
    return Object.fromEntries(entries);
  }

  @Put("config")
  @ApiOperation({ summary: "Update one PlatformConfig key (whitelist in ADMIN_CONFIG_KEYS)" })
  @ApiResponse({ status: 200, description: "Config updated" })
  async updatePlatformConfig(@Body() dto: UpdatePlatformConfigDto) {
    await this.platformConfig.set(dto.key, String(dto.value));
    return { [dto.key]: dto.value };
  }

  @Get("cancellation-policies")
  @ApiOperation({ summary: "List all cancellation policies (admin only)" })
  @ApiResponse({ status: 200, description: "Cancellation policies list" })
  async listCancellationPolicies() {
    return this.adminService.listCancellationPolicies();
  }

  @Post("cancellation-policies")
  @ApiOperation({ summary: "Create a cancellation policy (admin only)" })
  @ApiResponse({ status: 201, description: "Cancellation policy created" })
  async createCancellationPolicy(@Body() dto: CreateCancellationPolicyDto) {
    return this.adminService.createCancellationPolicy(dto);
  }

  @Put("cancellation-policies/:id")
  @ApiOperation({ summary: "Update a cancellation policy (admin only)" })
  @ApiResponse({ status: 200, description: "Cancellation policy updated" })
  async updateCancellationPolicy(
    @Param("id") id: string,
    @Body() dto: UpdateCancellationPolicyDto,
  ) {
    return this.adminService.updateCancellationPolicy(id, dto);
  }

  @Delete("cancellation-policies/:id")
  @ApiOperation({ summary: "Delete a cancellation policy (admin only)" })
  @ApiResponse({ status: 200, description: "Cancellation policy deleted" })
  async removeCancellationPolicy(@Param("id") id: string) {
    return this.adminService.removeCancellationPolicy(id);
  }

  @Get("safety-zones")
  @ApiOperation({ summary: "List all safety zones (admin only)" })
  @ApiResponse({ status: 200, description: "Safety zones list" })
  async listSafetyZones() {
    return this.adminService.listSafetyZones();
  }

  @Post("safety-zones")
  @ApiOperation({ summary: "Create a safety zone (admin only)" })
  @ApiResponse({ status: 201, description: "Safety zone created" })
  async createSafetyZone(@Body() dto: CreateSafetyZoneDto) {
    return this.adminService.createSafetyZone(dto);
  }

  @Put("safety-zones/:id")
  @ApiOperation({ summary: "Update a safety zone (admin only)" })
  @ApiResponse({ status: 200, description: "Safety zone updated" })
  async updateSafetyZone(
    @Param("id") id: string,
    @Body() dto: UpdateSafetyZoneDto,
  ) {
    return this.adminService.updateSafetyZone(id, dto);
  }

  @Delete("safety-zones/:id")
  @ApiOperation({ summary: "Delete a safety zone (admin only)" })
  @ApiResponse({ status: 200, description: "Safety zone deleted" })
  async removeSafetyZone(@Param("id") id: string) {
    return this.adminService.removeSafetyZone(id);
  }
}
