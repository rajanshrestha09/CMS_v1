import { EmployeeRepository } from "../modules/workforce/employee.repository.js";
import { ProjectRepository } from "../modules/project/project.repository.js";
import { EmployeeProjectRepository } from "../modules/workforce/employee-project.repository.js";

import { prisma } from "../database/prisma.js";
import { EmployeeStatus, ProjectStatus } from "../generated/prisma/enums.js";
import { EmployeeProjectService } from "../modules/workforce/employee-project.service.js";
import {
    CrossCompanyAssignmentError,
    DuplicateAssignmentError,
} from "../modules/workforce/employee-project.errors.js";
import { EmployeeNotFoundError } from "../modules/workforce/employee.errors.js";
import { ProjectNotFoundError } from "../modules/project/project.errors.js";

const employeeRepository = new EmployeeRepository();
const projectRepository = new ProjectRepository();
const employeeProjectRepository = new EmployeeProjectRepository();

const employeeProjectService = new EmployeeProjectService(
    employeeRepository,
    projectRepository,
    employeeProjectRepository
);

async function main() {
    console.log("Testing service layer...\n");

    let companyA;
    let companyB;
    let employeeA;
    let projectA;
    let projectB;

    try {
        // --------------------------------------------------
        // 1. Create test companies
        // --------------------------------------------------

        companyA = await prisma.company.create({
            data: {
                name: "Service Test Company A",
                legalName: "Service Test Company A Ltd",
                companyNumber: `SERVICE-A-${Date.now()}`,
            },
        });

        companyB = await prisma.company.create({
            data: {
                name: "Service Test Company B",
                legalName: "Service Test Company B Ltd",
                companyNumber: `SERVICE-B-${Date.now()}`,
            },
        });

        console.log("Companies created.");

        // --------------------------------------------------
        // 2. Create employee
        // --------------------------------------------------

        employeeA = await prisma.employee.create({
            data: {
                companyId: companyA.id,
                employeeNumber: `EMP-SERVICE-${Date.now()}`,
                firstName: "Service",
                lastName: "Employee",
                hireDate: new Date(),
                status: EmployeeStatus.ACTIVE
            },
        });

        console.log("Employee created:", employeeA.id);

        // --------------------------------------------------
        // 3. Create projects
        // --------------------------------------------------

        projectA = await prisma.project.create({
            data: {
                companyId: companyA.id,
                projectNumber: `PROJ-SERVICE-A-${Date.now()}`,
                name: "Service Test Project A",
                city: "Edmonton",
                province: "Alberta",
                startDate: new Date(),
                status: ProjectStatus.ACTIVE
            },
        });

        projectB = await prisma.project.create({
            data: {
                companyId: companyB.id,
                projectNumber: `PROJ-SERVICE-B-${Date.now()}`,
                name: "Service Test Project B",
                city: "Edmonton",
                province: "Alberta",
                startDate: new Date(),
                 status: ProjectStatus.ACTIVE
            },
        });

        console.log("Projects created.\n");

        // --------------------------------------------------
        // 4. Test valid assignment
        // --------------------------------------------------

        console.log("Test 1: Valid assignment");

        const assignment =
            await employeeProjectService.createAssignment(
                employeeA.id,
                projectA.id
            );

        if (
            assignment.employeeId !== employeeA.id ||
            assignment.projectId !== projectA.id ||
            assignment.companyId !== companyA.id
        ) {
            throw new Error("Valid assignment returned incorrect data.");
        }

        console.log("✓ Valid assignment created.\n");

        // --------------------------------------------------
        // 5. Test duplicate assignment
        // --------------------------------------------------

        console.log("Test 2: Duplicate assignment");

        try {
            await employeeProjectService.createAssignment(
                employeeA.id,
                projectA.id
            );

            throw new Error(
                "Duplicate assignment was incorrectly allowed."
            );
        } catch (error) {
            if (!(error instanceof DuplicateAssignmentError)) {
                throw error;
            }

            console.log("✓ Duplicate assignment rejected.\n");
        }

        // --------------------------------------------------
        // 6. Test cross-company assignment
        // --------------------------------------------------

        console.log("Test 3: Cross-company assignment");

        try {
            await employeeProjectService.createAssignment(
                employeeA.id,
                projectB.id
            );

            throw new Error(
                "Cross-company assignment was incorrectly allowed."
            );
        } catch (error) {
            if (!(error instanceof CrossCompanyAssignmentError)) {
                throw error;
            }

            console.log("✓ Cross-company assignment rejected.\n");
        }

        // --------------------------------------------------
        // 7. Test missing employee
        // --------------------------------------------------

        console.log("Test 4: Missing employee");

        try {
            await employeeProjectService.createAssignment(
                "00000000-0000-0000-0000-000000000000",
                projectA.id
            );

            throw new Error(
                "Missing employee was incorrectly accepted."
            );
        } catch (error) {
            if (!(error instanceof EmployeeNotFoundError)) {
                throw error;
            }

            console.log("✓ Missing employee rejected.\n");
        }

        // --------------------------------------------------
        // 8. Test missing project
        // --------------------------------------------------

        console.log("Test 5: Missing project");

        try {
            await employeeProjectService.createAssignment(
                employeeA.id,
                "00000000-0000-0000-0000-000000000000"
            );

            throw new Error(
                "Missing project was incorrectly accepted."
            );
        } catch (error) {
            if (!(error instanceof ProjectNotFoundError)) {
                throw error;
            }

            console.log("✓ Missing project rejected.\n");
        }

        // --------------------------------------------------
        // 9. Verify database state
        // --------------------------------------------------

        const assignments = await prisma.employeeProject.findMany({
            where: {
                employeeId: employeeA.id,
            },
        });

        if (assignments.length !== 1) {
            throw new Error(
                `Expected exactly 1 assignment, found ${assignments.length}.`
            );
        }

        console.log("✓ Database contains exactly one valid assignment.\n");

        console.log("Service layer tests passed successfully.");
    } finally {
        // --------------------------------------------------
        // Cleanup
        // --------------------------------------------------

        if (companyA || companyB) {
            await prisma.employeeProject.deleteMany({
                where: {
                    OR: [
                        companyA
                            ? { companyId: companyA.id }
                            : undefined,
                        companyB
                            ? { companyId: companyB.id }
                            : undefined,
                    ].filter(Boolean) as { companyId: string }[],
                },
            });

            if (companyA) {
                await prisma.employee.deleteMany({
                    where: {
                        companyId: companyA.id,
                    },
                });

                await prisma.project.deleteMany({
                    where: {
                        companyId: companyA.id,
                    },
                });

                await prisma.company.delete({
                    where: {
                        id: companyA.id,
                    },
                });
            }

            if (companyB) {
                await prisma.project.deleteMany({
                    where: {
                        companyId: companyB.id,
                    },
                });

                await prisma.company.delete({
                    where: {
                        id: companyB.id,
                    },
                });
            }
        }

        await prisma.$disconnect();
    }
}

main().catch((error) => {
    console.error("Service layer test failed:", error);
    process.exit(1);
});