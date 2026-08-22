import { DomainError } from "../shared/errors/domain.error.js";

export class ProjectNotFoundError extends DomainError {
    constructor(projectId: string) {
        super(
            `Project not found: ${projectId}`,
            "PROJECT_NOT_FOUND",
        );

        this.name = "ProjectNotFoundError";
    }
}