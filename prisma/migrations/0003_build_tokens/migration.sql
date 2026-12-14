ALTER TABLE "Build" ADD COLUMN "tokensBurned" BIGINT CHECK ("tokensBurned" >= 0);
