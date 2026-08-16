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
    console.log("Testing Project Dates..\n");

    // --------------------------------------------------
    // 1. Create Company
    // --------------------------------------------------

    const company = await prisma.company.create({
        data: {
            name: "Project Date Test Company",
        },
    });

    console.log("Company created:", company.id);

    // --------------------------------------------------
    // 2. Create ongoing project
    //    endDate should be null
    // --------------------------------------------------

    const ongoingProject = await prisma.project.create({
        data: {
            companyId: company.id,
            projectNumber: "DATE-001",
            name: "Ongoing Construction Project",
            status: "ACTIVE",
            startDate: new Date("2026-01-15"),
        },
    });

    console.log(
        "Ongoing project created:",
        ongoingProject.id
    );

    console.log(
        "Ongoing project start date:",
        ongoingProject.startDate
    );

    console.log(
        "Ongoing project end date:",
        ongoingProject.endDate
    );

    // --------------------------------------------------
    // 3. Create completed project
    //    endDate should contain a value
    // --------------------------------------------------

    const completedProject = await prisma.project.create({
        data: {
            companyId: company.id,
            projectNumber: "DATE-002",
            name: "Completed Construction Project",
            status: "COMPLETED",
            startDate: new Date("2026-01-15"),
            endDate: new Date("2026-07-15"),
        },
    });

    console.log(
        "\nCompleted project created:",
        completedProject.id
    );

    console.log(
        "Completed project start date:",
        completedProject.startDate
    );

    console.log(
        "Completed project end date:",
        completedProject.endDate
    );

    // --------------------------------------------------
    // 4. Read the projects back
    // --------------------------------------------------

    const projects = await prisma.project.findMany({
        where: {
            companyId: company.id,
        },
        select: {
            projectNumber: true,
            name: true,
            status: true,
            startDate: true,
            endDate: true,
        },
        orderBy: {
            projectNumber: "asc",
        },
    });

    console.log("\nStored Project Date Data:");
    console.table(projects);

    // --------------------------------------------------
    // 5. Cleanup
    // --------------------------------------------------

    await prisma.project.deleteMany({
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
        console.error("Project date test failed:", error);
        process.exitCode = 1;
    })
    .finally(async () => {
        await prisma.$disconnect();
    });

