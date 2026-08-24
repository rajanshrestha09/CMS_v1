import { NotFoundError } from "../shared/errors/http.errors.js";

export class ProjectNotFoundError extends NotFoundError {
    constructor(projectId: string) {
        super(
            `Project not found: ${projectId}`,
            "PROJECT_NOT_FOUND",
        );

        this.name = "ProjectNotFoundError";
    }
}