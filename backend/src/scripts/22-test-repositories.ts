import "dotenv/config";

import { prisma } from "../database/prisma.js";
import { CompanyRepository } from "../modules/company/company.repository.js";
import { EmployeeRepository } from "../modules/workforce/employee.repository.js";
import { ProjectRepository } from "../modules/project/project.repository.js";
import { EmployeeProjectRepository } from "../modules/workforce/employee-project.repository.js";

async function main() {
    console.log("Testing repository layer...\n");

    const companyRepository = new CompanyRepository();
    const employeeRepository = new EmployeeRepository();
    const projectRepository = new ProjectRepository();
    const employeeProjectRepository =
        new EmployeeProjectRepository();

    let companyA: any = null;
    let companyB: any = null;
    let employee: any = null;
    let project: any = null;
    let assignment: any = null;

    try {
        // --------------------------------------------------
        // 1. CompanyRepository
        // --------------------------------------------------

        console.log("Test 1: CompanyRepository");

        companyA = await companyRepository.create({
            name: `Repository Test Company A ${Date.now()}`,
            legalName: "Repository Test Company A Ltd.",
            companyNumber: `REPO-A-${Date.now()}`,
        });

        companyB = await companyRepository.create({
            name: `Repository Test Company B ${Date.now()}`,
            legalName: "Repository Test Company B Ltd.",
            companyNumber: `REPO-B-${Date.now()}`,
        });

        console.log("✓ Companies created.");

        const foundCompany =
            await companyRepository.findById(companyA.id);

        if (!foundCompany) {
            throw new Error("Company findById failed.");
        }

        console.log("✓ Company findById works.");

        const foundByNumber =
            await companyRepository.findByCompanyNumber(
                companyA.companyNumber
            );

        if (!foundByNumber) {
            throw new Error(
                "Company findByCompanyNumber failed."
            );
        }

        console.log(
            "✓ Company findByCompanyNumber works."
        );

        const companies =
            await companyRepository.findAll();

        if (companies.length < 2) {
            throw new Error(
                "Company findAll failed."
            );
        }

        console.log("✓ Company findAll works.");

        // --------------------------------------------------
        // 2. EmployeeRepository
        // --------------------------------------------------

        console.log("\nTest 2: EmployeeRepository");

        employee = await employeeRepository.create({
            companyId: companyA.id,
            employeeNumber: `EMP-REPO-${Date.now()}`,
            status: "ACTIVE",
            firstName: "Repository",
            lastName: "Employee",
            hireDate: new Date(),
        });

        console.log("✓ Employee created.");

        const foundEmployee =
            await employeeRepository.findById(
                employee.id
            );

        if (!foundEmployee) {
            throw new Error(
                "Employee findById failed."
            );
        }

        console.log("✓ Employee findById works.");

        const foundEmployeeByNumber =
            await employeeRepository.findByEmployeeNumber(
                companyA.id,
                employee.employeeNumber
            );

        if (!foundEmployeeByNumber) {
            throw new Error(
                "Employee findByEmployeeNumber failed."
            );
        }

        console.log(
            "✓ Employee findByEmployeeNumber works."
        );

        const companyEmployees =
            await employeeRepository.findByCompany(
                companyA.id
            );

        if (companyEmployees.length !== 1) {
            throw new Error(
                "Employee findByCompany failed."
            );
        }

        console.log(
            "✓ Employee findByCompany works."
        );

        // --------------------------------------------------
        // 3. ProjectRepository
        // --------------------------------------------------

        console.log("\nTest 3: ProjectRepository");

        project = await projectRepository.create({
            companyId: companyA.id,
            projectNumber: `PROJ-REPO-${Date.now()}`,
            name: "Repository Test Project",
            status: "PLANNING",
            startDate: new Date(),
            city: "Edmonton",
            province: "AB",
        });

        console.log("✓ Project created.");

        const foundProject =
            await projectRepository.findById(
                project.id
            );

        if (!foundProject) {
            throw new Error(
                "Project findById failed."
            );
        }

        console.log("✓ Project findById works.");

        const foundProjectByNumber =
            await projectRepository.findByProjectNumber(
                companyA.id,
                project.projectNumber
            );

        if (!foundProjectByNumber) {
            throw new Error(
                "Project findByProjectNumber failed."
            );
        }

        console.log(
            "✓ Project findByProjectNumber works."
        );

        const companyProjects =
            await projectRepository.findByCompany(
                companyA.id
            );

        if (companyProjects.length !== 1) {
            throw new Error(
                "Project findByCompany failed."
            );
        }

        console.log(
            "✓ Project findByCompany works."
        );

        // --------------------------------------------------
        // 4. EmployeeProjectRepository
        // --------------------------------------------------

        console.log(
            "\nTest 4: EmployeeProjectRepository"
        );

        assignment =
            await employeeProjectRepository.create(
                employee.id,
                project.id,
                companyA.id
            );

        console.log("✓ Assignment created.");

        const foundAssignment =
            await employeeProjectRepository
                .findByEmployeeAndProject(
                    employee.id,
                    project.id
                );

        if (!foundAssignment) {
            throw new Error(
                "EmployeeProject find failed."
            );
        }

        console.log(
            "✓ EmployeeProject find works."
        );

        // --------------------------------------------------
        // 5. Delete assignment
        // --------------------------------------------------

        await employeeProjectRepository.delete(
            employee.id,
            project.id
        );

        const deletedAssignment =
            await employeeProjectRepository
                .findByEmployeeAndProject(
                    employee.id,
                    project.id
                );

        if (deletedAssignment) {
            throw new Error(
                "EmployeeProject delete failed."
            );
        }

        console.log(
            "✓ EmployeeProject delete works."
        );

        console.log(
            "\nRepository layer tests passed successfully."
        );
    } finally {
        // --------------------------------------------------
        // Cleanup
        // --------------------------------------------------

        console.log("\nCleaning up test data...");

        if (assignment) {
            await prisma.employeeProject.deleteMany({
                where: {
                    companyId: {
                        in: [
                            companyA?.id,
                            companyB?.id,
                        ].filter(Boolean),
                    },
                },
            });
        }

        if (employee) {
            await prisma.employee.deleteMany({
                where: {
                    id: employee.id,
                },
            });
        }

        if (project) {
            await prisma.project.deleteMany({
                where: {
                    id: project.id,
                },
            });
        }

        if (companyA || companyB) {
            await prisma.company.deleteMany({
                where: {
                    id: {
                        in: [
                            companyA?.id,
                            companyB?.id,
                        ].filter(Boolean),
                    },
                },
            });
        }

        console.log("✓ Test data cleaned up.");
    }
}

main()
    .catch((error) => {
        console.error(
            "\nRepository layer test failed:",
            error
        );

        process.exitCode = 1;
    })
    .finally(async () => {
        await prisma.$disconnect();
    });