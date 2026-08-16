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
    console.log("Testing Valid EmployeeProject Assignment.. \n")

    /* =======================Create Company ===============================*/
    const company = await prisma.company.create({
        data: {
            name: "EmployeeProject Assignment Test Company"
        }
    })
    console.log("Company Created: ", company.id)

    /* =======================Create Employee ===============================*/
    const employee = await prisma.employee.create({
        data: {
            companyId: company.id,
            employeeNumber: "ASSIGN-001",
            status: "ACTIVE",
            firstName: "Assignment",
            lastName: "Employee",
            hireDate: new Date("2026-08-14"),
        }
    })
    console.log("Employee created:", employee.id);

    /* =======================Create Project ===============================*/
    const project = await prisma.project.create({
        data: {
            companyId: company.id,
            projectNumber: "ASSIGN-PROJ-001",
            name: "Assignment Test Project",
            status: "ACTIVE",
            city: "Edmonton",
            province: "Alberta",
            startDate: new Date("2026-01-01"),
        }
    })

    console.log("Project created:", project.id);

    // -------------------------------------------------- // 4. Create EmployeeProject assignment // -------------------------------------------------- 
    const assignment = await prisma.employeeProject.create({
        data:
        {
            companyId: employee.companyId,
            employeeId: employee.id,
            projectId: project.id,
        },
    });
    console.log("EmployeeProject assignment created:", assignment.id);

    /*  -------------------------------------------------- 
     5. Retrieve assignment with Employee and Project 
      -------------------------------------------------- */
    const assignmentWithRelations = await prisma.employeeProject.findUnique({
        where: {
            id: assignment.id,
        },
        include: {
            employee: true,
            project: true
        }
    })
    console.log("\nEmployeeProject with relationships:");
    console.dir(assignmentWithRelations, { depth: null });

    /*   --------------------------------------------------
        6. Verify Employee -> Projects relationship 
        -------------------------------------------------- */

    const employeeWithProjects = await prisma.employee.findUnique({
        where: {
            id: employee.id
        },
        include: {
            projects: {
                include: {
                    project: true
                }
            }
        }
    })

    console.log("\nEmployee with assigned projects:");
    console.dir(employeeWithProjects, { depth: null });

    /*  --------------------------------------------------
     7. Verify Project -> Employees relationship 
      -------------------------------------------------- */
    const projectWithEmployees = await prisma.project.findUnique({
        where: {
            id: project.id
        },
        include: {
            employees: {
                include: {
                    employee: true
                }
            }
        }
    })

    console.log("\nEmployee with assigned projects:");
    console.dir(employeeWithProjects, { depth: null });

    /*  --------------------------------------------------
    8. Basic assertions
      -------------------------------------------------- */

    if (
        assignment.employeeId != employee.id ||
        assignment.projectId != project.id
    ) {
        throw new Error("EmployeeProject assignment contains incorrect foreign keys.")
    }


    if (
        !assignmentWithRelations ||
        assignmentWithRelations.employee.id !== employee.id ||
        assignmentWithRelations.project.id !== project.id
    ) {
        throw new Error("EmployeeProject relationships were not retrieved correctly.");
    }


    if (
        employeeWithProjects?.projects.length !== 1 ||
        projectWithEmployees?.employees.length !== 1
    ) {
        throw new Error("EmployeeProject relationship was not correctly reflected on both sides.");
    }


    console.log("\nValid EmployeeProject assignment verified successfully.");

    /*  --------------------------------------------------
        9. Cleanup
   -------------------------------------------------- */
    await prisma.employeeProject.delete({
        where: {
            id: assignment.id,

        },
    });
    await prisma.project.delete({
        where: {
            id: project.id,
        },
    });
    await prisma.employee.delete({
        where: {
            id: employee.id,

        },
    });
    await prisma.company.delete({
        where: {
            id: company.id,

        },
    });
    console.log("Test data cleaned up successfully.");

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
