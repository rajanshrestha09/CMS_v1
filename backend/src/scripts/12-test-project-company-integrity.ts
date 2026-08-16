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
    console.log("Testing Project -> Company Integrity..\n");

    // --------------------------------------------------
    // 1. Create Company
    // --------------------------------------------------

    const company = await prisma.company.create({
        data: {
            name: "Project Company Integrity Test",
        },
    });

    console.log("Company created:", company.id);

    // --------------------------------------------------
    // 2. Create Project with valid Company
    // --------------------------------------------------

    const validProject = await prisma.project.create({
        data: {
            companyId: company.id,
            projectNumber: "COMP-001",
            name: "Valid Company Project",
            status: "PLANNING",
            startDate: new Date("2026-01-01"),
        },
    });

    console.log(
        "Project created with valid Company:",
        validProject.id
    );

    // --------------------------------------------------
    // 3. Read Project with Company relationship
    // --------------------------------------------------

    const projectWithCompany = await prisma.project.findUnique({
        where: {
            id: validProject.id,
        },
        include: {
            company: true,
        },
    });

    console.log("\nProject with Company relationship:");
    console.dir(projectWithCompany, { depth: null });

    // --------------------------------------------------
    // 4. Attempt Project with nonexistent Company
    // --------------------------------------------------

    const fakeCompanyId = "00000000-0000-0000-0000-000000000000";

    try {
        await prisma.project.create({
            data: {
                companyId: fakeCompanyId,
                projectNumber: "COMP-002",
                name: "Invalid Company Project",
                status: "PLANNING",
                startDate: new Date("2026-01-01"),
            },
        });

        console.error(
            "\nERROR: Project with nonexistent Company was incorrectly allowed."
        );
    } catch (error: any) {
        if (error?.code === "P2003") {
            console.log(
                "\nProject with nonexistent Company correctly rejected."
            );
            console.log("Prisma error code:", error.code);
        } else {
            throw error;
        }
    }

    // --------------------------------------------------
    // 5. Cleanup
    // --------------------------------------------------

    await prisma.project.delete({
        where: {
            id: validProject.id,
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
            "Project -> Company integrity test failed:",
            error
        );
        process.exitCode = 1;
    })
    .finally(async () => {
        await prisma.$disconnect();
    });

