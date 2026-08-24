import { EmployeeNotFoundError } from "../modules/workforce/employee.errors.js";
import { ProjectNotFoundError } from "../modules/project/project.errors.js";
import {
  CrossCompanyAssignmentError,
  DuplicateAssignmentError,
} from "../modules/workforce/employee-project.errors.js";
import {
  ConflictError,
  ForbiddenError,
  NotFoundError,
  ValidationError,
} from "../modules/shared/errors/http.errors.js";
import { ApplicationError } from "../modules/shared/errors/application.error.js";
import { mapErrorToApplicationError } from "../modules/shared/errors/error-mapper.js";

// ============================================================
// Test Helpers
// ============================================================

type ErrorConstructor = new (...args: any[]) => Error;

function assert(condition: boolean, message: string): void {
  if (!condition) {
    throw new Error(`ASSERTION FAILED: ${message}`);
  }
}

function testErrorMapping(
  domainError: Error,
  expectedErrorClass: ErrorConstructor,
  expectedStatusCode: number,
  expectedCode: string
): void {
  const mappedError = mapErrorToApplicationError(domainError);

  assert(
    mappedError instanceof expectedErrorClass,
    `Expected ${expectedErrorClass.name}, received ${mappedError.constructor.name}`
  );
  assert(
    mappedError instanceof ApplicationError,
    "Mapped error must be an ApplicationError"
  );
  assert(
    mappedError.statusCode === expectedStatusCode,
    `Expected status code ${expectedStatusCode}, received ${mappedError.statusCode}`
  );
  assert(
    mappedError.code === expectedCode,
    `Expected error code ${expectedCode}, received ${mappedError.code}`
  );
}

// ============================================================
// Test 1 - Employee Not Found
// ============================================================

function testEmployeeNotFound(): void {
  console.log("Test 1: EmployeeNotFoundError");
  testErrorMapping(
    new EmployeeNotFoundError("employee-test-id"),
    NotFoundError,
    404,
    "EMPLOYEE_NOT_FOUND"
  );
  console.log("✓ EmployeeNotFoundError → 404 EMPLOYEE_NOT_FOUND\n");
}


// ============================================================ 
// Test 2 — Project Not Found 
//  ============================================================
function testProjectNotFound(): void {
  console.log("Test 2: ProjectNotFoundError");
  testErrorMapping(
    new ProjectNotFoundError("project-test-id"),
    NotFoundError,
    404,
    "PROJECT_NOT_FOUND"
  );
  console.log("✓ ProjectNotFoundError → 404 PROJECT_NOT_FOUND\n");
}

// ============================================================ 
//  Test 3 — Duplicate Assignment 
//  ============================================================
function testDuplicateAssignment(): void {
  console.log("Test 3: DuplicateAssignmentError");
  testErrorMapping(
    new DuplicateAssignmentError(),
    ConflictError,
    409,
    "DUPLICATE_ASSIGNMENT"
  );
  console.log("✓ DuplicateAssignmentError → 409 DUPLICATE_ASSIGNMENT\n");
}


// ============================================================ 
//  Test 4 — Cross Company Assignment 
// ============================================================
function testCrossCompanyAssignment(): void {
  console.log("Test 4: CrossCompanyAssignmentError");
  testErrorMapping(
    new CrossCompanyAssignmentError(),
    ForbiddenError,
    403,
    "CROSS_COMPANY_ASSIGNMENT"
  );
  console.log("✓ CrossCompanyAssignmentError → 403 CROSS_COMPANY_ASSIGNMENT\n");
}

// ============================================================ 
// Test 5 — Existing Application Error 
// ============================================================
function testExistingApplicationError(): void {
  console.log("Test 5: Existing ApplicationError");
  const validationError = new ValidationError("Test validation error", "TEST_VALIDATION");
  const mappedError = mapErrorToApplicationError(validationError);

  assert(mappedError === validationError, "Existing ApplicationError should not be remapped");
  assert(mappedError.statusCode === 400, `Expected status code 400, received ${mappedError.statusCode}`);
  assert(mappedError.code === "TEST_VALIDATION", `Expected code TEST_VALIDATION, received ${mappedError.code}`);
  console.log("✓ Existing ApplicationError preserved\n");
}


// ============================================================ 
// Test 6 — Unknown Error
// ============================================================
function testUnknownError(): void {
  console.log("Test 6: Unknown Error");
  const mappedError = mapErrorToApplicationError(new Error("Unexpected internal failure"));

  assert(mappedError instanceof ApplicationError, "Unknown error should map to ApplicationError");
  assert(mappedError.statusCode === 500, `Expected status code 500, received ${mappedError.statusCode}`);
  assert(mappedError.code === "INTERNAL_SERVER_ERROR", `Expected code INTERNAL_SERVER_ERROR, received ${mappedError.code}`);
  assert(
    mappedError.message === "An unexpected internal error occurred.",
    "Unknown error message should not expose internal details"
  );
  console.log("✓ Unknown Error → 500 INTERNAL_SERVER_ERROR\n");
}

// ============================================================
// Run Tests
// ============================================================

function main(): void {
  console.log("Testing application error mapping...\n");

  testEmployeeNotFound();
  testProjectNotFound();
  testDuplicateAssignment();
  testCrossCompanyAssignment();
  testExistingApplicationError();
  testUnknownError();

  console.log("==============================================");
  console.log("All application error mapping tests passed successfully.");
  console.log("==============================================");
}

try {
  main();
} catch (error: unknown) {
  console.error("\nApplication error mapping tests failed.");
  if (error instanceof Error) {
    console.error(error.message);
    console.error(error.stack);
  } else {
    console.error(error);
  }
  process.exitCode = 1;
}