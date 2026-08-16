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
    console.log("Testing Employee Status Values..\n");


    /* =========== 1. Create Test company ================= */
    const company = await prisma.company.create({
        data: {
            name: "Employee Status Test Company",
        },
    });
    console.log("Company created:", company.id);

    /* ====================== 2. Test every valid EmployeeStatus value ============ */
    const statuses = [
        "ACTIVE",
        "INACTIVE",
        "ON_LEAVE",
        "TERMINATED"
    ] as const;

    const employees = []

    for (const [index, status] of statuses.entries()) {
        const employee = await prisma.employee.create({
            data: {
                companyId: company.id,
                employeeNumber: `STATUS-${index + 1}`,
                status,
                firstName: "Test",
                lastName: status,
                hireDate: new Date(),
            },
        })

        employees.push(employee)
        console.log(`Employee created with status ${status}:`, employee.id);
    }

    /* ================== 3. Verify persisted values ===================*/
    const storedEmployees = await prisma.employee.findMany({
        where: {
            companyId: company.id
        },
        orderBy: {
            employeeNumber: 'asc'
        },
        select: {
            employeeNumber: true,
            status: true
        }
    })
    console.log("\nStored Employee Status Values:"); console.table(storedEmployees);

    /* ======================= 4. Cleanup  ======================*/
    await prisma.employee.deleteMany({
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
        console.error("Duplicate employee number test failed:", error);
        process.exitCode = 1;
    })
    .finally(async () => {
        await prisma.$disconnect();
    });