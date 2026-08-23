import { CompanyRepository } from "./company.repository.js"
export class CompanyService {
    constructor(
        private readonly companyRepository: CompanyRepository
    ) { }

    async createCompany(data: {
        name: string,
        legalName?: string,
        companyNumber?: string,
        email?: string,
        phone?: string,
        website?: string
    }) {
        return this.companyRepository.create(data)
    }

    async getCompanyById(id: string) {
        return this.companyRepository.findById(id)
    }

    async getCompanyByNumber(companyNumber: string){
        return this.companyRepository.findByCompanyNumber(companyNumber)
    }

    async getAllCompanies(){
        return this.companyRepository.findAll()
    }

    async deleteCompany(id:string){
        return this.companyRepository.delete(id)
    }
}