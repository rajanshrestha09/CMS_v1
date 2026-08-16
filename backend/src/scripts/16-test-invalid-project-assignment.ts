import "dotenv/config";
import { randomUUID } from "node:crypto";

import { PrismaPg } from "@prisma/adapter-pg";
import { PrismaClient } from "../generated/prisma/client.js";

const connectionString = process.env.DATABASE_URL;

if (!connectionString) {
  throw new Error("DATABASE_URL is not defined");
}

const adapter = new PrismaPg({ connectionString });
const prisma = new PrismaClient({ adapter });

async function main() {
  console.log("Testing Invalid Project Assignment..\n");

  // --------------------------------------------------
  // 1. Create Company
  // --------------------------------------------------

  const company = await prisma.company.create({
    data: {
      name: "Invalid Project Assignment Test Company",
    },
  });

  console.log("Company created:", company.id);

  // --------------------------------------------------
  // 2. Create valid Employee
  // --------------------------------------------------

  const employee = await prisma.employee.create({
    data: {
      companyId: company.id,
      employeeNumber: "INVALID-PROJ-EMP-001",
      status: "ACTIVE",
      firstName: "Invalid",
      lastName: "ProjectAssignment",
      hireDate: new Date("2026-01-01"),
    },
  });

  console.log("Employee created:", employee.id);

  // --------------------------------------------------
  // 3. Generate a non-existent Project ID
  // --------------------------------------------------

  const invalidProjectId = randomUUID();

  console.log("Non-existent Project ID:", invalidProjectId);

  // --------------------------------------------------
  // 4. Attempt invalid assignment
  // --------------------------------------------------

  try {
    await prisma.employeeProject.create({
      data: {
        companyId: employee.companyId,
        employeeId: employee.id,
        projectId: invalidProjectId,
      },
    });

    throw new Error(
      "Invalid EmployeeProject assignment was incorrectly allowed."
    );
  } catch (error: any) {
    if (error?.code === "P2003") {
      console.log("Invalid Project assignment correctly rejected.");
      console.log("Prisma error code:", error.code);
    } else {
      throw error;
    }
  }

  // --------------------------------------------------
  // 5. Verify no invalid assignment exists
  // --------------------------------------------------

  const invalidAssignments = await prisma.employeeProject.findMany({
    where: {
      employeeId: employee.id,
      projectId: invalidProjectId,
    },
  });

  console.log(
    "\nInvalid EmployeeProject assignments found:",
    invalidAssignments.length
  );

  if (invalidAssignments.length !== 0) {
    throw new Error(
      "Invalid EmployeeProject assignment exists in the database."
    );
  }

  console.log("Project foreign key protection verified successfully.");

  // --------------------------------------------------
  // 6. Cleanup
  // --------------------------------------------------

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
    console.error("Invalid Project assignment test failed:", error);
    process.exitCode = 1;
  })
  .finally(async () => {
    await prisma.$disconnect();
  });