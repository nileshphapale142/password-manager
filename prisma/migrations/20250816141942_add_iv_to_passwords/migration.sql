/*
  Warnings:

  - Added the required column `iv` to the `Password` table without a default value. This is not possible if the table is not empty.

*/
-- AlterTable
ALTER TABLE "public"."Password" ADD COLUMN     "iv" TEXT NOT NULL;
