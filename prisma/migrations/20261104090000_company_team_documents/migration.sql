ALTER TABLE "Admin" ADD COLUMN "name" TEXT NOT NULL DEFAULT '';
ALTER TABLE "Admin" ADD COLUMN "role" TEXT NOT NULL DEFAULT 'MEMBER';
ALTER TABLE "Admin" ADD COLUMN "active" BOOLEAN NOT NULL DEFAULT true;
UPDATE "Admin" SET "role" = 'ADMIN';
ALTER TABLE "Inquiry" ADD COLUMN "companyName" TEXT NOT NULL DEFAULT '';
ALTER TABLE "Inquiry" ADD COLUMN "quantity" INTEGER;
ALTER TABLE "Inquiry" ADD COLUMN "requestedDate" TEXT;
ALTER TABLE "Inquiry" ADD COLUMN "assignedToId" TEXT REFERENCES "Admin"("id") ON DELETE SET NULL ON UPDATE CASCADE;
ALTER TABLE "Inquiry" ADD COLUMN "waitingFor" TEXT NOT NULL DEFAULT 'NONE';
CREATE INDEX "Inquiry_assignedToId_status_idx" ON "Inquiry"("assignedToId", "status");
CREATE INDEX "Inquiry_waitingFor_status_idx" ON "Inquiry"("waitingFor", "status");
CREATE TABLE "InquiryDocument" (
 "id" TEXT NOT NULL PRIMARY KEY,
 "inquiryId" TEXT NOT NULL,
 "data" BLOB NOT NULL,
 "name" TEXT NOT NULL,
 "size" INTEGER NOT NULL,
 "createdAt" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
 CONSTRAINT "InquiryDocument_inquiryId_fkey" FOREIGN KEY ("inquiryId") REFERENCES "Inquiry"("id") ON DELETE CASCADE ON UPDATE CASCADE
);
CREATE INDEX "InquiryDocument_inquiryId_idx" ON "InquiryDocument"("inquiryId");
CREATE TABLE "InquiryEvent" (
 "id" TEXT NOT NULL PRIMARY KEY,
 "inquiryId" TEXT NOT NULL,
 "actorId" TEXT,
 "message" TEXT NOT NULL,
 "createdAt" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
 CONSTRAINT "InquiryEvent_inquiryId_fkey" FOREIGN KEY ("inquiryId") REFERENCES "Inquiry"("id") ON DELETE CASCADE ON UPDATE CASCADE,
 CONSTRAINT "InquiryEvent_actorId_fkey" FOREIGN KEY ("actorId") REFERENCES "Admin"("id") ON DELETE SET NULL ON UPDATE CASCADE
);
CREATE INDEX "InquiryEvent_inquiryId_createdAt_idx" ON "InquiryEvent"("inquiryId", "createdAt");
