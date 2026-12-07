-- CreateTable
CREATE TABLE "ContactMessage" (
    "id" TEXT NOT NULL,
    "submissionId" TEXT NOT NULL,
    "name" VARCHAR(100) NOT NULL,
    "email" VARCHAR(254) NOT NULL,
    "whatsapp" VARCHAR(32),
    "message" VARCHAR(5000) NOT NULL,
    "isRead" BOOLEAN NOT NULL DEFAULT false,
    "emailStatus" VARCHAR(20) NOT NULL DEFAULT 'NOT_CONFIGURED',
    "emailSentAt" TIMESTAMP(3),
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "ContactMessage_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE UNIQUE INDEX "ContactMessage_submissionId_key" ON "ContactMessage"("submissionId");

-- CreateIndex
CREATE INDEX "ContactMessage_createdAt_id_idx" ON "ContactMessage"("createdAt", "id");

-- CreateIndex
CREATE INDEX "ContactMessage_isRead_createdAt_idx" ON "ContactMessage"("isRead", "createdAt");

-- CreateIndex
CREATE INDEX "ContactMessage_email_createdAt_idx" ON "ContactMessage"("email", "createdAt");

-- Private inbox: browser Data API roles have no access. Prisma uses the owner connection.
ALTER TABLE public."ContactMessage" ENABLE ROW LEVEL SECURITY;
REVOKE ALL ON TABLE public."ContactMessage" FROM anon, authenticated;
