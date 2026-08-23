import { EmployeeRepository } from "./employee.repository.js";

export class EmployeeService {
    constructor(
        private readonly employeeRepository: EmployeeRepository
    ) {}

    async createEmployee(data: {
        companyId: string;
        employeeNumber: string;
        status: "ACTIVE" | "INACTIVE" | "ON_LEAVE" | "TERMINATED";
        firstName: string;
        middleName?: string;
        lastName: string;
        email?: string;
        phone?: string;
        hireDate: Date;
        terminationDate?: Date;
    }) {
        return this.employeeRepository.create(data);
    }
}