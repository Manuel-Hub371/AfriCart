-- Persist vendor business/payment settings and checkout shipping/payment details.
ALTER TABLE "Store" ADD COLUMN "taxId" TEXT;
ALTER TABLE "Store" ADD COLUMN "paymentModules" JSONB;

ALTER TABLE "Order" ADD COLUMN "shippingAmount" DOUBLE PRECISION NOT NULL DEFAULT 0;
ALTER TABLE "Order" ADD COLUMN "shippingSelections" JSONB;
ALTER TABLE "Order" ADD COLUMN "paymentMethodId" TEXT;
