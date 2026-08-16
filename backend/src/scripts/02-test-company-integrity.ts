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
    console.log("Testing Company Deleteion Behavior.... \n")

    /* ========================================
        Scenorio A - Empty Company can be deleted.
    =========================================== */

    const emptyCompany = await prisma.company.create({
        data: {
            name: "Empty Delete Test Company"
        }
    })
    console.log("Empty company created: ", emptyCompany.id)

    await prisma.company.delete({
        where: {
            id: emptyCompany.id
        }
    })
    console.log("Empty company deleted successfully.\n");


    /* =====================================================
         Scenario B — Company with Employee cannot be deleted
    ===================================================== */
    const employeeCompany = await prisma.company.create({
        data: {
            name: "Employee Delete Test Company"
        }
    });

    const employee = await prisma.employee.create({
        data: {
            companyId: employeeCompany.id,
            employeeNumber: "DEL-EMP-001",
            status: "ACTIVE",
            firstName: "Test",
            lastName: "Test",
            hireDate: new Date()
        }
    })
    console.log("Employee test company created:", employeeCompany.id);
    console.log("Employee created:", employee.id);

    try {
        await prisma.company.delete({
            where: {
                id: emptyCompany.id
            }
        })
        throw new Error("Company with an Employee should NOT have been deleted.");
    } catch (error) {
        if (error instanceof Error && error.message === "Company with an Employee should NOT have been deleted.") {
            throw error
        }
        console.log("Company with Employee deletion correctly blocked.");
    }

    /* =====================================================
        Scenario B — Company with Employee cannot be deleted
   ===================================================== */
    const projectCompany = await prisma.company.create({
        data: {
            name: "Project Delete Test Company",
        },
    });

    const project = await prisma.project.create({
        data: {
            companyId: projectCompany.id,
            projectNumber: "DEL-PROJ-001",
            name: "Delete Test Project",
            status: "PLANNING",
            startDate: new Date(),
        },
    });
    console.log("\nProject test company created:", projectCompany.id);
    console.log("Project created:", project.id);

    try {
        await prisma.company.delete({
            where: {
                id: projectCompany.id,
            },
        });

        throw new Error(
            "Company with a Project should NOT have been deleted."
        );
    } catch (error) {
        if (
            error instanceof Error &&
            error.message ===
            "Company with a Project should NOT have been deleted."
        ) {
            throw error;
        }

        console.log("Company with Project deletion correctly blocked.");
    }

    /*  =====================================================
        Cleanup dependent records first
     =====================================================*/

    await prisma.project.delete({
        where: {
            id: project.id
        }
    })


    await prisma.company.delete({
        where: {
            id: projectCompany.id,
        },
    });

    await prisma.employee.delete({
        where: {
            id: employee.id,
        },
    });

    await prisma.company.delete({
        where: {
            id: employeeCompany.id,
        },
    });
    console.log("\nTest data cleaned up successfully.");
}

main()
    .catch((error) => {
        console.error("Company deletetion test failed.", error)
    })
    .finally(async () => {
        await prisma.$disconnect()
    })