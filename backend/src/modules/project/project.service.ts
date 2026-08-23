import { ProjectRepository } from "./project.repository.js";

export class ProjectService {
    constructor(
        private readonly projectRepository: ProjectRepository
    ) {}

    async createProject(data: {
        companyId: string;
        projectNumber: string;
        name: string;
        description?: string;
        status: "PLANNING" | "ACTIVE" | "ON_HOLD" | "COMPLETED" | "CANCELLED";
        address?: string;
        city?: string;
        province?: string;
        postalCode?: string;
        startDate: Date;
        endDate?: Date;
        contractValue?: number;
    }) {
        return this.projectRepository.create(data);
    }
}