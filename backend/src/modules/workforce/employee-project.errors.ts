import { ForbiddenError, ConflictError } from "../shared/errors/http.errors.js";

export class CrossCompanyAssignmentError extends ForbiddenError {
    constructor() {
        super(
            "Employee and project must belong to the same company",
            "CROSS_COMPANY_ASSIGNMENT",
        );

        this.name = "CrossCompanyAssignmentError";
    }
}

export class DuplicateAssignmentError extends ConflictError {
    constructor() {
        super(
            "Employee is already assigned to this project",
            "DUPLICATE_ASSIGNMENT",
        );

        this.name = "DuplicateAssignmentError";
    }
}