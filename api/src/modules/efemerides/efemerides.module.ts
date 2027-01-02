import { Module } from "@nestjs/common";
import { EfemeridesController } from "./efemerides.controller";
import { EfemeridesService } from "./efemerides.service";

@Module({
  controllers: [EfemeridesController],
  providers: [EfemeridesService],
})
export class EfemeridesModule {}
