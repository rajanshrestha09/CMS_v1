import { DomainError } from "../shared/errors/domain.error.js";

export class EmployeeNotFoundError extends DomainError {
    constructor(employeeId: string) {
        super(
            `Employee not found: ${employeeId}`,
            "EMPLOYEE_NOT_FOUND",
        );

        this.name = "EmployeeNotFoundError";
    }
}