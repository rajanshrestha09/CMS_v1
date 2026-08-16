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
    console.log("Testing Employee -> Company Integrity..\n");

    // --------------------------------------------------
    // 1. Create a valid Company
    // --------------------------------------------------

    const company = await prisma.company.create({
        data: {
            name: "Employee Company Integrity Test",
        },
    });

    console.log("Company created:", company.id);

    // --------------------------------------------------
    // 2. Create Employee using valid Company
    // --------------------------------------------------

    const employee = await prisma.employee.create({
        data: {
            companyId: company.id,
            employeeNumber: "COMP-001",
            status: "ACTIVE",
            firstName: "Valid",
            lastName: "Employee",
            hireDate: new Date("2026-01-01"),
        },
    });

    console.log(
        "Employee created with valid Company:",
        employee.id
    );

    // --------------------------------------------------
    // 3. Verify relationship by reading Employee
    // --------------------------------------------------

    const employeeWithCompany =
        await prisma.employee.findUnique({
            where: {
                id: employee.id,
            },
            include: {
                company: true,
            },
        });

    console.log("\nEmployee with Company relationship:");
    console.dir(employeeWithCompany, { depth: null });

    // --------------------------------------------------
    // 4. Attempt Employee with nonexistent Company
    // --------------------------------------------------

    const fakeCompanyId =
        "00000000-0000-0000-0000-000000000000";

    try {
        await prisma.employee.create({
            data: {
                companyId: fakeCompanyId,
                employeeNumber: "INVALID-COMPANY-001",
                status: "ACTIVE",
                firstName: "Invalid",
                lastName: "Company",
                hireDate: new Date("2026-01-01"),
            },
        });

        console.error(
            "\nERROR: Employee with nonexistent Company was allowed."
        );
    } catch (error: any) {
        console.log(
            "\nEmployee with nonexistent Company correctly rejected."
        );

        console.log("Prisma error code:", error.code);
    }

    // --------------------------------------------------
    // 5. Cleanup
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
        console.error(
            "Employee -> Company integrity test failed:",
            error
        );

        process.exitCode = 1;
    })
    .finally(async () => {
        await prisma.$disconnect();
    });

