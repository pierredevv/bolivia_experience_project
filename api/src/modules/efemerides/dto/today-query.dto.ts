import { ApiPropertyOptional } from "@nestjs/swagger";
import { IsISO8601, IsOptional, IsString, Matches } from "class-validator";

export class TodayQueryDto {
  @ApiPropertyOptional({
    description: "City id from /weather/cities (default: santa-cruz)",
  })
  @IsOptional()
  @IsString()
  city?: string;

  @ApiPropertyOptional({
    description: "Date as YYYY-MM-DD (default: today in Bolivia)",
  })
  @IsOptional()
  @Matches(/^\d{4}-\d{2}-\d{2}$/, { message: "date must be YYYY-MM-DD" })
  @IsISO8601({ strict: true }, { message: "date must be a real date" })
  date?: string;
}
