# Construction Management System

> **Status: 🚧 Ongoing Individual Project**

A production-oriented **Construction Management System** being designed and developed as an individual full-stack software engineering project.

The system is intended to help construction companies manage their companies, employees, projects, workforce assignments, and eventually other construction-management workflows through a centralized web application.

The project is being developed incrementally using a layered architecture, with a focus on **maintainability, data integrity, multi-company isolation, business rules, testing, and production-ready design**.

---

## Project Status

The project is currently under active development.

### Completed

* [x] Project architecture and development environment
* [x] PostgreSQL database foundation
* [x] Prisma ORM configuration
* [x] Modular Prisma schema architecture
* [x] Database architecture standards
* [x] Core domain models
* [x] Company domain
* [x] Employee domain
* [x] Project domain
* [x] Employee/Project assignment domain
* [x] Database constraints and indexes
* [x] Foreign-key integrity
* [x] Company-level data isolation rules
* [x] Repository layer
* [x] Service layer
* [x] Domain error architecture
* [x] Application/HTTP error architecture
* [x] Centralized error mapping
* [x] Service-layer verification tests
* [x] Error-handling verification tests
* [x] TypeScript build verification

### In Progress

* [ ] REST API layer
* [ ] Controllers
* [ ] API routes
* [ ] API integration testing
* [ ] Authentication
* [ ] Authorization
* [ ] React frontend
* [ ] End-to-end vertical slice

### Planned

* [ ] Employee management UI
* [ ] Project management UI
* [ ] Employee/project assignment UI
* [ ] Workforce management
* [ ] Attendance tracking
* [ ] Reporting
* [ ] Document management
* [ ] Notifications
* [ ] Audit logging
* [ ] Production deployment
* [ ] CI/CD
* [ ] Production monitoring

---

# Overview

The Construction Management System is designed around the following core business domains:

```text
Company
   │
   ├── Employees
   │
   └── Projects
          │
          └── Employee Assignments
```

The first complete business slice focuses on:

```text
Company
   ↓
Employee
   ↓
Project
   ↓
Employee ↔ Project Assignment
```

The goal is to establish a strong architectural foundation before expanding into additional construction-management functionality.

---

# Problem

Construction companies often manage information across multiple disconnected systems, spreadsheets, documents, and communication channels.

This project explores how a centralized system can provide:

* Company management
* Employee management
* Project management
* Workforce/project assignments
* Data isolation between companies
* Business-rule enforcement
* Centralized reporting
* Future workforce and project-management workflows

The system is being designed with the assumption that multiple construction companies may use the platform.

Therefore, **company-level data isolation** is a fundamental architectural requirement.

---

# Goals

The primary engineering goals are:

1. Build a realistic business-domain application.
2. Apply layered backend architecture.
3. Maintain strong database integrity.
4. Enforce business rules at the service layer.
5. Prevent cross-company data access and relationships.
6. Establish consistent error handling.
7. Build testable application services.
8. Develop the system incrementally as a vertical slice.
9. Eventually connect the backend to authentication and a React frontend.
10. Deploy the system using production-oriented practices.

---

# Technology Stack

## Backend

* TypeScript
* Node.js
* Express
* Prisma ORM
* PostgreSQL

## Frontend

* React
* TypeScript

## Development / Infrastructure

* Docker
* Git
* GitHub
* npm

## Security / Authentication

Planned:

* JWT
* Password hashing with bcrypt
* Authentication middleware
* Authorization
* Company-level access control

---

# Architecture

The backend follows a layered architecture:

```text
HTTP Request
     │
     ▼
   Route
     │
     ▼
 Controller
     │
     ▼
  Service
     │
     ▼
 Repository
     │
     ▼
   Prisma
     │
     ▼
 PostgreSQL
```

The responsibilities are intentionally separated.

### Controller

Responsible for:

* HTTP requests
* Parameters
* Request bodies
* HTTP responses
* Passing errors to middleware

### Service

Responsible for:

* Business rules
* Domain validation
* Cross-domain rules
* Transaction/business decisions

### Repository

Responsible for:

* Database operations
* Prisma queries
* Persistence

### Prisma

Responsible for:

* Database access
* Type-safe queries
* Schema generation
* Database migrations

---

# Database Architecture

The project uses PostgreSQL with Prisma.

The Prisma schema is organized modularly rather than placing every business model into one large schema file.

The architecture follows:

```text
One business domain
        ↓
One module
        ↓
Clean Prisma files
```

The schema is assembled from source files into the final Prisma schema before Prisma validation and client generation.

---

# Core Domain Models

The current core domain contains:

## Company

Represents a construction company using the system.

```text
Company
 ├── Employees
 └── Projects
```

## Employee

Represents an employee belonging to a company.

Important attributes include:

