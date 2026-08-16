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
    console.log("Testing Project Status Values..\n");

    // 1. Create Company
    const company = await prisma.company.create({
        data: {
            name: "Project Status Test Company",
        },
    });

    console.log("Company created:", company.id);

    // 2. Create projects using each ProjectStatus value
    const statuses = [
        "PLANNING",
        "ACTIVE",
        "ON_HOLD",
        "COMPLETED",
        "CANCELLED",
    ] as const;

    const projects = [];

    for (let i = 0; i < statuses.length; i++) {
        const project = await prisma.project.create({
            data: {
                companyId: company.id,
                projectNumber: `STATUS-${i + 1}`,
                name: `Project Status Test ${statuses[i]}`,
                status: statuses[i],
                startDate: new Date("2026-01-01"),
            },
        });

        projects.push(project);

        console.log(
            `Project created with status ${statuses[i]}:`,
            project.id
        );
    }

    // 3. Read the stored values back from PostgreSQL
    const storedProjects = await prisma.project.findMany({
        where: {
            companyId: company.id,
        },
        select: {
            projectNumber: true,
            status: true,
        },
        orderBy: {
            projectNumber: "asc",
        },
    });

    console.log("\nStored Project Status Values:");
    console.table(storedProjects);

    // 4. Cleanup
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
        console.error("Project status test failed:", error);
        process.exitCode = 1;
    })
    .finally(async () => {
        await prisma.$disconnect();
    });

