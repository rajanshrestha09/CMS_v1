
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
        "Verifying EmployeeProject Foreign Keys..\n"
    );

    const foreignKeys = await prisma.$queryRaw<
        {
            constraint_name: string;
            column_name: string;
            referenced_table: string;
            referenced_column: string;
        }[]
    >`
        SELECT
            tc.constraint_name,
            kcu.column_name,
            ccu.table_name AS referenced_table,
            ccu.column_name AS referenced_column
        FROM information_schema.table_constraints AS tc
        JOIN information_schema.key_column_usage AS kcu
            ON tc.constraint_name = kcu.constraint_name
            AND tc.table_schema = kcu.table_schema
        JOIN information_schema.constraint_column_usage AS ccu
            ON ccu.constraint_name = tc.constraint_name
            AND ccu.table_schema = tc.table_schema
        WHERE tc.constraint_type = 'FOREIGN KEY'
          AND tc.table_name = 'EmployeeProject'
        ORDER BY tc.constraint_name;
    `;

    console.log("EmployeeProject Foreign Keys:");
    console.table(foreignKeys);

    // --------------------------------------------------
    // Expected foreign keys
    // --------------------------------------------------

    const hasEmployeeForeignKey = foreignKeys.some(
        (foreignKey) =>
            foreignKey.column_name === "employeeId" &&
            foreignKey.referenced_table === "Employee" &&
            foreignKey.referenced_column === "id"
    );

    const hasProjectForeignKey = foreignKeys.some(
        (foreignKey) =>
            foreignKey.column_name === "projectId" &&
            foreignKey.referenced_table === "Project" &&
            foreignKey.referenced_column === "id"
    );

    // --------------------------------------------------
    // Verification
    // --------------------------------------------------

    if (!hasEmployeeForeignKey) {
        throw new Error(
            "EmployeeProject.employeeId foreign key is missing."
        );
    }

    console.log(
        "EmployeeProject.employeeId -> Employee.id foreign key verified."
    );

    if (!hasProjectForeignKey) {
        throw new Error(
            "EmployeeProject.projectId foreign key is missing."
        );
    }

    console.log(
        "EmployeeProject.projectId -> Project.id foreign key verified."
    );

    // --------------------------------------------------
    // Final verification
    // --------------------------------------------------

    if (foreignKeys.length !== 2) {
        throw new Error(
            `Expected exactly 2 EmployeeProject foreign keys, found ${foreignKeys.length}.`
        );
    }

    console.log(
        "\nEmployeeProject foreign key verification passed successfully."
    );
}

main()
    .catch((error) => {
        console.error(
            "\nEmployeeProject foreign key verification failed:",
            error
        );

        process.exitCode = 1;
    })
    .finally(async () => {
        await prisma.$disconnect();
    });

