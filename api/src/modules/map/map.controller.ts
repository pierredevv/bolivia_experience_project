import { Controller, Get, Query } from '@nestjs/common';
import { ApiTags, ApiOperation, ApiResponse } from '@nestjs/swagger';
import { MapService } from './map.service';
import { NearbyQueryDto, ClusterQueryDto, BoundsQueryDto } from './dto/map-query.dto';
import { Public } from '../../common/decorators/public.decorator';

@ApiTags("map")
@Controller("map")
export class MapController {
  constructor(private readonly mapService: MapService) {}

  @Get('nearby')
  @Public()
  @ApiOperation({ summary: 'Find nearby places' })
  @ApiResponse({ status: 200, description: 'Nearby places list' })
  async findNearby(@Query() query: NearbyQueryDto) {
    return this.mapService.findNearby(
      query.lat,
      query.lng,
      query.radius,
      query.categoryId,
    );
  }

  @Get('cluster')
  @Public()
  @ApiOperation({ summary: 'Get place clusters for map' })
  @ApiResponse({ status: 200, description: 'Clusters data' })
  async findClusters(@Query() query: ClusterQueryDto) {
    return this.mapService.findClusters(
      query.neLat,
      query.neLng,
      query.swLat,
      query.swLng,
    );
  }

  @Get('bounds')
  @Public()
  @ApiOperation({ summary: 'Find places within map bounds' })
  @ApiResponse({ status: 200, description: 'Places within bounds' })
  async findByBounds(@Query() query: BoundsQueryDto) {
    return this.mapService.findByBounds(
      query.neLat,
      query.neLng,
      query.swLat,
      query.swLng,
      query.categoryId,
    );
  }

  @Get("safety-zones")
  @ApiOperation({ summary: "List active safety zones (optionally within bounds)" })
  @ApiResponse({ status: 200, description: "Safety zones list" })
  async findSafetyZones(
    @Query("neLat") neLat?: number,
    @Query("neLng") neLng?: number,
    @Query("swLat") swLat?: number,
    @Query("swLng") swLng?: number,
  ) {
    return this.mapService.findSafetyZones(neLat, neLng, swLat, swLng);
  }

  @Get("safety-zones/check")
  @ApiOperation({ summary: "Check if a point falls inside any safety zone (Haversine)" })
  @ApiResponse({ status: 200, description: "Zones containing the point" })
  async checkSafetyZone(
    @Query("lat") lat: number,
    @Query("lng") lng: number,
  ) {
    return this.mapService.checkSafetyZone(lat, lng);
  }

  @Get("events")
  @ApiOperation({ summary: "Find active events within map bounds" })
  @ApiResponse({ status: 200, description: "Events within bounds" })
  async findMapEvents(
    @Query("neLat") neLat: number,
    @Query("neLng") neLng: number,
    @Query("swLat") swLat: number,
    @Query("swLng") swLng: number,
  ) {
    return this.mapService.findMapEvents(neLat, neLng, swLat, swLng);
  }
}
