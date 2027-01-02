import { Controller, Get, Query } from "@nestjs/common";
import { ApiOperation, ApiResponse, ApiTags } from "@nestjs/swagger";
import { Public } from "../../common/decorators/public.decorator";
import { ArPlacesService } from "./ar-places.service";
import { NearbyArPlacesDto } from "./dto";

@ApiTags("ar-places")
@Controller("ar-places")
export class ArPlacesController {
  constructor(private readonly arPlacesService: ArPlacesService) {}

  @Get("nearby")
  @Public()
  @ApiOperation({ summary: "Augmented reality points around a location" })
  @ApiResponse({ status: 200, description: "Nearest first, may be empty" })
  @ApiResponse({ status: 400, description: "Invalid coordinates or radius" })
  async findNearby(@Query() query: NearbyArPlacesDto) {
    return this.arPlacesService.findNearby(query);
  }
}
