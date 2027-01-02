import {
  BadRequestException,
  Injectable,
  NotFoundException,
} from "@nestjs/common";
import { PrismaService } from "../../prisma/prisma.service";
import { CreateArPlaceDto, NearbyArPlacesDto, UpdateArPlaceDto } from "./dto";

const METERS_PER_DEGREE = 111_195;
const MAX_RESULTS = 30;
const PLACE = {
  select: { id: true, name: true, latitude: true, longitude: true },
};

const rad = (deg: number) => (deg * Math.PI) / 180;

function distanceMeters(
  lat1: number,
  lon1: number,
  lat2: number,
  lon2: number,
): number {
  const a =
    Math.sin(rad(lat2 - lat1) / 2) ** 2 +
    Math.cos(rad(lat1)) *
      Math.cos(rad(lat2)) *
      Math.sin(rad(lon2 - lon1) / 2) ** 2;
  return 2 * 6_371_000 * Math.asin(Math.min(1, Math.sqrt(a)));
}

interface ArLocation {
  placeId?: string | null;
  latitude?: number | null;
  longitude?: number | null;
}

@Injectable()
export class ArPlacesService {
  constructor(private prisma: PrismaService) {}

  /** Puntos activos dentro del radio, del más cercano al más lejano. */
  async findNearby({ latitude, longitude, radius = 3000 }: NearbyArPlacesDto) {
    // Recuadro que contiene el círculo, para no leer toda la tabla.
    const dLat = radius / METERS_PER_DEGREE;
    const dLon = dLat / Math.max(Math.cos(rad(latitude)), 0.01);
    const box = {
      latitude: { gte: latitude - dLat, lte: latitude + dLat },
      longitude: { gte: longitude - dLon, lte: longitude + dLon },
    };

    const points = await this.prisma.arPlace.findMany({
      where: {
        isActive: true,
        AND: [
          { OR: [{ placeId: null }, { place: { isActive: true } }] },
          { OR: [box, { latitude: null, place: box }] },
        ],
      },
      include: { place: PLACE },
    });

    return points
      .map((point) => {
        const { lat, lon } = this.effectiveLocation(point);
        return {
          id: point.id,
          title: point.title,
          description: point.description,
          source: point.source,
          latitude: lat,
          longitude: lon,
          distanceMeters: Math.round(
            distanceMeters(latitude, longitude, lat, lon),
          ),
          placeId: point.placeId,
          placeName: point.place?.name ?? null,
        };
      })
      .filter((point) => point.distanceMeters <= radius)
      .sort((a, b) => a.distanceMeters - b.distanceMeters)
      .slice(0, MAX_RESULTS);
  }

  async findAll() {
    return this.prisma.arPlace.findMany({
      include: { place: PLACE },
      orderBy: { title: "asc" },
    });
  }

  async create(dto: CreateArPlaceDto) {
    await this.assertLocation(dto);
    return this.prisma.arPlace.create({ data: dto, include: { place: PLACE } });
  }

  async update(id: string, dto: UpdateArPlaceDto) {
    const current = await this.findOrThrow(id);
    // Lo que no viene en el cambio conserva su valor; null lo borra.
    await this.assertLocation({
      placeId: dto.placeId === undefined ? current.placeId : dto.placeId,
      latitude: dto.latitude === undefined ? current.latitude : dto.latitude,
      longitude:
        dto.longitude === undefined ? current.longitude : dto.longitude,
    });
    return this.prisma.arPlace.update({
      where: { id },
      data: dto,
      include: { place: PLACE },
    });
  }

  async remove(id: string) {
    await this.findOrThrow(id);
    return this.prisma.arPlace.delete({ where: { id } });
  }

  private effectiveLocation(point: {
    latitude: number | null;
    longitude: number | null;
    place: { latitude: number; longitude: number } | null;
  }) {
    return {
      lat: (point.latitude ?? point.place?.latitude) as number,
      lon: (point.longitude ?? point.place?.longitude) as number,
    };
  }

  private async assertLocation({ placeId, latitude, longitude }: ArLocation) {
    const hasLatitude = latitude != null;
    if (hasLatitude !== (longitude != null)) {
      throw new BadRequestException("Indicá latitud y longitud, o ninguna");
    }
    if (!hasLatitude && !placeId) {
      throw new BadRequestException("Elegí un lugar o indicá las coordenadas");
    }
    if (
      placeId &&
      !(await this.prisma.place.findUnique({ where: { id: placeId } }))
    ) {
      throw new BadRequestException("El lugar elegido no existe");
    }
  }

  private async findOrThrow(id: string) {
    const point = await this.prisma.arPlace.findUnique({ where: { id } });
    if (!point) throw new NotFoundException("AR place not found");
    return point;
  }
}
