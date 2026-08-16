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
    console.log("Testing Duplicate Project Number..\n");

    // 1. Create Company
    const company = await prisma.company.create({
        data: {
            name: "Duplicate Project Number Test Company",
        },
    });

    console.log("Company created:", company.id);

    // 2. Create first Project
    const firstProject = await prisma.project.create({
        data: {
            companyId: company.id,
            projectNumber: "PROJ-001",
            name: "First Construction Project",
            status: "PLANNING",
            startDate: new Date("2026-01-01"),
        },
    });

    console.log("First project created:", firstProject.id);

    // 3. Attempt duplicate Project Number
    try {
        await prisma.project.create({
            data: {
                companyId: company.id,
                projectNumber: "PROJ-001",
                name: "Duplicate Construction Project",
                status: "PLANNING",
                startDate: new Date("2026-02-01"),
            },
        });

        console.error(
            "ERROR: Duplicate project number was incorrectly allowed."
        );
    } catch (error: any) {
        if (error?.code === "P2002") {
            console.log(
                "Duplicate project number correctly rejected."
            );
            console.log("Prisma error code:", error.code);
        } else {
            throw error;
        }
    }

    // 4. Cleanup
    await prisma.project.delete({
        where: {
            id: firstProject.id,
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
    .catch(async (error) => {
        console.error("Duplicate project number test failed:", error);
        process.exitCode = 1;
    })
    .finally(async () => {
        await prisma.$disconnect();
    });