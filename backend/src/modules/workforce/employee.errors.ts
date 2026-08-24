import { NotFoundError } from "../shared/errors/http.errors.js";

export class EmployeeNotFoundError extends NotFoundError {
    constructor(employeeId: string) {
        super(
            `Employee not found: ${employeeId}`,
            "EMPLOYEE_NOT_FOUND",
        );

        this.name = "EmployeeNotFoundError";
    }
}