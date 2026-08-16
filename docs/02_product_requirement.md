# Product Requirements Document (PRD)

**Project:** Construction Management System (CMS)
**Version:** 1.0
**Status:** Draft
**Product Owner:** Rajan Shrestha
**Lead Software Architect:** ChatGPT

---

## Table of Contents

1. [Executive Summary](#1-executive-summary)
2. [Product Objectives](#2-product-objectives)
3. [Business Requirements](#3-business-requirements)
4. [Functional Requirements](#4-functional-requirements)
5. [Non-Functional Requirements](#5-non-functional-requirements)
6. [User Personas](#6-user-personas)
7. [User Stories](#7-user-stories)
8. [Feature Requirements](#8-feature-requirements)
9. [Business Rules](#9-business-rules)
10. [Permissions Matrix](#10-permissions-matrix)
11. [Notifications](#11-notifications)
12. [Reporting Requirements](#12-reporting-requirements)
13. [External Integrations](#13-external-integrations-future)
14. [Assumptions](#14-assumptions)
15. [Constraints](#15-constraints)
16. [Risks](#16-risks)
17. [Out of Scope (V1)](#17-out-of-scope-v1)
18. [Acceptance Criteria](#18-acceptance-criteria)
19. [Definition of MVP](#19-definition-of-mvp)
20. [Product Roadmap](#20-product-roadmap)

---

## 1. Executive Summary

### Purpose

The Construction Management System (CMS) is a cloud-based web application that centralizes construction operations into a single platform.

The system enables construction companies to manage projects, employees, field operations, equipment, documents, safety, attendance, and reporting while reducing manual processes and improving communication between the office and job sites.

### Target Market

- Small construction companies
- Medium construction companies
- General contractors
- Specialty contractors
- Civil contractors
- Commercial builders
- Residential builders

**Primary target size:** 10–250 employees

### Goals

**Business Goals**
- Reduce paperwork.
- Improve communication.
- Increase productivity.
- Improve project visibility.
- Improve compliance.
- Reduce operational errors.

**Technical Goals**
- Production-grade architecture.
- High scalability.
- Modular design.
- Secure authentication.
- Mobile-friendly.
- Cloud deployment.

---

## 2. Product Objectives

The system shall:

- Provide centralized project management.
- Manage employees and project assignments.
- Digitize daily site reports.
- Track attendance and timesheets.
- Manage equipment allocation and maintenance.
- Store project documents securely.
- Enable task assignment and tracking.
- Generate operational reports.
- Enforce role-based access control.
- Support future multi-company SaaS architecture.

---

## 3. Business Requirements

The product shall support:

**BR-001 Company Management**
A company can manage multiple construction projects simultaneously.

**BR-002 Project Workforce**
- An employee may work on multiple projects.
- A project may have multiple employees.
- (Many-to-many relationship)

**BR-003 Daily Reports**
Every active project shall support daily site reports.

**BR-004 Attendance**
Employees shall record attendance daily.

**BR-005 Equipment**
Equipment shall be assigned to projects and tracked.

**BR-006 Safety**
Incidents shall be recorded and auditable.

**BR-007 Documents**
Construction documents shall be securely stored.

**BR-008 Notifications**
The system shall notify users of important events.

---

## 4. Functional Requirements

Each requirement receives a unique identifier.

### Authentication

| ID | Requirement |
|---|---|
| FR-AUTH-001 | The system shall allow users to log in using email and password. |
| FR-AUTH-002 | The system shall issue JWT access tokens. |
| FR-AUTH-003 | The system shall issue refresh tokens. |
| FR-AUTH-004 | The system shall allow secure logout. |
| FR-AUTH-005 | The system shall support password reset. |
| FR-AUTH-006 | The system shall support email verification. |

### Company

| ID | Requirement |
|---|---|
| FR-COMP-001 | Create company. |
| FR-COMP-002 | Update company. |
| FR-COMP-003 | Deactivate company. |

### Employees (Examples)

| ID | Requirement |
|---|---|
| FR-EMP-001 | Create employee. |
| FR-EMP-002 | Assign employee to projects. |
| FR-EMP-003 | Manage certifications. |
| FR-EMP-004 | Manage emergency contacts. |
| FR-EMP-005 | Upload employee documents. |

### Projects (Examples)

| ID | Requirement |
|---|---|
| FR-PROJ-001 | Create project. |
| FR-PROJ-002 | Assign manager. |
| FR-PROJ-003 | Assign workers. |
| FR-PROJ-004 | Archive project. |
| FR-PROJ-005 | Upload drawings. |

> The remainder of the modules will follow the same structured requirement numbering.

---

## 5. Non-Functional Requirements

These define how the system behaves.

### Security

- JWT authentication.
- Password hashing.
- RBAC.
- Audit logs.
- HTTPS in production.
- Secure file uploads.
- Rate limiting.

### Performance

- Standard API response under 300 ms.
- Dashboard loads in under 2 seconds under normal conditions.
- Support at least 200 concurrent users in the initial production target.

### Reliability

- Daily database backups.
- Graceful error handling.
- Transaction support for critical operations.

### Scalability

The architecture shall support:

- Multi-company
- Additional modules
- Cloud deployment
- Horizontal scaling
- Background jobs

### Maintainability

- TypeScript
- Modular architecture
- Repository pattern
- Service layer
- Comprehensive documentation

---

## 6. User Personas

| Persona | Primary Goals |
|---|---|
| Company Owner | Business oversight and profitability |
| Operations Manager | Workforce and resource planning |
| Project Manager | Project execution and progress |
| Site Supervisor | Daily field operations |
| Foreman | Crew coordination |
| Worker | Attendance and assigned tasks |
| Accountant | Cost tracking and payroll support |
| Safety Officer | Compliance and incident management |

---

## 7. User Stories

We will use the standard Agile format.

**US-AUTH-001**
As a user,
I want to log in securely,
So that I can access only the resources I am authorized to use.

**US-PROJ-003**
As a Project Manager,
I want to assign employees to projects,
So that work responsibilities are clearly defined.

**US-REPORT-002**
As a Site Supervisor,
I want to submit a daily site report,
So that project progress is documented every day.

> Eventually, we'll have well over 200 user stories.

---

## 8. Feature Requirements

We'll organize requirements by module rather than mixing everything together.

- Authentication
- Company
- User Management
- Employee Management
- Projects
- Daily Reports
- Attendance
- Equipment
- Safety
- Tasks
- Documents
- Notifications
- Dashboard
- Reports
- Administration

Each module will later receive its own detailed specification.

---

## 9. Business Rules

This section captures operational policies.

- A user belongs to one company in V1.
- An employee may belong to multiple projects.
- A project must have one designated Project Manager.
- Daily reports are tied to a project and a reporting date.
- Daily reports become locked after 24 hours unless unlocked by an authorized manager.
- Only active employees can be assigned to active projects.
- Deleted records are soft-deleted unless legal or compliance requirements dictate otherwise.
- Every critical change generates an audit log entry.

> This section will become one of the largest documents in the project because it reflects real construction workflows.

---

## 10. Permissions Matrix

Rather than hard-coding permissions, we'll define a matrix that maps roles to actions.

Examples include:

- View Projects
- Create Projects
- Edit Projects
- Delete Projects
- Approve Reports
- Assign Equipment
- Manage Employees

This matrix will drive the RBAC implementation.

---

## 11. Notifications

Version 1 will support:

- New task assigned
- Daily report reminder
- Daily report submitted
- Report approval/rejection
- Equipment maintenance due
- Project assignment
- Document upload
- Safety incident created

Delivery will initially be in-app, with email support added where appropriate.

---

## 12. Reporting Requirements

The system should generate:

- Attendance reports
- Daily site reports
- Project status reports
- Equipment usage reports
- Employee assignment reports
- Safety incident reports

Exports should support PDF and Excel.

---

## 13. External Integrations (Future)

These are planned but not part of the MVP:

- Weather services
- Mapping and GPS
- Accounting software
- Cloud object storage
- SMS notifications

---

## 14. Assumptions

- Users have internet connectivity.
- Companies provide accurate employee and project information.
- Mobile devices are commonly used in the field.
- Administrators manage user accounts responsibly.

---

## 15. Constraints

- Initial release is web-first.
- Mobile apps are not part of V1.
- English is the initial supported language.
- One company per user in V1.

---

## 16. Risks

- Requirement changes from pilot customers.
- Adoption challenges for users transitioning from paper processes.
- Integration requirements discovered after deployment.
- Performance impacts from large file uploads.

> We'll maintain a risk register as the project evolves.

---

## 17. Out of Scope (V1)

To keep the MVP focused, the following are intentionally excluded:

- Native iOS and Android applications
- AI assistant
- Multi-language support
- Advanced workflow automation
- Billing and subscription management
- Marketplace or third-party plugin ecosystem

---

## 18. Acceptance Criteria

Each functional requirement and user story will have explicit acceptance criteria.

**Example — FR-AUTH-001 — Login**

- User can log in with a valid email and password.
- Invalid credentials return a generic authentication error.
- Access token is issued upon successful login.
- Refresh token is issued and stored securely.
- Successful login is recorded in the audit log.

---

## 19. Definition of MVP

Version 1 is complete when the following modules are production-ready:

- Authentication & RBAC
- Company Management
- User Management
- Employee Management
- Project Management
- Daily Site Reports
- Attendance
- Equipment Management
- Task Management
- Document Management
- Notifications
- Dashboard

---

## 20. Product Roadmap

The roadmap aligns with the product vision:

- **V1:** Core Construction Operations
- **V2:** Financial Management
- **V3:** Field Operations
- **V4:** Enterprise Features and AI

---

## Senior Architect Recommendation

Instead of creating one massive document that becomes difficult to maintain, the PRD is kept as the high-level product contract. Each module (Authentication, Projects, Daily Reports, Equipment, etc.) has its own detailed specification (`docs/modules/...`) containing field definitions, workflows, API contracts, validation rules, business rules, and acceptance criteria.

This keeps the PRD readable while allowing each module to evolve independently as the system grows, and mirrors how many professional software teams manage documentation for large products.