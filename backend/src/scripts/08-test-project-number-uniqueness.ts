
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
    console.log("Testing Project Number Uniqueness..\n");

    // --------------------------------------------------
    // 1. Create two companies
    // --------------------------------------------------

    const companyA = await prisma.company.create({
        data: {
            name: "Project Number Test Company A",
        },
    });

    const companyB = await prisma.company.create({
        data: {
            name: "Project Number Test Company B",
        },
    });

    console.log("Company A created:", companyA.id);
    console.log("Company B created:", companyB.id);

    // --------------------------------------------------
    // 2. Create PROJ-001 in Company A
    // --------------------------------------------------

    const projectA = await prisma.project.create({
        data: {
            companyId: companyA.id,
            projectNumber: "PROJ-001",
            name: "Company A Project",
            status: "PLANNING",
            startDate: new Date("2026-01-01"),
        },
    });

    console.log(
        "PROJ-001 created in Company A:",
        projectA.id
    );

    // --------------------------------------------------
    // 3. Attempt duplicate PROJ-001 in Company A
    // --------------------------------------------------

    try {
        await prisma.project.create({
            data: {
                companyId: companyA.id,
                projectNumber: "PROJ-001",
                name: "Duplicate Company A Project",
                status: "PLANNING",
                startDate: new Date("2026-02-01"),
            },
        });

        console.error(
            "ERROR: Duplicate project number was allowed in Company A."
        );
    } catch (error: any) {
        console.log(
            "Duplicate PROJ-001 in Company A correctly rejected."
        );

        console.log("Prisma error code:", error.code);
    }

    // --------------------------------------------------
    // 4. Create same project number in Company B
    // --------------------------------------------------

    const projectB = await prisma.project.create({
        data: {
            companyId: companyB.id,
            projectNumber: "PROJ-001",
            name: "Company B Project",
            status: "PLANNING",
            startDate: new Date("2026-03-01"),
        },
    });

    console.log(
        "PROJ-001 created in Company B:",
        projectB.id
    );

    console.log(
        "\nSame project number across different companies correctly allowed."
    );

    // --------------------------------------------------
    // 5. Cleanup
    // --------------------------------------------------

    await prisma.project.deleteMany({
        where: {
            id: {
                in: [projectA.id, projectB.id],
            },
        },
    });

    await prisma.company.deleteMany({
        where: {
            id: {
                in: [companyA.id, companyB.id],
            },
        },
    });

    console.log("\nTest data cleaned up successfully.");
}

main()
    .catch((error) => {
        console.error(
            "Project number uniqueness test failed:",
            error
        );

        process.exitCode = 1;
    })
    .finally(async () => {
        await prisma.$disconnect();

    })
