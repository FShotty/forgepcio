-- CreateTable
CREATE TABLE "User" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "email" TEXT NOT NULL,
    "emailVerified" DATETIME,
    "name" TEXT,
    "forgeTag" TEXT NOT NULL,
    "password" TEXT NOT NULL,
    "image" TEXT,
    "createdAt" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" DATETIME NOT NULL
);

-- CreateTable
CREATE TABLE "ThreadVote" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "postId" TEXT NOT NULL,
    "value" INTEGER NOT NULL,
    "voterKey" TEXT NOT NULL,
    CONSTRAINT "ThreadVote_postId_fkey" FOREIGN KEY ("postId") REFERENCES "CommunityPost" ("id") ON DELETE CASCADE ON UPDATE CASCADE
);

-- CreateTable
CREATE TABLE "CompletedBuild" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "title" TEXT NOT NULL,
    "description" TEXT NOT NULL,
    "authorName" TEXT NOT NULL DEFAULT 'Anonymous',
    "buildJson" TEXT,
    "imagesJson" TEXT NOT NULL,
    "createdAt" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP
);

-- CreateTable
CREATE TABLE "BuildRating" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "buildId" TEXT NOT NULL,
    "score" INTEGER NOT NULL,
    "voterIp" TEXT NOT NULL,
    "createdAt" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT "BuildRating_buildId_fkey" FOREIGN KEY ("buildId") REFERENCES "CompletedBuild" ("id") ON DELETE CASCADE ON UPDATE CASCADE
);

-- CreateTable
CREATE TABLE "ResellerProject" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "userId" TEXT,
    "name" TEXT NOT NULL,
    "buildJson" TEXT NOT NULL,
    "customCostsJson" TEXT NOT NULL DEFAULT '{}',
    "extraExpensesJson" TEXT NOT NULL DEFAULT '[]',
    "imagesJson" TEXT NOT NULL DEFAULT '[]',
    "salePrice" INTEGER,
    "soldAt" DATETIME,
    "notes" TEXT,
    "createdAt" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" DATETIME NOT NULL,
    CONSTRAINT "ResellerProject_userId_fkey" FOREIGN KEY ("userId") REFERENCES "User" ("id") ON DELETE CASCADE ON UPDATE CASCADE
);

-- RedefineTables
PRAGMA defer_foreign_keys=ON;
PRAGMA foreign_keys=OFF;
CREATE TABLE "new_CommunityPost" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "userId" TEXT,
    "parentId" TEXT,
    "threadRootId" TEXT NOT NULL,
    "title" TEXT,
    "body" TEXT NOT NULL,
    "authorName" TEXT NOT NULL DEFAULT 'Anonymous',
    "buildJson" TEXT,
    "imagesJson" TEXT,
    "createdAt" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT "CommunityPost_userId_fkey" FOREIGN KEY ("userId") REFERENCES "User" ("id") ON DELETE SET NULL ON UPDATE CASCADE,
    CONSTRAINT "CommunityPost_parentId_fkey" FOREIGN KEY ("parentId") REFERENCES "CommunityPost" ("id") ON DELETE CASCADE ON UPDATE CASCADE
);
INSERT INTO "new_CommunityPost" ("authorName", "body", "buildJson", "createdAt", "id", "parentId", "threadRootId", "title") SELECT "authorName", "body", "buildJson", "createdAt", "id", "parentId", "threadRootId", "title" FROM "CommunityPost";
DROP TABLE "CommunityPost";
ALTER TABLE "new_CommunityPost" RENAME TO "CommunityPost";
CREATE INDEX "CommunityPost_threadRootId_idx" ON "CommunityPost"("threadRootId");
CREATE INDEX "CommunityPost_parentId_idx" ON "CommunityPost"("parentId");
CREATE INDEX "CommunityPost_userId_idx" ON "CommunityPost"("userId");
CREATE TABLE "new_SavedBuild" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "userId" TEXT,
    "name" TEXT NOT NULL,
    "budget" INTEGER NOT NULL,
    "usage" TEXT NOT NULL,
    "wantsWifi" BOOLEAN NOT NULL,
    "totalPrice" INTEGER NOT NULL,
    "buildJson" TEXT NOT NULL,
    "notesJson" TEXT NOT NULL,
    "createdAt" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" DATETIME NOT NULL,
    CONSTRAINT "SavedBuild_userId_fkey" FOREIGN KEY ("userId") REFERENCES "User" ("id") ON DELETE CASCADE ON UPDATE CASCADE
);
INSERT INTO "new_SavedBuild" ("budget", "buildJson", "createdAt", "id", "name", "notesJson", "totalPrice", "updatedAt", "usage", "wantsWifi") SELECT "budget", "buildJson", "createdAt", "id", "name", "notesJson", "totalPrice", "updatedAt", "usage", "wantsWifi" FROM "SavedBuild";
DROP TABLE "SavedBuild";
ALTER TABLE "new_SavedBuild" RENAME TO "SavedBuild";
CREATE INDEX "SavedBuild_userId_idx" ON "SavedBuild"("userId");
PRAGMA foreign_keys=ON;
PRAGMA defer_foreign_keys=OFF;

-- CreateIndex
CREATE UNIQUE INDEX "User_email_key" ON "User"("email");

-- CreateIndex
CREATE UNIQUE INDEX "User_forgeTag_key" ON "User"("forgeTag");

-- CreateIndex
CREATE INDEX "ThreadVote_postId_idx" ON "ThreadVote"("postId");

-- CreateIndex
CREATE UNIQUE INDEX "ThreadVote_postId_voterKey_key" ON "ThreadVote"("postId", "voterKey");

-- CreateIndex
CREATE INDEX "BuildRating_buildId_idx" ON "BuildRating"("buildId");

-- CreateIndex
CREATE UNIQUE INDEX "BuildRating_buildId_voterIp_key" ON "BuildRating"("buildId", "voterIp");

-- CreateIndex
CREATE INDEX "ResellerProject_userId_idx" ON "ResellerProject"("userId");

-- CreateIndex
CREATE INDEX "ResellerProject_soldAt_idx" ON "ResellerProject"("soldAt");

-- CreateIndex
CREATE INDEX "ResellerProject_createdAt_idx" ON "ResellerProject"("createdAt");
