-- RedefineTables
PRAGMA defer_foreign_keys=ON;
PRAGMA foreign_keys=OFF;
CREATE TABLE "new_CallParticipant" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "name" TEXT NOT NULL,
    "email" TEXT,
    "role" TEXT,
    "userId" TEXT,
    "callId" TEXT NOT NULL,
    CONSTRAINT "CallParticipant_callId_fkey" FOREIGN KEY ("callId") REFERENCES "Call" ("id") ON DELETE CASCADE ON UPDATE CASCADE,
    CONSTRAINT "CallParticipant_userId_fkey" FOREIGN KEY ("userId") REFERENCES "User" ("id") ON DELETE SET NULL ON UPDATE CASCADE
);
INSERT INTO "new_CallParticipant" ("callId", "email", "id", "name", "role") SELECT "callId", "email", "id", "name", "role" FROM "CallParticipant";
DROP TABLE "CallParticipant";
ALTER TABLE "new_CallParticipant" RENAME TO "CallParticipant";
PRAGMA foreign_keys=ON;
PRAGMA defer_foreign_keys=OFF;
