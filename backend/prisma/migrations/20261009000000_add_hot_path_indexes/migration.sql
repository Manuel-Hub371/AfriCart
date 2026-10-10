-- Hot-path indexes (see AUDIT.md L3).
-- IF NOT EXISTS keeps this migration safe against databases that were created
-- out-of-band with `prisma db push` and may already carry some of these indexes.

-- Store: vendor lookups and public storefront filtering.
CREATE INDEX IF NOT EXISTS "Store_vendorProfileId_idx" ON "Store"("vendorProfileId");
CREATE INDEX IF NOT EXISTS "Store_status_isPublic_deletedAt_idx" ON "Store"("status", "isPublic", "deletedAt");

-- Order: payment reconciliation / failed-payment dashboards.
CREATE INDEX IF NOT EXISTS "Order_paymentStatus_idx" ON "Order"("paymentStatus");

-- Conversation: inbox ordering.
CREATE INDEX IF NOT EXISTS "Conversation_lastMessageAt_idx" ON "Conversation"("lastMessageAt");

-- Message: sender history.
CREATE INDEX IF NOT EXISTS "Message_senderId_idx" ON "Message"("senderId");

-- SupportTicket: customer support queue.
CREATE INDEX IF NOT EXISTS "SupportTicket_userId_idx" ON "SupportTicket"("userId");
CREATE INDEX IF NOT EXISTS "SupportTicket_status_createdAt_idx" ON "SupportTicket"("status", "createdAt");

-- LoginHistory: security review per user.
CREATE INDEX IF NOT EXISTS "LoginHistory_userId_createdAt_idx" ON "LoginHistory"("userId", "createdAt");
CREATE INDEX IF NOT EXISTS "LoginHistory_createdAt_idx" ON "LoginHistory"("createdAt");

-- AuditLog: activity feeds and actor review.
CREATE INDEX IF NOT EXISTS "AuditLog_actorId_createdAt_idx" ON "AuditLog"("actorId", "createdAt");
CREATE INDEX IF NOT EXISTS "AuditLog_action_createdAt_idx" ON "AuditLog"("action", "createdAt");

-- ProductVariant / ProductQuestion: relation-driven lookups.
CREATE INDEX IF NOT EXISTS "ProductVariant_productId_idx" ON "ProductVariant"("productId");
CREATE INDEX IF NOT EXISTS "ProductQuestion_productId_idx" ON "ProductQuestion"("productId");

-- Product: category browsing and storefront listing.
CREATE INDEX IF NOT EXISTS "Product_categoryId_idx" ON "Product"("categoryId");
CREATE INDEX IF NOT EXISTS "Product_storeId_status_deletedAt_idx" ON "Product"("storeId", "status", "deletedAt");
