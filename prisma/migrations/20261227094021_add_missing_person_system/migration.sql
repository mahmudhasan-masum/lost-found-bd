-- CreateEnum
CREATE TYPE "MissingPersonCaseType" AS ENUM ('MISSING_PERSON', 'FOUND_PERSON');

-- CreateEnum
CREATE TYPE "MissingPersonStatus" AS ENUM ('PENDING', 'UNDER_REVIEW', 'VERIFIED', 'FOUND', 'CLOSED', 'REJECTED');

-- CreateEnum
CREATE TYPE "MissingPersonImageVisibility" AS ENUM ('PUBLIC', 'PRIVATE', 'ADMIN_ONLY');

-- CreateEnum
CREATE TYPE "MissingPersonRequestStatus" AS ENUM ('PENDING', 'ACCEPTED', 'REJECTED', 'CANCELLED');

-- CreateTable
CREATE TABLE "missing_person_case" (
    "id" TEXT NOT NULL,
    "caseType" "MissingPersonCaseType" NOT NULL,
    "status" "MissingPersonStatus" NOT NULL DEFAULT 'PENDING',
    "personName" TEXT,
    "publicName" TEXT,
    "nickname" TEXT,
    "age" INTEGER,
    "ageIsApproximate" BOOLEAN NOT NULL DEFAULT false,
    "gender" TEXT,
    "height" TEXT,
    "physicalDescription" TEXT,
    "distinguishingMarks" TEXT,
    "clothingDescription" TEXT,
    "incidentDate" TIMESTAMP(3) NOT NULL,
    "incidentTime" TEXT,
    "division" TEXT NOT NULL,
    "district" TEXT NOT NULL,
    "upazila" TEXT NOT NULL,
    "union" TEXT,
    "village" TEXT,
    "lastSeenArea" TEXT NOT NULL,
    "circumstances" TEXT NOT NULL,
    "additionalInformation" TEXT,
    "reporterName" TEXT NOT NULL,
    "reporterRelationship" TEXT NOT NULL,
    "reporterPhone" TEXT NOT NULL,
    "reporterEmail" TEXT,
    "consentToPublish" BOOLEAN NOT NULL DEFAULT false,
    "consentToImage" BOOLEAN NOT NULL DEFAULT false,
    "privacyReviewed" BOOLEAN NOT NULL DEFAULT false,
    "policeReportNumber" TEXT,
    "adminNote" TEXT,
    "verifiedAt" TIMESTAMP(3),
    "verifiedById" TEXT,
    "userId" TEXT NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "missing_person_case_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "missing_person_image" (
    "id" TEXT NOT NULL,
    "imageUrl" TEXT NOT NULL,
    "publicId" TEXT NOT NULL,
    "visibility" "MissingPersonImageVisibility" NOT NULL DEFAULT 'ADMIN_ONLY',
    "caseId" TEXT NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "missing_person_image_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "missing_person_contact_request" (
    "id" TEXT NOT NULL,
    "message" TEXT NOT NULL,
    "contactPhone" TEXT,
    "status" "MissingPersonRequestStatus" NOT NULL DEFAULT 'PENDING',
    "caseId" TEXT NOT NULL,
    "requesterId" TEXT NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "missing_person_contact_request_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "missing_person_conversation" (
    "id" TEXT NOT NULL,
    "caseId" TEXT NOT NULL,
    "requesterId" TEXT NOT NULL,
    "reporterId" TEXT NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "missing_person_conversation_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "missing_person_message" (
    "id" TEXT NOT NULL,
    "conversationId" TEXT NOT NULL,
    "senderId" TEXT NOT NULL,
    "message" TEXT NOT NULL,
    "isRead" BOOLEAN NOT NULL DEFAULT false,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "missing_person_message_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "missing_person_verification" (
    "id" TEXT NOT NULL,
    "caseId" TEXT NOT NULL,
    "reviewerId" TEXT NOT NULL,
    "action" TEXT NOT NULL,
    "note" TEXT,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "missing_person_verification_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "missing_person_audit_log" (
    "id" TEXT NOT NULL,
    "caseId" TEXT NOT NULL,
    "actorId" TEXT,
    "action" TEXT NOT NULL,
    "details" TEXT,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "missing_person_audit_log_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE INDEX "missing_person_case_caseType_status_idx" ON "missing_person_case"("caseType", "status");

-- CreateIndex
CREATE INDEX "missing_person_case_district_upazila_idx" ON "missing_person_case"("district", "upazila");

-- CreateIndex
CREATE INDEX "missing_person_case_userId_idx" ON "missing_person_case"("userId");

-- CreateIndex
CREATE INDEX "missing_person_case_createdAt_idx" ON "missing_person_case"("createdAt");

-- CreateIndex
CREATE INDEX "missing_person_image_caseId_idx" ON "missing_person_image"("caseId");

-- CreateIndex
CREATE INDEX "missing_person_contact_request_caseId_status_idx" ON "missing_person_contact_request"("caseId", "status");

-- CreateIndex
CREATE INDEX "missing_person_contact_request_requesterId_idx" ON "missing_person_contact_request"("requesterId");

-- CreateIndex
CREATE INDEX "missing_person_conversation_reporterId_idx" ON "missing_person_conversation"("reporterId");

-- CreateIndex
CREATE UNIQUE INDEX "missing_person_conversation_caseId_requesterId_key" ON "missing_person_conversation"("caseId", "requesterId");

-- CreateIndex
CREATE INDEX "missing_person_message_conversationId_createdAt_idx" ON "missing_person_message"("conversationId", "createdAt");

-- CreateIndex
CREATE INDEX "missing_person_message_senderId_idx" ON "missing_person_message"("senderId");

-- CreateIndex
CREATE INDEX "missing_person_verification_caseId_idx" ON "missing_person_verification"("caseId");

-- CreateIndex
CREATE INDEX "missing_person_verification_reviewerId_idx" ON "missing_person_verification"("reviewerId");

-- CreateIndex
CREATE INDEX "missing_person_audit_log_caseId_createdAt_idx" ON "missing_person_audit_log"("caseId", "createdAt");

-- CreateIndex
CREATE INDEX "missing_person_audit_log_actorId_idx" ON "missing_person_audit_log"("actorId");

-- AddForeignKey
ALTER TABLE "missing_person_case" ADD CONSTRAINT "missing_person_case_userId_fkey" FOREIGN KEY ("userId") REFERENCES "better_auth"."user"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "missing_person_image" ADD CONSTRAINT "missing_person_image_caseId_fkey" FOREIGN KEY ("caseId") REFERENCES "missing_person_case"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "missing_person_contact_request" ADD CONSTRAINT "missing_person_contact_request_caseId_fkey" FOREIGN KEY ("caseId") REFERENCES "missing_person_case"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "missing_person_contact_request" ADD CONSTRAINT "missing_person_contact_request_requesterId_fkey" FOREIGN KEY ("requesterId") REFERENCES "better_auth"."user"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "missing_person_conversation" ADD CONSTRAINT "missing_person_conversation_caseId_fkey" FOREIGN KEY ("caseId") REFERENCES "missing_person_case"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "missing_person_conversation" ADD CONSTRAINT "missing_person_conversation_requesterId_fkey" FOREIGN KEY ("requesterId") REFERENCES "better_auth"."user"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "missing_person_conversation" ADD CONSTRAINT "missing_person_conversation_reporterId_fkey" FOREIGN KEY ("reporterId") REFERENCES "better_auth"."user"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "missing_person_message" ADD CONSTRAINT "missing_person_message_conversationId_fkey" FOREIGN KEY ("conversationId") REFERENCES "missing_person_conversation"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "missing_person_message" ADD CONSTRAINT "missing_person_message_senderId_fkey" FOREIGN KEY ("senderId") REFERENCES "better_auth"."user"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "missing_person_verification" ADD CONSTRAINT "missing_person_verification_caseId_fkey" FOREIGN KEY ("caseId") REFERENCES "missing_person_case"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "missing_person_audit_log" ADD CONSTRAINT "missing_person_audit_log_caseId_fkey" FOREIGN KEY ("caseId") REFERENCES "missing_person_case"("id") ON DELETE CASCADE ON UPDATE CASCADE;
