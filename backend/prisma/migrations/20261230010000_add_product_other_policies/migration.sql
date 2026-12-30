-- AlterTable
ALTER TABLE "Product" ADD COLUMN "storePolicyId" TEXT,
ADD COLUMN "privacyPolicyId" TEXT;

-- AddForeignKey
ALTER TABLE "Product" ADD CONSTRAINT "Product_storePolicyId_fkey" FOREIGN KEY ("storePolicyId") REFERENCES "StorePolicy"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Product" ADD CONSTRAINT "Product_privacyPolicyId_fkey" FOREIGN KEY ("privacyPolicyId") REFERENCES "PrivacyPolicy"("id") ON DELETE SET NULL ON UPDATE CASCADE;
