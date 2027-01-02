import { Module } from "@nestjs/common";
import { ArPlacesAdminController } from "./ar-places.admin.controller";
import { ArPlacesController } from "./ar-places.controller";
import { ArPlacesService } from "./ar-places.service";

@Module({
  controllers: [ArPlacesController, ArPlacesAdminController],
  providers: [ArPlacesService],
})
export class ArPlacesModule {}
