import { prisma } from "../../database/prisma.js"
import { EmployeeNotFoundError } from "./employee.errors.js";
import { ProjectNotFoundError } from "../project/project.errors.js";
import {
    CrossCompanyAssignmentError,
    DuplicateAssignmentError,
} from "./employee-project.errors.js";
export class EmployeeProjectService {
    async createAssignment(
        employeeId: string,
        projectId: string
    ) {
        return prisma.$transaction(async (tx) => {
            const employee = await tx.employee.findUnique({
                where: {
                    id: employeeId
                }
            })

            if (!employee) {
                throw new EmployeeNotFoundError(employeeId)
            }

            const project = await tx.project.findUnique({
                where: {
                    id: projectId
                }
            })

            if (!project) {
                throw new ProjectNotFoundError(projectId)
            }

            if (employee.companyId !== project.companyId) {
                throw new CrossCompanyAssignmentError()
            }

            const existingAssignment = await tx.employeeProject.findUnique({
                where: {
                    employeeId_projectId: {
                        employeeId,
                        projectId
                    }
                }
            })
            if (existingAssignment) {
                throw new DuplicateAssignmentError()
            }

            return tx.employeeProject.create({
                data: {
                    employeeId,
                    projectId,
                    companyId: employee.companyId,
                },
            });

        })
    }
}