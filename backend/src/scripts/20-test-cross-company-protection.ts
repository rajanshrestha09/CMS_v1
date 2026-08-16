import "dotenv/config"

import { PrismaPg } from "@prisma/adapter-pg"
import { PrismaClient } from "../generated/prisma/client.js"

const connectionString = process.env.DATABASE_URL

const adapter = new PrismaPg({ connectionString })
const prisma = new PrismaClient({ adapter })

async function main() {
    console.log("Testing Cross-Company Assignment Protection..\n");

    let companyAId: string | undefined;
    let companyBId: string | undefined;
    let employeeId: string | undefined;
    let projectId: string | undefined;

    try {
        // --------------------------------------------------
        // 1. Create Company A
        // --------------------------------------------------

        const companyA = await prisma.company.create({
            data: {
                name: "Cross Company Protection A",
            },
        });

        companyAId = companyA.id;

        console.log("Company A created:", companyA.id);

        // --------------------------------------------------
        // 2. Create Company B
        // --------------------------------------------------

        const companyB = await prisma.company.create({
            data: {
                name: "Cross Company Protection B",
            },
        });

        companyBId = companyB.id;

        console.log("Company B created:", companyB.id);

        // --------------------------------------------------
        // 3. Create Employee in Company A
        // --------------------------------------------------

        const employee = await prisma.employee.create({
            data: {
                companyId: companyA.id,
                employeeNumber: "CROSS-PROTECT-EMP-001",
                status: "ACTIVE",
                firstName: "CompanyA",
                lastName: "Employee",
                hireDate: new Date("2026-01-01"),
            },
        });

        employeeId = employee.id;

        console.log("Employee A created:", employee.id);
        console.log("Employee companyId:", employee.companyId);

        // --------------------------------------------------
        // 4. Create Project in Company B
        // --------------------------------------------------

        const project = await prisma.project.create({
            data: {
                companyId: companyB.id,
                projectNumber: "CROSS-PROTECT-PROJ-001",
                name: "Company B Project",
                status: "ACTIVE",
                startDate: new Date("2026-01-01"),
            },
        });

        projectId = project.id;

        console.log("Project B created:", project.id);
        console.log("Project companyId:", project.companyId);

        // --------------------------------------------------
        // 5. Verify different companies
        // --------------------------------------------------

        console.log("\nEmployee Company:", employee.companyId);
        console.log("Project Company:", project.companyId);

        if (employee.companyId === project.companyId) {
            throw new Error(
                "Test setup failed: Employee and Project belong to the same Company."
            );
        }

        console.log(
            "\nVerified: Employee and Project belong to different companies."
        );

        // --------------------------------------------------
        // 6. Attempt cross-company assignment
        // --------------------------------------------------

        console.log("\nAttempting cross-company assignment...");

        let assignmentRejected = false;

        try {
            await prisma.employeeProject.create({
                data: {
                    companyId: employee.companyId,
                    employeeId: employee.id,
                    projectId: project.id,
                },
            });

            // If execution reaches here, the database
            // incorrectly allowed the assignment.
            console.error(
                "\nCROSS-COMPANY ASSIGNMENT WAS ALLOWED."
            );

        } catch (error: unknown) {
            const prismaError = error as {
                code?: string;
                message?: string;
            };

            console.log("\nAssignment rejected.");

            console.log(
                "Prisma error code:",
                prismaError.code ?? "UNKNOWN"
            );

            // P2003 = Foreign key constraint violation
            if (prismaError.code === "P2003") {
                assignmentRejected = true;

                console.log(
                    "Cross-company assignment correctly rejected."
                );
            } else {
                console.error(
                    "Unexpected database error:",
                    prismaError.message
                );

                throw error;
            }
        }

        // --------------------------------------------------
        // 7. Verify rejection
        // --------------------------------------------------

        if (!assignmentRejected) {
            throw new Error(
                "Cross-company assignment protection failed."
            );
        }

        // --------------------------------------------------
        // 8. Verify no invalid assignment exists
        // --------------------------------------------------

        const invalidAssignments =
            await prisma.employeeProject.findMany({
                where: {
                    employeeId: employee.id,
                    projectId: project.id,
                },
            });

        console.log(
            "\nCross-company assignment records found:",
            invalidAssignments.length
        );

        if (invalidAssignments.length !== 0) {
            throw new Error(
                "Invalid cross-company EmployeeProject assignment exists."
            );
        }

        console.log(
            "Cross-company assignment protection verified successfully."
        );
    } finally {
        // --------------------------------------------------
        // 9. Cleanup
        // --------------------------------------------------

        // Delete any EmployeeProject records first.
        if (employeeId) {
            await prisma.employeeProject.deleteMany({
                where: {
                    employeeId,
                },
            });
        }

        if (projectId) {
            await prisma.employeeProject.deleteMany({
                where: {
                    projectId,
                },
            });
        }

        // Delete Employee before Company A.
        if (employeeId) {
            await prisma.employee.delete({
                where: {
                    id: employeeId,
                },
            });
        }

        // Delete Project before Company B.
        if (projectId) {
            await prisma.project.delete({
                where: {
                    id: projectId,
                },
            });
        }

        // Delete Companies last.
        if (companyAId) {
            await prisma.company.delete({
                where: {
                    id: companyAId,
                },
            });
        }

        if (companyBId) {
            await prisma.company.delete({
                where: {
                    id: companyBId,
                },
            });
        }

        console.log("\nTest data cleaned up successfully.");
    }
}

main()
    .catch((error) => {
        console.error("\nTest failed:", error);
        process.exitCode = 1;
    })
    .finally(async () => {
        await prisma.$disconnect();
    });