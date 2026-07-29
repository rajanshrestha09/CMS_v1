import {prisma} from "../database/index.js"


async function main(){
    console.log("Testing database connection....")
    await prisma.$queryRaw`SELECT 1`
    console.log("Database connection successful!")
}

main()
    .catch((error)=>{
        console.error("Database connection failed:")
        console.error(error)
        process.exit(1)
    })
    .finally(async()=>{
        await prisma.$disconnect()
    })