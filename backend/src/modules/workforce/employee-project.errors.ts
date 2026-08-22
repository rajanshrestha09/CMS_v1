import { DomainError } from "../shared/errors/domain.error.js";

export class CrossCompanyAssignmentError extends DomainError {
    constructor() {
        super(
            "Employee and project must belong to the same company",
            "CROSS_COMPANY_ASSIGNMENT",
        );

        this.name = "CrossCompanyAssignmentError";
    }
}

export class DuplicateAssignmentError extends DomainError {
    constructor() {
        super(
            "Employee is already assigned to this project",
            "DUPLICATE_ASSIGNMENT",
        );

        this.name = "DuplicateAssignmentError";
    }
}