import "dotenv/config";

import { PrismaClient } from "../generated/prisma/client.js";
import { PrismaPg } from "@prisma/adapter-pg";

const connectionString = process.env.DATABASE_URL;

if (!connectionString) {
    throw new Error("DATABASE_URL is not defined");
}

const adapter = new PrismaPg({ connectionString });
const prisma = new PrismaClient({ adapter });

async function main() {
    console.log("Testing Employee Termination Fields..\n");

   /*   1. Create test company */
    const company = await prisma.company.create({
        data: {
            name: "Employee Termination Test Company",
        },
    });

    console.log("Company created:", company.id);

    /* --------------------------------------------------
         2. Active employee
    -------------------------------------------------- */

    const hireDate = new Date("2026-01-15");

    const activeEmployee = await prisma.employee.create({
        data: {
            companyId: company.id,
            employeeNumber: "TERM-001",
            status: "ACTIVE",
            firstName: "Active",
            lastName: "Employee",
            hireDate,
            terminationDate: null,
        },
    });

    console.log(
        "Active employee created:",
        activeEmployee.id
    );

    console.log(
        "Active employee termination date:",
        activeEmployee.terminationDate
    );

    /*      --------------------------------------------------
     3. Terminated employee
     -------------------------------------------------- */

    const terminationDate = new Date("2026-07-15");

    const terminatedEmployee = await prisma.employee.create({
        data: {
            companyId: company.id,
            employeeNumber: "TERM-002",
            status: "TERMINATED",
            firstName: "Terminated",
            lastName: "Employee",
            hireDate,
            terminationDate,
        },
    });

    console.log(
        "Terminated employee created:",
        terminatedEmployee.id
    );

    console.log(
        "Terminated employee termination date:",
        terminatedEmployee.terminationDate
    );

        /*     --------------------------------------------------
     4. Read employees back from database
     -------------------------------------------------- */

    const employees = await prisma.employee.findMany({
        where: {
            companyId: company.id,
        },
        orderBy: {
            employeeNumber: "asc",
        },
        select: {
            employeeNumber: true,
            status: true,
            hireDate: true,
            terminationDate: true,
        },
    });

    console.log("\nStored Employee Termination Data:");
    console.table(employees);

    // --------------------------------------------------
    // 5. Cleanup
    // --------------------------------------------------

    await prisma.employee.deleteMany({
        where: {
            companyId: company.id,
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
        console.error(
            "Employee termination test failed:",
            error
        );

        process.exitCode = 1;
    })
    .finally(async () => {
        await prisma.$disconnect();
    });