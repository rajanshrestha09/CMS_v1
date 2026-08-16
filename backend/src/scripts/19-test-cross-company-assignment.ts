import "dotenv/config"

import { PrismaPg } from "@prisma/adapter-pg"
import { PrismaClient } from "../generated/prisma/client.js"

const connectionString = process.env.DATABASE_URL

const adapter = new PrismaPg({ connectionString })
const prisma = new PrismaClient({ adapter })

async function main() {
    console.log("Testing Cross-Company EmployeeProject Assignment. \n")

    let companyAId: string | undefined;
    let companyBId: string | undefined;
    let employeeAId: string | undefined;
    let projectBId: string | undefined;
    let assignmentId: string | undefined;

    try {
        /* -------------------------------------
        1. Create Company A
        --------------------------------------------*/

        const companyA = await prisma.company.create({
            data: {
                name: "Cross Company Test A",
            },
        });
        companyAId = companyA.id;

        console.log("Company A created: ", companyA.id)

        /* -------------------------------------
        2. Create Company B
        --------------------------------------------*/
        const companyB = await prisma.company.create({
            data: {
                name: "Cross Company Test B",
            },
        });
        companyAId = companyB.id;

        console.log("Company B created: ", companyB.id)

        /* -------------------------------------
        3. Create Employee belonging to Company A
        --------------------------------------------*/
        const employeeA = await prisma.employee.create({
            data: {
                companyId: companyA.id,
                employeeNumber: "CROSS-EMP-001",
                status: "ACTIVE",
                firstName: "CompanyA",
                lastName: "Employee",
                hireDate: new Date("2026-01-01"),
            },
        })
        employeeAId = employeeA.id;

        console.log("Employee A created:", employeeA.id);
        console.log("Employee A companyId:", employeeA.companyId);

        /* -------------------------------------
       4. Create Project belonging to Company B
        --------------------------------------------*/
        const projectB = await prisma.project.create({
            data: {
                companyId: companyB.id,
                projectNumber: "CROSS-PROJ-001",
                name: "Company B Project",
                status: "ACTIVE",
                startDate: new Date("2026-01-01"),
            },
        });

        projectBId = projectB.id;

        console.log("Project B created:", projectB.id);
        console.log("Project B companyId:", projectB.companyId);

        /* -------------------------------------
        5. Attempt cross-company assignment
        --------------------------------------------*/
        console.log("\nAttempting cross-company assignment...");
        console.log("Employee Company:", employeeA.companyId);
        console.log("Project Company:", projectB.companyId);

        try {
            const assignment = await prisma.employeeProject.create({
                data: {
                    companyId: employeeA.companyId,
                    employeeId: employeeA.id,
                    projectId: projectB.id,
                },
            });

            assignmentId = assignment.id;

            console.log("\n CROSS-COMPANY ASSIGNMENT WAS ALLOWED.");
            console.log("Employee A was assigned to Project B.");
            console.log("EmployeeProject ID:", assignment.id);

        } catch (error: any) {
            console.log("\nCross-company assignment was rejected.");

            if (error?.code) {
                console.log("Prisma error code:", error.code);
            }

            console.log("This means the current database prevents this assignment.");
        }

        /* -------------------------------------
         6. Verify the assignment if it was created
        --------------------------------------------*/
        if (assignmentId) {
            const assignment = await prisma.employeeProject.findUnique({
                where: {
                    id: assignmentId
                },
                include: {
                    employee: true,
                    project: true
                }
            })
            console.log("\n Cross company assigment record: ")
            console.dir(assignment, { depth: null })

            if (
                assignment?.employee.companyId !== assignment?.project.companyId
            ) {
                console.log("\n VERIFIED: Employee and Project belong to different companies.")
            }
        }


    } finally {
        /* -------------------------------------
         7. Cleanup
        --------------------------------------------*/
        if (assignmentId) {
            await prisma.employeeProject.delete({
                where: {
                    id: assignmentId,
                },
            });
        }

        if (employeeAId) {
            await prisma.employee.delete({
                where: {
                    id: employeeAId,
                },
            });
        }

        if (projectBId) {
            await prisma.project.delete({
                where: {
                    id: projectBId,
                },
            });
        }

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

        await prisma.$disconnect();
    }
}

main().catch(async (error) => {
    console.error("\nTest failed:", error);

    await prisma.$disconnect();

    process.exit(1);
});