import { ApplicationError } from "./application.error.js";

export class ValidationError extends ApplicationError {
    constructor(
        message: string,
        code = "VALIDATION_ERROR"
    ) {
        super(
            message,
            400,
            code
        )
        this.name = "ValidationError"
    }
}

export class UnauthorizedError extends ApplicationError {
    constructor(
        message = "Authentication is required.",
        code = "UNAUTHORIZED"
    ) {
        super(
            message,
            401,
            code
        );

        this.name = "UnauthorizedError";
    }
}

export class ForbiddenError extends ApplicationError {
    constructor(
        message = "You are not authorized to perform this action.",
        code = "FORBIDDEN"
    ) {
        super(
            message,
            403,
            code
        );

        this.name = "ForbiddenError";
    }
}

export class NotFoundError extends ApplicationError {
    constructor(
        message: string,
        code = "NOT_FOUND"
    ) {
        super(
            message,
            404,
            code
        );

        this.name = "NotFoundError";
    }
}

export class ConflictError extends ApplicationError {
    constructor(
        message: string,
        code = "CONFLICT"
    ) {
        super(
            message,
            409,
            code
        );

        this.name = "ConflictError";
    }
}