* Employee number
* Employee status
* First name
* Last name
* Hire date
* Termination date
* Company ownership

## Project

Represents a construction project belonging to a company.

Important attributes include:

* Project number
* Project name
* Project status
* Location
* Start date
* End date
* Company ownership

## EmployeeProject

Represents an employee assigned to a project.

This creates the many-to-many relationship:

```text
Employee
    │
    │
    ├──────────────┐
    │              │
    ▼              ▼
Project A       Project B
```

---

# Multi-Tenant Design

A major architectural requirement is preventing data belonging to one company from being associated with another company.

For example:

```text
Company A
   │
   ├── Employee A
   │
   └── Project A
```

is valid.

But:

```text
Company A Employee
        +
Company B Project
        ↓
     REJECTED
```

The service layer explicitly protects this rule.

This is important because the application is intended to support multiple companies within the same platform.

---

# Database Constraints

The database is used as an important layer of data integrity.

Examples include:

### Employee number uniqueness

Employee numbers are unique within a company:

```text
(companyId, employeeNumber)
```

Therefore:

```text
Company A + EMP-001   → allowed
Company A + EMP-001   → rejected
Company B + EMP-001   → allowed
```

### Project number uniqueness

Projects follow the same principle:

```text
(companyId, projectNumber)
```

This allows different companies to independently use project numbers such as:

```text
Company A → PROJ-001
Company B → PROJ-001
```

while preventing duplicates within the same company.

---

# Service Layer

The service layer contains application business rules rather than database-specific logic.

Current services include:

```text
company.service.ts
employee.service.ts
project.service.ts
employee-project.service.ts
```

Examples of enforced business rules include:

* Employee must exist before assignment.
* Project must exist before assignment.
* Employee and project must belong to the same company.
* Duplicate employee/project assignments are rejected.
* Company-specific data relationships are protected.

---

# Error Handling

The application uses multiple levels of errors.

```text
DomainError
     ↓
ApplicationError
     ↓
HTTP Error
```

### Domain errors

Examples:

```text
EmployeeNotFoundError
ProjectNotFoundError
DuplicateAssignmentError
CrossCompanyAssignmentError
```

### HTTP errors

Examples:

```text
ValidationError       → 400
UnauthorizedError     → 401
ForbiddenError        → 403
NotFoundError         → 404
ConflictError         → 409
```

### Error mapping

Domain errors are mapped into application/HTTP errors before reaching the HTTP layer.

For example:

```text
EmployeeNotFoundError
        ↓
NotFoundError
        ↓
HTTP 404
```

```text
DuplicateAssignmentError
        ↓
ConflictError
        ↓
HTTP 409
```

```text
CrossCompanyAssignmentError
        ↓
ForbiddenError
        ↓
HTTP 403
```

Unknown errors are mapped to:

```text
500 INTERNAL_SERVER_ERROR
```

---

# Testing

The project currently uses dedicated verification scripts to test database integrity, domain rules, repositories, services, and error handling.

Examples include:

```text
01-test-company-integrity.ts
03-test-employee-number-uniqueness.ts
05-test-employee-status.ts
08-test-project-number-uniqueness.ts
13-test-valid-employee-project-assignment.ts
14-test-duplicate-employee-project.ts
19-test-cross-company-assignment.ts
20-test-cross-company-protection.ts
21-test-service-layer.ts
22-test-error-handling.ts
```

Current service-layer verification covers:

* Valid employee/project assignment
* Duplicate assignment prevention
* Cross-company assignment prevention
* Missing employee handling
* Missing project handling
* Database assignment verification
* Cleanup of test data

Error-handling verification covers:

* Domain error mapping
* HTTP status codes
* Application error preservation
* Unknown error handling

---

# Current Vertical Slice

The first vertical slice is being developed around:

```text
Company
   ↓
Employee
   ↓
Project
   ↓
Employee/Project Assignment
```

The intended final flow is:

```text
React UI
    ↓
Authentication
    ↓
REST API
    ↓
Controller
    ↓
Service
    ↓
Repository
    ↓
Prisma
    ↓
PostgreSQL
```

The current implementation has completed the lower layers:

```text
PostgreSQL
    ↓
Prisma
    ↓
Repository
    ↓
Service
    ↓
Error Handling
```

The next stage is connecting these layers to the HTTP API.

---

# Project Structure

Current backend structure:

