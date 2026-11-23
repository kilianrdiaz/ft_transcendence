ALTER TABLE "Event" ADD COLUMN "illustrationIndex" INTEGER;
ALTER TABLE "Event" ADD CONSTRAINT "Event_illustrationIndex_check" CHECK ("illustrationIndex" BETWEEN -1 AND 2);
