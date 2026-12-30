-- CreateEnum
CREATE TYPE "TransactionType" AS ENUM ('COMMISSION', 'ADJUSTMENT', 'WITHDRAWAL');

-- CreateEnum
CREATE TYPE "TransactionStatus" AS ENUM ('PENDING', 'CONFIRMED', 'REVERSED', 'WITHDRAWN');

-- AlterTable
ALTER TABLE "affiliate_providers" ADD COLUMN     "user_share_bps" INTEGER NOT NULL DEFAULT 5000;

-- CreateTable
CREATE TABLE "conversions" (
    "id" TEXT NOT NULL,
    "link_id" TEXT NOT NULL,
    "provider_id" TEXT NOT NULL,
    "external_order_id" TEXT NOT NULL,
    "sale_minor" INTEGER NOT NULL,
    "commission_minor" INTEGER NOT NULL,
    "currency" TEXT NOT NULL,
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "conversions_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "wallet_transactions" (
    "id" TEXT NOT NULL,
    "user_id" TEXT NOT NULL,
    "type" "TransactionType" NOT NULL,
    "amount_minor" INTEGER NOT NULL,
    "currency" TEXT NOT NULL,
    "status" "TransactionStatus" NOT NULL,
    "conversion_id" TEXT,
    "provider_reference" TEXT,
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "wallet_transactions_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE INDEX "conversions_link_id_idx" ON "conversions"("link_id");

-- CreateIndex
CREATE UNIQUE INDEX "conversions_provider_id_external_order_id_key" ON "conversions"("provider_id", "external_order_id");

-- CreateIndex
CREATE INDEX "wallet_transactions_user_id_status_idx" ON "wallet_transactions"("user_id", "status");

-- CreateIndex
CREATE INDEX "wallet_transactions_user_id_created_at_idx" ON "wallet_transactions"("user_id", "created_at");

-- CreateIndex
CREATE UNIQUE INDEX "wallet_transactions_conversion_id_type_key" ON "wallet_transactions"("conversion_id", "type");

-- AddForeignKey
ALTER TABLE "conversions" ADD CONSTRAINT "conversions_link_id_fkey" FOREIGN KEY ("link_id") REFERENCES "affiliate_links"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "conversions" ADD CONSTRAINT "conversions_provider_id_fkey" FOREIGN KEY ("provider_id") REFERENCES "affiliate_providers"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "wallet_transactions" ADD CONSTRAINT "wallet_transactions_user_id_fkey" FOREIGN KEY ("user_id") REFERENCES "users"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "wallet_transactions" ADD CONSTRAINT "wallet_transactions_conversion_id_fkey" FOREIGN KEY ("conversion_id") REFERENCES "conversions"("id") ON DELETE SET NULL ON UPDATE CASCADE;
