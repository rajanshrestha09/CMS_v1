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
    console.log("Testing Duplicate Employee Number..\n")

    /* ================= 1. Create  test company ============================ */
    const company = await prisma.company.create({
        data: {
            name: "Duplicate Employee Test Company",
        }
    })
    console.log("Company created:", company.id);

    /* =============== 2. Create first employee ======================= */
    const employee = await prisma.employee.create({
        data: {
            companyId: company.id,
            employeeNumber: "EMP-DUP-001",
            status: "ACTIVE",
            firstName: "First",
            lastName: "Employee",
            hireDate: new Date(),
        },
    });

    console.log("First employee created:", employee.id);

    /* ===== 3. Attempt duplicate employee number */
    try {
        await prisma.employee.create({
            data: {
                companyId: company.id,
                employeeNumber: "EMP-DUP-001",
                status: "ACTIVE",
                firstName: "Duplicateß",
                lastName: "Employee",
                hireDate: new Date(),
            }
        })

        console.error("ERROR: Duplicate employee number was incorrectly allowed.")
    } catch (error: any) {
        console.log("Duplicate employee number correctly rejected.")
        console.log("Prisma error code: ", error.code)
    }

    /* ========== Cleanup ========== */
    await prisma.employee.delete({
        where: {
            id: employee.id
        }
    })
    await prisma.company.delete({
        where: {
            id: company.id,
        },
    });

    console.log("\nTest data cleaned up successfully.");

}
main()
    .catch((error) => {
        console.error("Duplicate employee number test failed:", error);
        process.exitCode = 1;
    })
    .finally(async () => {
        await prisma.$disconnect();
    });