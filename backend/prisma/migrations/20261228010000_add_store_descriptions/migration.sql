ALTER TABLE "Store" ADD COLUMN "shortDescription" VARCHAR(154);
ALTER TABLE "Store" ADD COLUMN "fullDescription" TEXT;

-- Preserve legacy descriptions as the long-form document and derive the compact
-- value once. New writes use the two independent fields.
UPDATE "Store"
SET
  "fullDescription" = COALESCE("fullDescription", "description"),
  "shortDescription" = COALESCE("shortDescription", LEFT("description", 154))
WHERE "description" IS NOT NULL;
