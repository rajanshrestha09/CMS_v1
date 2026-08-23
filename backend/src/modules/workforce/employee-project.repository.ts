import { prisma } from "../../database/prisma.js";

export class EmployeeProjectRepository {
    async create(
        employeeId: string,
        projectId: string,
        companyId: string
    ) {
        return prisma.employeeProject.create({
            data: {
                employeeId,
                projectId,
                companyId,
            },
        });
    }

    async findByEmployeeAndProject(
        employeeId: string,
        projectId: string
    ) {
        return prisma.employeeProject.findUnique({
            where: {
                employeeId_projectId: {
                    employeeId,
                    projectId,
                },
            },
        });
    }

    async delete(
        employeeId: string,
        projectId: string
    ) {
        return prisma.employeeProject.delete({
            where: {
                employeeId_projectId: {
                    employeeId,
                    projectId,
                },
            },
        });
    }
}