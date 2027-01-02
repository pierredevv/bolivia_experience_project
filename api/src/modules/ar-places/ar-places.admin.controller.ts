import {
  Body,
  Controller,
  Delete,
  Get,
  Param,
  Post,
  Put,
  UseGuards,
} from "@nestjs/common";
import {
  ApiBearerAuth,
  ApiOperation,
  ApiResponse,
  ApiTags,
} from "@nestjs/swagger";
import { Roles } from "../../common/decorators/roles.decorator";
import { JwtAuthGuard } from "../../common/guards/jwt-auth.guard";
import { RolesGuard } from "../../common/guards/roles.guard";
import { ArPlacesService } from "./ar-places.service";
import { CreateArPlaceDto, UpdateArPlaceDto } from "./dto";

@ApiTags("admin/ar-places")
@Controller("admin/ar-places")
@UseGuards(JwtAuthGuard, RolesGuard)
@Roles("admin")
@ApiBearerAuth()
export class ArPlacesAdminController {
  constructor(private readonly arPlacesService: ArPlacesService) {}

  @Get()
  @ApiOperation({ summary: "List all AR points (admin only)" })
  @ApiResponse({ status: 200, description: "Active and inactive points" })
  async findAll() {
    return this.arPlacesService.findAll();
  }

  @Post()
  @ApiOperation({ summary: "Create an AR point (admin only)" })
  @ApiResponse({ status: 201, description: "AR point created" })
  @ApiResponse({ status: 400, description: "Missing location or source" })
  async create(@Body() dto: CreateArPlaceDto) {
    return this.arPlacesService.create(dto);
  }

  @Put(":id")
  @ApiOperation({ summary: "Update an AR point (admin only)" })
  @ApiResponse({ status: 200, description: "AR point updated" })
  async update(@Param("id") id: string, @Body() dto: UpdateArPlaceDto) {
    return this.arPlacesService.update(id, dto);
  }

  @Delete(":id")
  @ApiOperation({ summary: "Delete an AR point (admin only)" })
  @ApiResponse({ status: 200, description: "AR point deleted" })
  async remove(@Param("id") id: string) {
    return this.arPlacesService.remove(id);
  }
}
