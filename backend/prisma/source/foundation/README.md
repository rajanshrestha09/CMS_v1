# Foundation Module

This directory contains shared Prisma standards.

Files:

- base-fields.prisma
- audit-fields.prisma
- common-types.prisma
- indexes.prisma

Rules:

1. All entities should follow foundation standards.
2. Do not duplicate common fields.
3. Changes here affect all modules.

## Primary Key Standard

All normal business entities use UUID primary keys.

Standard:

```prisma
id String @id @default(uuid())

## Timestamp Standard

Normal business entities should include:

```prisma
createdAt DateTime @default(now())
updatedAt DateTime @updatedAt

## Soft Delete Standard

Normal business entities that require historical retention should use:

```prisma
deletedAt DateTime?

## Audit Field Standard

Auditable business entities should use:

```prisma
createdById String?
updatedById String?
deletedById String?

## Multi-Tenant Standard

ConstructAI V1 uses a shared PostgreSQL database with
company-level tenant isolation.

Company represents the tenant boundary.

Tenant-owned entities should normally contain:

```prisma
companyId String

## Naming Conventions

### Files

Use lowercase kebab-case.

Examples:

- employee.prisma
- project-task.prisma
- employee-attendance.prisma

### Models

Use singular PascalCase.

Examples:

- Employee
- Project
- ProjectTask

### Fields

Use camelCase.

Examples:

- firstName
- createdAt
- companyId

### Primary Keys

Use:

```prisma
id String @id @default(uuid())

## Relationship Standards

### One-to-Many

The foreign key belongs on the child entity.

Example:

```prisma
companyId String

company Company @relation(
  fields: [companyId],
  references: [id]
)


## Indexing Standards

Indexes should be created based on actual query patterns,
relationships, and uniqueness requirements.

### Primary Keys

Primary keys are automatically indexed and should not receive
duplicate explicit indexes.

### Unique Fields

Unique fields should not receive duplicate indexes.

### Tenant-Owned Entities

Company-scoped entities should normally consider an index or
unique constraint beginning with `companyId`.

### Foreign Keys

Frequently queried foreign keys should be indexed where appropriate.

### Composite Indexes

Use composite indexes when queries commonly filter or sort by
multiple fields.

Example:

```prisma
@@index([companyId, status])


## Data Integrity Standards

ConstructAI uses both application-level validation and
database-level integrity constraints.

### Required Fields

Required business data should use non-null Prisma fields.

### Optional Fields

Nullable fields should only be used when the absence of a value
has a meaningful business interpretation.

### Foreign Keys

Relationships between entities should use foreign keys to maintain
referential integrity.

### Unique Constraints

Use unique constraints for values that must not be duplicated.

Use compound unique constraints for tenant-scoped uniqueness.

Example:

```prisma
@@unique([companyId, projectNumber])


## Shared Types & Enums

Enums are maintained separately from domain models.

Enum files are stored under:

```text
prisma/source/enums/