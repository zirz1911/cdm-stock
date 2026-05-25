-- CreateEnum
CREATE TYPE "ItemStatus" AS ENUM ('IN_STOCK', 'TESTING', 'DEPLOYED', 'SOLD');

-- CreateTable
CREATE TABLE "inventory_items" (
    "serial_number" TEXT NOT NULL,
    "model_name" TEXT NOT NULL,
    "hardware_spec" JSONB NOT NULL,
    "status" "ItemStatus" NOT NULL DEFAULT 'IN_STOCK',
    "location" TEXT NOT NULL DEFAULT 'Unknown',
    "mac_address" TEXT,
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "inventory_items_pkey" PRIMARY KEY ("serial_number")
);
