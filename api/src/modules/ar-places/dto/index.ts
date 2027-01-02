import { ApiProperty, ApiPropertyOptional, PartialType } from "@nestjs/swagger";
import { Transform } from "class-transformer";
import {
  IsBoolean,
  IsNotEmpty,
  IsNumber,
  IsOptional,
  IsString,
  Max,
  MaxLength,
  Min,
} from "class-validator";

const Trim = () =>
  Transform(({ value }) => (typeof value === "string" ? value.trim() : value));

export class NearbyArPlacesDto {
  @ApiProperty({ example: -17.7833 })
  @IsNumber()
  @Min(-90)
  @Max(90)
  latitude: number;

  @ApiProperty({ example: -63.1821 })
  @IsNumber()
  @Min(-180)
  @Max(180)
  longitude: number;

  @ApiPropertyOptional({ default: 3000, description: "Radio en metros" })
  @IsOptional()
  @IsNumber()
  @Min(1)
  @Max(50000)
  radius?: number = 3000;
}

export class CreateArPlaceDto {
  @ApiProperty({ example: "Catedral de San Lorenzo" })
  @Trim()
  @IsString()
  @IsNotEmpty()
  @MaxLength(120)
  title: string;

  @ApiProperty({ description: "Información histórica o turística" })
  @Trim()
  @IsString()
  @IsNotEmpty()
  @MaxLength(2000)
  description: string;

  @ApiProperty({ description: "De dónde sale la información: enlace o libro" })
  @Trim()
  @IsString()
  @IsNotEmpty()
  @MaxLength(500)
  source: string;

  @ApiPropertyOptional({ nullable: true, description: "Lugar del catálogo" })
  @IsOptional()
  @IsString()
  @IsNotEmpty()
  placeId?: string | null;

  @ApiPropertyOptional({
    nullable: true,
    description: "Sin coordenadas propias se usan las del lugar",
  })
  @IsOptional()
  @IsNumber()
  @Min(-90)
  @Max(90)
  latitude?: number | null;

  @ApiPropertyOptional({ nullable: true })
  @IsOptional()
  @IsNumber()
  @Min(-180)
  @Max(180)
  longitude?: number | null;

  @ApiPropertyOptional({ default: true })
  @IsOptional()
  @IsBoolean()
  isActive?: boolean;
}

// skipNullProperties: false => `title: null` responde 400 en vez de llegar a la base.
export class UpdateArPlaceDto extends PartialType(CreateArPlaceDto, {
  skipNullProperties: false,
}) {}
