import { prisma } from "../../database/prisma.js";

export class ProjectRepository {
    async create(data: {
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
        return prisma.project.create({
            data,
        });
    }

    async findById(id: string) {
        return prisma.project.findUnique({
            where: {
                id,
            },
        });
    }

    async findByProjectNumber(
        companyId: string,
        projectNumber: string
    ) {
        return prisma.project.findFirst({
            where: {
                companyId,
                projectNumber,
            },
        });
    }

    async findByCompany(companyId: string) {
        return prisma.project.findMany({
            where: {
                companyId,
            },
            orderBy: {
                createdAt: "desc",
            },
        });
    }

    async delete(id: string) {
        return prisma.project.delete({
            where: {
                id,
            },
        });
    }
}