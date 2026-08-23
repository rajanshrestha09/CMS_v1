import {prisma} from "../../database/prisma.js"


export class CompanyRepository{
    async create(data:{
        name: string,
        legalName?: string,
        companyNumber?: string,
        email?: string,
        phone?: string,
        website?: string
    }){
        return prisma.company.create({data})
    }

    async findById(id:string){
        return prisma.company.findUnique({
            where:{
                id
            }
        })
    }

    async findByCompanyNumber(companyNumber:string){
        return prisma.company.findFirst({
            where:{
                companyNumber
            }
        })
    }

    async findAll(){
        return prisma.company.findMany({
            orderBy:{
                name: "asc"
            }
        })
    }

    async delete(id:string){
        return prisma.company.delete({
            where:{
                id
            }
        })
    }
}