```text
src/
├── app.ts
├── server.ts
│
├── config/
│   └── env.ts
│
├── database/
│   ├── index.ts
│   └── prisma.ts
│
├── middleware/
│   └── errorHandler.ts
│
├── modules/
│   ├── company/
│   │   ├── company.repository.ts
│   │   └── company.service.ts
│   │
│   ├── project/
│   │   ├── project.errors.ts
│   │   ├── project.repository.ts
│   │   └── project.service.ts
│   │
│   ├── workforce/
│   │   ├── employee.errors.ts
│   │   ├── employee.repository.ts
│   │   ├── employee.service.ts
│   │   ├── employee-project.errors.ts
│   │   ├── employee-project.repository.ts
│   │   └── employee-project.service.ts
│   │
│   └── shared/
│       └── errors/
│           ├── application.error.ts
│           ├── domain.error.ts
│           ├── error-mapper.ts
│           └── http.errors.ts
│
├── routes/
│   └── index.ts
│
└── scripts/
    ├── database/domain verification scripts
    ├── repository verification scripts
    ├── service verification scripts
    └── error-handling verification scripts
```

---

# Development Roadmap

## Phase 1 — Foundation

* [x] Project setup
* [x] PostgreSQL
* [x] Prisma
* [x] Docker development environment
* [x] TypeScript configuration

## Phase 2 — Database Architecture

* [x] Modular Prisma schema
* [x] Database architecture standards
* [x] Constraints
* [x] Indexes
* [x] Foreign keys
* [x] Migration workflow

## Phase 3 — Core Domain

* [x] Company
* [x] Employee
* [x] Project
* [x] Employee/Project assignment

## Phase 4 — Repository Layer

* [x] Company repository
* [x] Employee repository
* [x] Project repository
* [x] Employee/project repository

## Phase 5 — Service Layer

* [x] Company service
* [x] Employee service
* [x] Project service
* [x] Assignment service
* [x] Business-rule enforcement

## Phase 6 — Error Handling

* [x] Domain errors
* [x] Application errors
* [x] HTTP errors
* [x] Error mapper
* [x] Error verification

## Phase 7 — API Layer

* [ ] Controllers
* [ ] REST routes
* [ ] Request validation
* [ ] HTTP integration tests

## Phase 8 — Authentication & Authorization

* [ ] User authentication
* [ ] Password hashing
* [ ] JWT authentication
* [ ] Authentication middleware
* [ ] Authorization
* [ ] Company-level access control

## Phase 9 — React Application

* [ ] React application
* [ ] Authentication UI
* [ ] Company management
* [ ] Employee management
* [ ] Project management
* [ ] Employee/project assignment

## Phase 10 — Production Hardening

* [ ] Integration tests
* [ ] End-to-end tests
* [ ] CI/CD
* [ ] Production configuration
* [ ] Logging
* [ ] Monitoring
* [ ] Deployment

---

# Engineering Principles

The project follows several architectural principles.

### Separation of concerns

Database, repository, service, controller, and UI responsibilities remain separated.

### Business rules belong in the service layer

Controllers should not contain business logic.

### Database integrity is enforced at the database level

Application validation should not be the only protection.

### Multi-company isolation

Company boundaries are treated as a core business rule.

### Explicit error handling

Errors are represented using meaningful domain and application error types.

### Incremental development

Features are implemented as vertical slices rather than building the entire application layer-by-layer without integration.

### Test before expansion

Core business rules are verified before exposing functionality through the API and frontend.

---

# Development Commands

Install dependencies:

```bash
npm install
```

Build TypeScript:

```bash
npm run build
```

Run development server:

```bash
npm run dev
```

Start compiled application:

```bash
npm start
```

Build Prisma schema:

```bash
npm run schema:build
```

Generate Prisma Client:

```bash
npx prisma generate
```

Validate Prisma schema:

```bash
npx prisma validate
```

Check migration status:

```bash
npx prisma migrate status
```

Run service-layer verification:

```bash
npx tsx src/scripts/21-test-service-layer.ts
```

Run error-handling verification:

```bash
npx tsx src/scripts/22-test-error-handling.ts
```

---

# Project Philosophy

This project is not intended to be a simple CRUD demonstration.

The goal is to build a realistic software system while applying concepts used in professional software development:

* Domain modeling
* Relational database design
* Layered architecture
* Repository pattern
* Service-layer business rules
* Multi-tenant data isolation
* Error architecture
* Automated testing
* API design
* Authentication and authorization
* Frontend integration
* Production deployment

The system is being developed incrementally, with architectural decisions documented as the project evolves.

---

# Future Direction

The long-term goal is to evolve the system into a broader construction-management platform capable of supporting workflows such as:

```text
Companies
    ↓
Employees
    ↓
Projects
    ↓
Assignments
    ↓
Attendance
    ↓
Equipment
    ↓
Documents
    ↓
Notifications
    ↓
Reporting
    ↓
Audit History
```

The first priority remains completing a small, fully integrated vertical slice before expanding the domain.

---

# Author

**Rajan Shrestha**

Individual software engineering project focused on construction management, backend architecture, database design, and full-stack application development.

**Project Status:** 🚧 Ongoing
