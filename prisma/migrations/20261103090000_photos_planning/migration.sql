ALTER TABLE "Inquiry" ADD COLUMN "privateNotes" TEXT NOT NULL DEFAULT '';
ALTER TABLE "Inquiry" ADD COLUMN "nextStep" TEXT NOT NULL DEFAULT '';
ALTER TABLE "Inquiry" ADD COLUMN "nextStepDate" TEXT;

CREATE TABLE "InquiryPhoto" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "inquiryId" TEXT NOT NULL,
    "data" BLOB NOT NULL,
    "width" INTEGER NOT NULL,
    "height" INTEGER NOT NULL,
    "position" INTEGER NOT NULL,
    CONSTRAINT "InquiryPhoto_inquiryId_fkey" FOREIGN KEY ("inquiryId") REFERENCES "Inquiry" ("id") ON DELETE CASCADE ON UPDATE CASCADE
);
CREATE UNIQUE INDEX "InquiryPhoto_inquiryId_position_key" ON "InquiryPhoto"("inquiryId", "position");
CREATE INDEX "Inquiry_status_nextStepDate_idx" ON "Inquiry"("status", "nextStepDate");
