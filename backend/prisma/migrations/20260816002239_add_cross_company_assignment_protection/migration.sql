/*
  Warnings:

  - A unique constraint covering the columns `[companyId,id]` on the table `Employee` will be added. If there are existing duplicate values, this will fail.
  - A unique constraint covering the columns `[companyId,id]` on the table `Project` will be added. If there are existing duplicate values, this will fail.
  - Added the required column `companyId` to the `EmployeeProject` table without a default value. This is not possible if the table is not empty.

*/
-- DropForeignKey
ALTER TABLE "EmployeeProject" DROP CONSTRAINT "EmployeeProject_employeeId_fkey";

-- DropForeignKey
ALTER TABLE "EmployeeProject" DROP CONSTRAINT "EmployeeProject_projectId_fkey";

-- AlterTable
ALTER TABLE "EmployeeProject" ADD COLUMN     "companyId" TEXT NOT NULL;

-- CreateIndex
CREATE UNIQUE INDEX "Employee_companyId_id_key" ON "Employee"("companyId", "id");

-- CreateIndex
CREATE INDEX "EmployeeProject_companyId_idx" ON "EmployeeProject"("companyId");

-- CreateIndex
CREATE UNIQUE INDEX "Project_companyId_id_key" ON "Project"("companyId", "id");

-- AddForeignKey
ALTER TABLE "EmployeeProject" ADD CONSTRAINT "EmployeeProject_companyId_employeeId_fkey" FOREIGN KEY ("companyId", "employeeId") REFERENCES "Employee"("companyId", "id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "EmployeeProject" ADD CONSTRAINT "EmployeeProject_companyId_projectId_fkey" FOREIGN KEY ("companyId", "projectId") REFERENCES "Project"("companyId", "id") ON DELETE RESTRICT ON UPDATE CASCADE;
