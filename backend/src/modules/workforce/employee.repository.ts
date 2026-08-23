import { prisma } from "../../database/prisma.js"

export class EmployeeRepository {
    async create(data: {
        companyId: string;
        employeeNumber: string;
        status: "ACTIVE" | "INACTIVE" | "ON_LEAVE" | "TERMINATED";
        firstName: string; 
        middleName?: string; 
        lastName: string; 
        email?: string; 
        phone?: string; 
        hireDate: Date; 
        terminationDate?: Date;

    }){
        return prisma.employee.create({
            data
        })
    }

    async findById(id:string){
        return prisma.employee.findUnique({
            where:{
                id
            }
        })
    }

    async findByEmployeeNumber(
        companyId:string, employeeNumber: string){
        return prisma.employee.findFirst({
            where:{
                companyId,
                employeeNumber
            }
        })
    }

    async findByCompany(companyId: string){
        return prisma.employee.findMany({
            where:{
                companyId
            },
            orderBy:{
                employeeNumber:"asc"
            }
        })
    
    }

    async delete(id: string){
        return prisma.employee.delete({
            where:{
                id
            }
        })
    }
}