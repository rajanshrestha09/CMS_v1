import { fileURLToPath } from "url";
import path from "path"

import { assembleSchema } from "./lib/schema-assembler.js"
import { validateSchema } from "./lib/schema-validator.js"
import { writeSchemaFile } from "./lib/schema-writer.js"

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename)

const prismaDir = path.resolve(__dirname,"..")

const sourceDir = path.join(prismaDir, "source")

const outputFile = path.join(prismaDir, "schema.prisma")

async function buildSchema(){
   try {
     const schema = await assembleSchema(sourceDir)
     const validation = validateSchema(schema)
 
     if(!validation.valid){
         console.error("Schema validation failed:")
         validation.errors.forEach(error => console.error(`-${error}`))
         process.exit(1)
     }
     await writeSchemaFile(outputFile, schema)
 
     console.log("Prisma schema generated successfully")
   } catch (error) {
    console.error("XXX Schema generation failed")
    console.error(error)
    process.exit(1)
   }
}

buildSchema();