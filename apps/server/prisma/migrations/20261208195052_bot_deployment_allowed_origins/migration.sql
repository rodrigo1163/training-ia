/*
  Warnings:

  - You are about to drop the column `allowedOrigins` on the `bot_deployment` table. All the data in the column will be lost.

*/
-- AlterTable
ALTER TABLE "bot_deployment" DROP COLUMN "allowedOrigins";

-- CreateTable
CREATE TABLE "bot_deployment_allowed_origin" (
    "deploymentId" TEXT NOT NULL,
    "origin" TEXT NOT NULL,

    CONSTRAINT "bot_deployment_allowed_origin_pkey" PRIMARY KEY ("deploymentId","origin")
);

-- AddForeignKey
ALTER TABLE "bot_deployment_allowed_origin" ADD CONSTRAINT "bot_deployment_allowed_origin_deploymentId_fkey" FOREIGN KEY ("deploymentId") REFERENCES "bot_deployment"("id") ON DELETE CASCADE ON UPDATE CASCADE;
