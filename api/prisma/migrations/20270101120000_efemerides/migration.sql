-- CreateTable
CREATE TABLE "efemerides" (
    "id" TEXT NOT NULL,
    "slug" TEXT NOT NULL,
    "month" INTEGER NOT NULL,
    "day" INTEGER NOT NULL,
    "year" INTEGER,
    "title" TEXT NOT NULL,
    "description" TEXT NOT NULL,
    "department" TEXT,
    "city" TEXT,
    "source" TEXT NOT NULL,
    "is_active" BOOLEAN NOT NULL DEFAULT true,
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "efemerides_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE UNIQUE INDEX "efemerides_slug_key" ON "efemerides"("slug");

-- CreateIndex
CREATE INDEX "efemerides_month_day_is_active_idx" ON "efemerides"("month", "day", "is_active");
