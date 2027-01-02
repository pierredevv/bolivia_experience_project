-- CreateTable
CREATE TABLE "ar_places" (
    "id" TEXT NOT NULL,
    "place_id" TEXT,
    "title" TEXT NOT NULL,
    "description" TEXT NOT NULL,
    "source" TEXT NOT NULL,
    "latitude" DOUBLE PRECISION,
    "longitude" DOUBLE PRECISION,
    "is_active" BOOLEAN NOT NULL DEFAULT true,
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "ar_places_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE INDEX "ar_places_place_id_idx" ON "ar_places"("place_id");

-- CreateIndex
CREATE INDEX "ar_places_latitude_longitude_idx" ON "ar_places"("latitude", "longitude");

-- AddForeignKey
ALTER TABLE "ar_places" ADD CONSTRAINT "ar_places_place_id_fkey" FOREIGN KEY ("place_id") REFERENCES "places"("id") ON DELETE CASCADE ON UPDATE CASCADE;
