import { Injectable } from '@nestjs/common';
import { PrismaService } from '../../prisma/prisma.service';
import { AdvancedSearchDto } from './dto/advanced-search.dto';
import { PaginatedResponse } from '../../common/dto/pagination.dto';

@Injectable()
export class SearchService {
  constructor(private prisma: PrismaService) {}

  async search(query: string, categoryId?: string) {
    const where: any = {
      isActive: true,
      OR: [{ name: { contains: query } }, { address: { contains: query } }],
    };

    if (categoryId) {
      where.categoryId = categoryId;
    }

    const places = await this.prisma.place.findMany({
      where,
      include: {
        category: { select: { id: true, name: true, icon: true } },
        photos: { take: 1, orderBy: { displayOrder: "asc" } },
        _count: {
          select: {
            products: {
              where: { isActive: true, modalidadReserva: { not: "ninguna" } },
            },
          },
        },
      },
      orderBy: { ratingAvg: "desc" },
      take: 20,
    });

    return places.map(({ _count, ...place }) => ({
      ...place,
      canReserve: (_count?.products ?? 0) > 0,
    }));
  }

  async advancedSearch(dto: AdvancedSearchDto) {
    const where: any = {
      isActive: true,
    };

    // Text search. SQLite no admite `mode` (su LIKE ya ignora mayúsculas).
    if (dto.q) {
      const contains = (process.env.DATABASE_URL ?? '').startsWith('file:')
        ? { contains: dto.q }
        : { contains: dto.q, mode: 'insensitive' };
      where.OR = [
        { name: contains },
        { description: contains },
        { address: contains },
      ];
    }

    // Category filter
    if (dto.categoryId) {
      where.categoryId = dto.categoryId;
    }

    // Rating filter
    if (dto.minRating || dto.maxRating) {
      where.ratingAvg = {};
      if (dto.minRating) {
        where.ratingAvg.gte = dto.minRating;
      }
      if (dto.maxRating) {
        where.ratingAvg.lte = dto.maxRating;
      }
    }

    // Featured filter
    if (dto.featured !== undefined) {
      where.isFeatured = dto.featured;
    }

    const page = dto.page ?? 1;
    const limit = dto.limit ?? 20;
    const order = dto.sortOrder === 'asc' ? 'asc' : 'desc';
    const sortField =
      !dto.sortBy || ['rating', 'distance'].includes(dto.sortBy) ? 'ratingAvg' : dto.sortBy;
    const include = {
      category: { select: { id: true, name: true, icon: true } },
      photos: { take: 1, orderBy: { displayOrder: 'asc' as const } },
    };

    // Con ubicación, el radio y el orden por distancia se calculan antes de
    // paginar; si no, cada página filtraría solo sus propios resultados.
    if (dto.lat !== undefined && dto.lng !== undefined) {
      const { lat, lng, radius } = dto;
      const places = await this.prisma.place.findMany({
        where,
        include,
        orderBy: { [sortField]: order },
      });
      const matches = places
        .map((place) => ({
          ...place,
          distance: this.calculateDistance(
            lat,
            lng,
            Number(place.latitude),
            Number(place.longitude),
          ),
        }))
        .filter((p) => radius === undefined || p.distance <= radius);

      if (dto.sortBy === 'distance') {
        // Por defecto, lo más cercano primero.
        const sign = dto.sortOrder === 'desc' ? -1 : 1;
        matches.sort((a, b) => sign * (a.distance - b.distance));
      }

      const start = (page - 1) * limit;
      return new PaginatedResponse(
        matches.slice(start, start + limit),
        matches.length,
        page,
        limit,
      );
    }

    const [places, total] = await Promise.all([
      this.prisma.place.findMany({
        where,
        include,
        orderBy: { [sortField]: order },
        skip: (page - 1) * limit,
        take: limit,
      }),
      this.prisma.place.count({ where }),
    ]);

    return new PaginatedResponse(places, total, page, limit);
  }

  private calculateDistance(lat1: number, lng1: number, lat2: number, lng2: number): number {
    const R = 6371000; // Earth's radius in meters
    const dLat = this.toRad(lat2 - lat1);
    const dLng = this.toRad(lng2 - lng1);
    const a =
      Math.sin(dLat / 2) * Math.sin(dLat / 2) +
      Math.cos(this.toRad(lat1)) * Math.cos(this.toRad(lat2)) *
      Math.sin(dLng / 2) * Math.sin(dLng / 2);
    const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
    return R * c;
  }

  private toRad(deg: number): number {
    return deg * (Math.PI / 180);
  }

  async suggestions(query: string) {
    const places = await this.prisma.place.findMany({
      where: {
        isActive: true,
        name: { contains: query },
      },
      select: { id: true, name: true, address: true },
      take: 5,
    });

    return places;
  }

  async getHistory(userId: string) {
    return this.prisma.searchHistory.findMany({
      where: { userId },
      orderBy: { createdAt: "desc" },
      take: 10,
    });
  }

  async deleteHistory(userId: string) {
    await this.prisma.searchHistory.deleteMany({ where: { userId } });
    return { message: "Search history cleared" };
  }

  async saveSearch(userId: string | null, query: string, resultsCount: number) {
    return this.prisma.searchHistory.create({
      data: { userId, query, resultsCount },
    });
  }
}
