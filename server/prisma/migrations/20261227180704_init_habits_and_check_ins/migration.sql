-- CreateTable
CREATE TABLE "habits" (
    "id" TEXT NOT NULL,
    "title" VARCHAR(60) NOT NULL,
    "category" VARCHAR(30) NOT NULL,
    "frequency" VARCHAR(20) NOT NULL,
    "target_per_week" INTEGER NOT NULL,
    "status" VARCHAR(20) NOT NULL DEFAULT 'active',
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "habits_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "habit_check_ins" (
    "id" TEXT NOT NULL,
    "habit_id" TEXT NOT NULL,
    "date" VARCHAR(10) NOT NULL,
    "completed" BOOLEAN NOT NULL DEFAULT true,
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "habit_check_ins_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE INDEX "habits_status_idx" ON "habits"("status");

-- CreateIndex
CREATE INDEX "habits_category_idx" ON "habits"("category");

-- CreateIndex
CREATE INDEX "habit_check_ins_date_idx" ON "habit_check_ins"("date");

-- CreateIndex
CREATE UNIQUE INDEX "habit_check_ins_habit_id_date_key" ON "habit_check_ins"("habit_id", "date");

-- AddForeignKey
ALTER TABLE "habit_check_ins" ADD CONSTRAINT "habit_check_ins_habit_id_fkey" FOREIGN KEY ("habit_id") REFERENCES "habits"("id") ON DELETE CASCADE ON UPDATE CASCADE;
