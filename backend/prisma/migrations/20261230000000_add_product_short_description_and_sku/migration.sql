-- Add dedicated product-level short description and SKU fields.
ALTER TABLE "Product" ADD COLUMN "shortDescription" TEXT;
ALTER TABLE "Product" ADD COLUMN "sku" TEXT;

-- Backfill legacy short descriptions that were stored inside the specifications JSON
-- object, then remove the duplicated key from specifications.
UPDATE "Product"
SET "shortDescription" = NULLIF(BTRIM("specifications" ->> 'shortDescription'), '')
WHERE "shortDescription" IS NULL
  AND "specifications" IS NOT NULL
  AND "specifications" ->> 'shortDescription' IS NOT NULL;

UPDATE "Product"
SET "specifications" = "specifications" - 'shortDescription'
WHERE "specifications" IS NOT NULL
  AND "specifications" ? 'shortDescription';
