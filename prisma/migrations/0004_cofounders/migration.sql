CREATE TABLE "Collaboration" (
  "id" TEXT NOT NULL PRIMARY KEY,
  "buildId" TEXT NOT NULL REFERENCES "Build"("id") ON DELETE CASCADE ON UPDATE CASCADE,
  "userId" TEXT NOT NULL REFERENCES "User"("id") ON DELETE CASCADE ON UPDATE CASCADE,
  "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
  "acceptedAt" TIMESTAMP(3)
);
CREATE UNIQUE INDEX "Collaboration_buildId_key" ON "Collaboration"("buildId");
CREATE INDEX "Collaboration_userId_acceptedAt_idx" ON "Collaboration"("userId", "acceptedAt");

ALTER TABLE "BuildUpdate" ADD COLUMN "authorId" TEXT REFERENCES "User"("id") ON DELETE SET NULL ON UPDATE CASCADE;
