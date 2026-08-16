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
    console.log(
        "Verifying EmployeeProject Indexes..\n"
    );

    const indexes = await prisma.$queryRaw<
        {
            indexname: string;
            indexdef: string;
        }[]
    >`
        SELECT
            indexname,
            indexdef
        FROM pg_indexes
        WHERE schemaname = 'public'
          AND tablename = 'EmployeeProject'
        ORDER BY indexname;
    `;

    console.log("EmployeeProject Indexes:");
    console.table(indexes);

    // --------------------------------------------------
    // Expected indexes
    // --------------------------------------------------

    const expectedIndexes = [
        "EmployeeProject_pkey",
        "EmployeeProject_employeeId_idx",
        "EmployeeProject_projectId_idx",
        "EmployeeProject_employeeId_projectId_key",
    ];

    // --------------------------------------------------
    // Verify each expected index exists
    // --------------------------------------------------

    for (const expectedIndex of expectedIndexes) {
        const exists = indexes.some(
            (index) => index.indexname === expectedIndex
        );

        if (!exists) {
            throw new Error(
                `Required index is missing: ${expectedIndex}`
            );
        }

        console.log(
            `Index verified: ${expectedIndex}`
        );
    }

    // --------------------------------------------------
    // Verify exact number of indexes
    // --------------------------------------------------

    if (indexes.length !== expectedIndexes.length) {
        throw new Error(
            `Expected ${expectedIndexes.length} indexes, found ${indexes.length}.`
        );
    }

    // --------------------------------------------------
    // Verify employeeId index
    // --------------------------------------------------

    const employeeIndex = indexes.find(
        (index) =>
            index.indexname ===
            "EmployeeProject_employeeId_idx"
    );

    if (!employeeIndex) {
        throw new Error(
            "EmployeeProject employeeId index is missing."
        );
    }

    if (!employeeIndex.indexdef.includes('"employeeId"')) {
        throw new Error(
            "EmployeeProject employeeId index does not reference employeeId."
        );
    }

    console.log(
        "EmployeeProject.employeeId index verified."
    );

    // --------------------------------------------------
    // Verify projectId index
    // --------------------------------------------------

    const projectIndex = indexes.find(
        (index) =>
            index.indexname ===
            "EmployeeProject_projectId_idx"
    );

    if (!projectIndex) {
        throw new Error(
            "EmployeeProject projectId index is missing."
        );
    }

    if (!projectIndex.indexdef.includes('"projectId"')) {
        throw new Error(
            "EmployeeProject projectId index does not reference projectId."
        );
    }

    console.log(
        "EmployeeProject.projectId index verified."
    );

    // --------------------------------------------------
    // Verify composite unique index
    // --------------------------------------------------

    const uniqueIndex = indexes.find(
        (index) =>
            index.indexname ===
            "EmployeeProject_employeeId_projectId_key"
    );

    if (!uniqueIndex) {
        throw new Error(
            "EmployeeProject composite unique index is missing."
        );
    }

    if (
        !uniqueIndex.indexdef.includes('"employeeId"') ||
        !uniqueIndex.indexdef.includes('"projectId"')
    ) {
        throw new Error(
            "EmployeeProject composite unique index does not contain employeeId and projectId."
        );
    }

    if (!uniqueIndex.indexdef.includes("UNIQUE")) {
        throw new Error(
            "EmployeeProject composite index is not UNIQUE."
        );
    }

    console.log(
        "EmployeeProject.employeeId + projectId unique index verified."
    );

    // --------------------------------------------------
    // Final result
    // --------------------------------------------------

    console.log(
        "\nEmployeeProject index verification passed successfully."
    );
}

main()
    .catch((error) => {
        console.error(
            "\nEmployeeProject index verification failed:",
            error
        );

        process.exitCode = 1;
    })
    .finally(async () => {
        await prisma.$disconnect();
    });

