-- AlterTable
ALTER TABLE "Event" ADD COLUMN     "category" TEXT NOT NULL DEFAULT 'Otros',
ADD COLUMN     "color" TEXT NOT NULL DEFAULT '#7c3aed',
ADD COLUMN     "imageUrl" TEXT;
