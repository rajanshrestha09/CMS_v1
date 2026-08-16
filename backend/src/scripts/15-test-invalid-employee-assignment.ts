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
  console.log("Testing Invalid Employee Assignment..\n");

  // --------------------------------------------------
  // 1. Create Company
  // --------------------------------------------------

  const company = await prisma.company.create({
    data: {
      name: "Invalid Employee Assignment Test Company",
    },
  });

  console.log("Company created:", company.id);

  // --------------------------------------------------
  // 2. Create valid Project
  // --------------------------------------------------

  const project = await prisma.project.create({
    data: {
      companyId: company.id,
      projectNumber: "INVALID-EMP-PROJ-001",
      name: "Invalid Employee Assignment Test Project",
      status: "ACTIVE",
      city: "Edmonton",
      province: "Alberta",
      startDate: new Date("2026-01-01"),
    },
  });

  console.log("Project created:", project.id);

  // --------------------------------------------------
  // 3. Generate a non-existent Employee ID
  // --------------------------------------------------

  const invalidEmployeeId = crypto.randomUUID();

  console.log("Non-existent Employee ID:", invalidEmployeeId);

  // --------------------------------------------------
  // 4. Attempt invalid assignment
  // --------------------------------------------------

  try {
    await prisma.employeeProject.create({
      data: {
        companyId: company.id,
        employeeId: invalidEmployeeId,
        projectId: project.id,
      },
    });

    throw new Error(
      "Invalid EmployeeProject assignment was incorrectly allowed."
    );
  } catch (error: any) {
    if (error?.code === "P2003") {
      console.log("Invalid Employee assignment correctly rejected.");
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
      employeeId: invalidEmployeeId,
      projectId: project.id,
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

  console.log("Employee foreign key protection verified successfully.");

  // --------------------------------------------------
  // 6. Cleanup
  // --------------------------------------------------

  await prisma.project.delete({
    where: {
      id: project.id,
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
    console.error("Invalid Employee assignment test failed:", error);
    process.exitCode = 1;
  })
  .finally(async () => {
    await prisma.$disconnect();
  });