import { Controller, Get, Query } from "@nestjs/common";
import { ApiOperation, ApiResponse, ApiTags } from "@nestjs/swagger";
import { Public } from "../../common/decorators/public.decorator";
import { TodayQueryDto } from "./dto/today-query.dto";
import { EfemeridesService } from "./efemerides.service";

@ApiTags("efemerides")
@Controller("efemerides")
export class EfemeridesController {
  constructor(private readonly efemeridesService: EfemeridesService) {}

  @Get("today")
  @Public()
  @ApiOperation({ summary: "Historical events of the day for a city" })
  @ApiResponse({ status: 200, description: "Events of the day, may be empty" })
  @ApiResponse({ status: 400, description: "Invalid date" })
  async findToday(@Query() query: TodayQueryDto) {
    return this.efemeridesService.findToday(query.city, query.date);
  }
}
