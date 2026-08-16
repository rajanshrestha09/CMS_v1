import "dotenv/config"

import { PrismaPg } from "@prisma/adapter-pg"
import { PrismaClient } from "../generated/prisma/client.js"
const connectionString = process.env.DATABASE_URL

if(!connectionString){
    throw new Error("DATABASE_URL is not defined.");
}

const adapter = new PrismaPg({connectionString})

const prisma = new  PrismaClient({adapter})


async function main(){
    console.log("Testing Company uniqueness rules....\n");

    const companyName = "Duplicate Test Construction Company";

    /* ===================================
     1. Create first company 
     ===================================*/
    const companyOne = await prisma.company.create({
        data:{
            name: companyName,
            legalName: "Duplicate Test Construction Company Ltd",
            companyNumber: "DUP-001",
            email: "duplicate1@example.com",
        }
    });

    console.log("Company one created:", companyOne.id)

    /* ==========================================
     2. Create second company with the same name 
     ===========================================*/
    const companyTwo = await prisma.company.create({
        data: {
        name: companyName,
        legalName: "Duplicate Test Construction Company Ltd",
        companyNumber: "DUP-002",
        email: "duplicate2@example.com",
        },
    });

  console.log("Company 2 created:", companyTwo.id);

   /* ==========================================
     3. Verify IDS are different 
     ===========================================*/
  if(companyOne.id == companyTwo.id){
    throw new Error("Company IDs should be unique.")
  }

    /* ==========================================
     4. Verify duplicate names are allowed 
     ===========================================*/
  if(companyOne.name != companyTwo.name){
    throw new Error("Test companies should have the same name.")
  }

console.log("\n Duplicate company name is allowed.")
console.log("Company IDs are unique")

  
    /* ==========================================
     5. Cleanup
     ===========================================*/
  await prisma.company.delete({
    where:{
        id: companyOne.id,
    }
  })

  await prisma.company.delete({
    where:{
        id: companyTwo.id
    }
  })
   console.log("Test data cleaned up successfully.");
}


main()
    .catch((error)=>{
        console.error("Company integrity test failed: ", error)
        process.exitCode = 1
    })
    .finally( async ()=>{
        await prisma.$disconnect();
    })