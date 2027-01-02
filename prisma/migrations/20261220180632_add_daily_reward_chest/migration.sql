-- AlterTable
ALTER TABLE "User" ADD COLUMN     "chestStreak" INTEGER NOT NULL DEFAULT 0,
ADD COLUMN     "lastChestClaimAt" TIMESTAMP(3);
