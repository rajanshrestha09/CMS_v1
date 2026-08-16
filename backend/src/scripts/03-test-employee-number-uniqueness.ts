import "dotenv/config"

import { PrismaPg } from "@prisma/adapter-pg"
import { PrismaClient } from "../generated/prisma/client.js"

const connectionString = process.env.DATABASE_URL

if (!connectionString) {
    throw new Error("DATABASE_URL is not defined!")
}

const adapter = new PrismaPg({ connectionString })

const prisma = new PrismaClient({ adapter })

async function main() {
    console.log("Testing Employee Number Uniqueness.. \n")

    /* ========== 1. Create Company A ============= */
    const companyA = await prisma.company.create({
        data: {
            name: "Employee Number Test Company A"
        }
    })
    console.log("Company A Created:", companyA.id)

    /* ========== 1. Create Company B ============= */
    const companyB = await prisma.company.create({
        data: {
            name: "Employee Number Test Company B"
        }
    })
    console.log("Company B Created:", companyB.id)

    /* ============ 3. Create EMP-001 in Company A ================= */
    const employeeA = await prisma.employee.create({
        data: {
            companyId: companyA.id,
            employeeNumber: "EMP-001",
            status: "ACTIVE",
            firstName: "Employee",
            lastName: "One",
            hireDate: new Date()

        }
    })
    console.log(
        "Employee EMP-001 created in Company A:", employeeA.id);

    /*  ============ 4. Attempt duplicate EMP-001 in Company A ================= */
    try {
        await prisma.employee.create({
            data: {
                companyId: companyA.id,
                employeeNumber: "EMP-001",
                status: "ACTIVE",
                firstName: "Duplicate",
                lastName: "Employee",
                hireDate: new Date(),
            },
        });

        console.error(
            "ERROR: Duplicate EMP-001 was allowed in Company A."
        );
    } catch (error) {
        console.log(
            "Duplicate EMP-001 in Company A correctly rejected."
        );
    }

    /* ================== 5. Create EMP-001 in Company B  ============= */
    const employeeB = await prisma.employee.create({
        data: {
            companyId: companyB.id,
            employeeNumber: "EMP-001",
            status: "ACTIVE",
            firstName: "Employee",
            lastName: "Two",
            hireDate: new Date(),
        },
    });

    console.log(
        "Employee EMP-001 created in Company B:",
        employeeB.id
    );

    console.log(
        "Same employee number across different companies correctly allowed."
    );

    // 6. Cleanup
    await prisma.employee.delete({
        where: {
            id: employeeA.id,
        },
    });

    await prisma.employee.delete({
        where: {
            id: employeeB.id,
        },
    });

    await prisma.company.delete({
        where: {
            id: companyA.id,
        },
    });

    await prisma.company.delete({
        where: {
            id: companyB.id,
        },
    });

    console.log("\nTest data cleaned up successfully.");
}

main()
    .catch((error) => {
        console.error(
            "Employee number uniqueness test failed:",
            error
        );

        process.exitCode = 1;
    })
    .finally(async () => {
        await prisma.$disconnect();
    });