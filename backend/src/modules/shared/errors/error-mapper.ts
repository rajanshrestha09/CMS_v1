import { ApplicationError } from "./application.error.js";
import {
  ConflictError,
  ForbiddenError,
  NotFoundError,
} from "./http.errors.js";

import { EmployeeNotFoundError } from "../../workforce/employee.errors.js";
import { ProjectNotFoundError } from "../../project/project.errors.js";
import {
  CrossCompanyAssignmentError,
  DuplicateAssignmentError,
} from "../../workforce/employee-project.errors.js";

export function mapErrorToApplicationError(error: unknown): ApplicationError {
  // If already an ApplicationError, pass through untouched
  if (error instanceof ApplicationError) {
    return error;
  }

  switch (true) {
    case error instanceof EmployeeNotFoundError:
    case error instanceof ProjectNotFoundError:
      return new NotFoundError(error.message, error.code);

    case error instanceof DuplicateAssignmentError:
      return new ConflictError(error.message, error.code);

    case error instanceof CrossCompanyAssignmentError:
      return new ForbiddenError(error.message, error.code);

    default:
      return new ApplicationError(
        "An unexpected internal error occurred.",
        500,
        "INTERNAL_SERVER_ERROR"
      );
  }
}