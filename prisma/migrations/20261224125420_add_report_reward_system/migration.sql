-- CreateEnum
CREATE TYPE "ReportRewardType" AS ENUM ('CASH', 'GIFT', 'OTHER');

-- AlterTable
ALTER TABLE "report" ADD COLUMN     "hasReward" BOOLEAN NOT NULL DEFAULT false,
ADD COLUMN     "rewardAmount" INTEGER,
ADD COLUMN     "rewardDescription" TEXT,
ADD COLUMN     "rewardTerms" TEXT,
ADD COLUMN     "rewardType" "ReportRewardType";
