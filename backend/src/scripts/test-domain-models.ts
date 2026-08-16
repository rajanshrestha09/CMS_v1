import "dotenv/config"

import { PrismaClient } from "../generated/prisma/client.js"
import {PrismaPg} from "@prisma/adapter-pg"

const connectionString = process.env.DATABASE_URL;

if(!connectionString){
    throw new Error("DATABASE_URL is not defined")
}

const adapter = new PrismaPg({connectionString})

const prisma = new PrismaClient({adapter});

async function main(){
    console.log("Testing core domain models...");

    // 1. Create Company
    const company = await prisma.company.create({
        data:{
            name:"Test Construction Company",
            legalName: "Test Construction Company Ltd",
            companyNumber: "TEST-001",
            email: "test@example.com",
            phone: "780-555-0100"
        }
    })
    console.log("Company created: ", company.id)

    // 2. Create Employee
    const employee = await prisma.employee.create({
        data: {
        companyId: company.id,
        employeeNumber: "EMP-001",
        status: "ACTIVE",
        firstName: "Test",
        lastName: "Employee",
        email: "employee@example.com",
        hireDate: new Date(),
        },
    });

  console.log("Employee created:", employee.id);

    // 3. Create Project
    const project = await prisma.project.create({
        data: {
        companyId: company.id,
        projectNumber: "PROJ-001",
        name: "Test Construction Project",
        status: "PLANNING",
        city: "Edmonton",
        province: "Alberta",
        startDate: new Date(),
        },
    });

    console.log("Project created:", project.id);

    const employeeProject = await prisma.employeeProject.create({
    data: {
        companyId: employee.companyId,
        employeeId: employee.id,
        projectId: project.id,
    },
    });

    console.log("Employee assigned to Project:", employeeProject.id);
/*     // 4. Read Company with relationship
    const companyWithRelations = await prisma.company.findUnique({
        where: {
            id: company.id
        },
        include:{
            employees: true,
            projects: true
        }
    })

    console.log("Company with relationships:");
    console.dir(companyWithRelations, { depth: null }); */

    // 5. Read Company with relationships
    const companyWithRelations = await prisma.company.findUnique({
        where: {
            id: company.id
        },
        include: {
            employees: {
                include: {
                    projects: {
                        include: {
                            project: true,
                        },
                    },
                },
            },
            projects: {
                include: {
                    employees: {
                        include: {
                            employee: true,
                        },
                    },
                },
            },
        },
    });

    console.log("Company with relationships:");
    console.dir(companyWithRelations, { depth: null });

    // 5. Cleanup
/*   await prisma.project.delete({
    where: {
      id: project.id,
    },
  });

  await prisma.employee.delete({
    where: {
      id: employee.id,
    },
  });

  await prisma.company.delete({
    where: {
      id: company.id,
    },
  }); */

  // 6. Cleanup

    await prisma.employeeProject.delete({
        where: {
            id: employeeProject.id,
        },
    });

    await prisma.project.delete({
        where: {
            id: project.id,
        },
    });

    await prisma.employee.delete({
        where: {
            id: employee.id,
        },
    });

    await prisma.company.delete({
        where: {
            id: company.id,
        },
    });



  console.log("Test data cleaned up successfully.");


}

main()
  .catch(async (error) => {
    console.error("Domain model test failed:", error);
    process.exitCode = 1;
  })
  .finally(async () => {
    await prisma.$disconnect();
  });