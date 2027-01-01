import {
  Controller,
  Get,
  Post,
  Put,
  Delete,
  Patch,
  Body,
  Param,
  Query,
  UseGuards,
} from '@nestjs/common';
import { ApiTags, ApiOperation, ApiResponse, ApiBearerAuth } from '@nestjs/swagger';
import { ReviewsService } from './reviews.service';
import { CreateReviewDto, UpdateReviewDto, UpdateReviewStatusDto, RespondReviewDto } from './dto';
import { JwtAuthGuard } from '../../common/guards/jwt-auth.guard';
import { RolesGuard } from '../../common/guards/roles.guard';
import { Roles } from '../../common/decorators/roles.decorator';
import { CurrentUser } from '../../common/decorators/current-user.decorator';
import { PaginationDto } from '../../common/dto/pagination.dto';
import { Role } from '../../common/enums/role.enum';

@ApiTags("reviews")
@Controller()
export class ReviewsController {
  constructor(private readonly reviewsService: ReviewsService) {}

  @Get("users/me/reviews")
  @UseGuards(JwtAuthGuard)
  @ApiBearerAuth()
  @ApiOperation({ summary: "Get current user reviews" })
  @ApiResponse({ status: 200, description: "User reviews list" })
  async findByCurrentUser(
    @CurrentUser("id") userId: string,
    @Query() query: PaginationDto,
  ) {
    return this.reviewsService.findByUser(userId, query.page, query.limit);
  }

  @Get("users/me/reviews/stats")
  @UseGuards(JwtAuthGuard)
  @ApiBearerAuth()
  @ApiOperation({ summary: "Get current user review stats" })
  @ApiResponse({ status: 200, description: "User review statistics" })
  async getUserStats(@CurrentUser("id") userId: string) {
    return this.reviewsService.getUserStats(userId);
  }

  @Get("places/:id/reviews")
  @ApiOperation({ summary: "Get reviews for a place" })
  @ApiResponse({ status: 200, description: "Reviews list" })
  async findByPlace(
    @Param("id") placeId: string,
    @Query() query: PaginationDto,
  ) {
    return this.reviewsService.findByPlace(placeId, query.page, query.limit);
  }

  @Post("places/:id/reviews")
  @UseGuards(JwtAuthGuard)
  @ApiBearerAuth()
  @ApiOperation({ summary: "Create a review" })
  @ApiResponse({ status: 201, description: "Review created" })
  async create(
    @CurrentUser("id") userId: string,
    @Param("id") placeId: string,
    @Body() dto: CreateReviewDto,
  ) {
    return this.reviewsService.create(userId, placeId, dto);
  }

  @Put("reviews/:id")
  @UseGuards(JwtAuthGuard)
  @ApiBearerAuth()
  @ApiOperation({ summary: "Update own review" })
  async update(
    @CurrentUser("id") userId: string,
    @Param("id") reviewId: string,
    @Body() dto: UpdateReviewDto,
  ) {
    return this.reviewsService.update(userId, reviewId, dto);
  }

  @Delete("reviews/:id")
  @UseGuards(JwtAuthGuard)
  @ApiBearerAuth()
  @ApiOperation({ summary: "Delete review (own or admin)" })
  async remove(
    @CurrentUser("id") userId: string,
    @CurrentUser("role") role: string,
    @Param("id") reviewId: string,
  ) {
    return this.reviewsService.remove(userId, reviewId, role === "admin");
  }

  @Patch("reviews/:id/status")
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles(Role.Admin)
  @ApiBearerAuth()
  @ApiOperation({ summary: "Update review status (Admin only)" })
  @ApiResponse({ status: 200, description: "Review status updated" })
  async updateStatus(
    @CurrentUser("id") userId: string,
    @Param("id") reviewId: string,
    @Body() dto: UpdateReviewStatusDto,
  ) {
    return this.reviewsService.updateStatus(reviewId, dto.status, userId);
  }

  @Post("reviews/:id/respond")
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles(Role.Empresa, Role.Admin)
  @ApiBearerAuth()
  @ApiOperation({ summary: "Respond to a review (Business owner)" })
  async respond(
    @CurrentUser('id') userId: string,
    @CurrentUser('role') role: string,
    @Param('id') reviewId: string,
    @Body() dto: RespondReviewDto,
  ) {
    return this.reviewsService.respond(userId, reviewId, dto.comment, role);
  }
}
