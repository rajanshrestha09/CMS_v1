import "dotenv/config";

import { PrismaPg } from "@prisma/adapter-pg";
import { PrismaClient } from "../generated/prisma/client.js";

const connectionString = process.env.DATABASE_URL;

if (!connectionString) {
  throw new Error("DATABASE_URL is not defined");
}

const adapter = new PrismaPg({ connectionString });
const prisma = new PrismaClient({ adapter });

async function main() {
  console.log("Testing Duplicate EmployeeProject Assignment..\n");

  // --------------------------------------------------
  // 1. Create Company
  // --------------------------------------------------

  const company = await prisma.company.create({
    data: {
      name: "Duplicate Assignment Test Company",
    },
  });

  console.log("Company created:", company.id);

  // --------------------------------------------------
  // 2. Create Employee
  // --------------------------------------------------

  const employee = await prisma.employee.create({
    data: {
      companyId: company.id,
      employeeNumber: "DUP-ASSIGN-001",
      status: "ACTIVE",
      firstName: "Duplicate",
      lastName: "Assignment",
      hireDate: new Date("2026-01-01"),
    },
  });

  console.log("Employee created:", employee.id);

  // --------------------------------------------------
  // 3. Create Project
  // --------------------------------------------------

  const project = await prisma.project.create({
    data: {
      companyId: company.id,
      projectNumber: "DUP-ASSIGN-PROJ-001",
      name: "Duplicate Assignment Test Project",
      status: "ACTIVE",
      city: "Edmonton",
      province: "Alberta",
      startDate: new Date("2026-01-01"),
    },
  });

  console.log("Project created:", project.id);

  // --------------------------------------------------
  // 4. Create first assignment
  // --------------------------------------------------

  const firstAssignment = await prisma.employeeProject.create({
    data: {
      companyId: employee.companyId,
      employeeId: employee.id,
      projectId: project.id,
    },
  });

  console.log("First assignment created:", firstAssignment.id);

  // --------------------------------------------------
  // 5. Attempt duplicate assignment
  // --------------------------------------------------

  try {
    await prisma.employeeProject.create({
      data: {
        companyId: employee.companyId,
        employeeId: employee.id,
        projectId: project.id,
      },
    });

    throw new Error(
      "Duplicate EmployeeProject assignment was incorrectly allowed."
    );
  } catch (error: any) {
    if (error?.code === "P2002") {
      console.log("Duplicate EmployeeProject assignment correctly rejected.");
      console.log("Prisma error code:", error.code);
    } else {
      throw error;
    }
  }

  // --------------------------------------------------
  // 6. Verify only one assignment exists
  // --------------------------------------------------

  const assignments = await prisma.employeeProject.findMany({
    where: {
      employeeId: employee.id,
      projectId: project.id,
    },
  });

  console.log("\nNumber of EmployeeProject assignments:", assignments.length);

  if (assignments.length !== 1) {
    throw new Error(
      `Expected exactly 1 assignment, found ${assignments.length}.`
    );
  }

  console.log("Duplicate assignment protection verified successfully.");

  // --------------------------------------------------
  // 7. Cleanup
  // --------------------------------------------------

  await prisma.employeeProject.delete({
    where: {
      id: firstAssignment.id,
    },
  });

  await prisma.project.delete({
    where: {
      id: project.id,
    },
  });

  await prisma.employee.delete({
    where: {
      id: employee.id,
    },
  });

  await prisma.company.delete({
    where: {
      id: company.id,
    },
  });

  console.log("\nTest data cleaned up successfully.");
}

main()
  .catch((error) => {
    console.error("Duplicate EmployeeProject assignment test failed:", error);
    process.exitCode = 1;
  })
  .finally(async () => {
    await prisma.$disconnect();
  });