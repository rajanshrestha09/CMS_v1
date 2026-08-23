import { EmployeeRepository } from "./employee.repository.js";
import { ProjectRepository } from "../project/project.repository.js";
import { EmployeeProjectRepository } from "./employee-project.repository.js";

import { EmployeeNotFoundError } from "./employee.errors.js";
import { ProjectNotFoundError } from "../project/project.errors.js";
import {
    CrossCompanyAssignmentError,
    DuplicateAssignmentError,
} from "./employee-project.errors.js";
export class EmployeeProjectService {
    constructor(
        private readonly employeeRepository: EmployeeRepository,
        private readonly projectRepository: ProjectRepository,
        private readonly employeeProjectRepository: EmployeeProjectRepository
    ) { }
    async createAssignment(
        employeeId: string,
        projectId: string
    ) {
        // 1. Find employee
        const employee = await this.employeeRepository.findById(employeeId)
        if (!employee) throw new EmployeeNotFoundError(employeeId)


        // 2. Find Project
        const project = await this.projectRepository.findById(projectId)
        if (!project) throw new ProjectNotFoundError(projectId)

        // 3. Ensure employee and project belong to same company
        if(employee.companyId !== project.companyId) throw new CrossCompanyAssignmentError()

        // 4. Check for duplicate assignment
        const existingAssignment = await this.employeeProjectRepository.findByEmployeeAndProject(employeeId, projectId)
        if(existingAssignment) throw new DuplicateAssignmentError()

        // 5. Create assignment
        return this.employeeProjectRepository.create(
            employeeId,
            projectId,
            employee.companyId
        )
    }
}