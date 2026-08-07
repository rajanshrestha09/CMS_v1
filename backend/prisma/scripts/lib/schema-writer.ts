import {promises as fs} from "fs"

export async function writeSchemaFile(
    outputPath: string,
    schema: string
): Promise<void>{

    if(!schema.trim()){
        throw new Error(
            "Generated schema is empty. File was not written."
        )
    }

    await fs.writeFile(outputPath, schema.trim() + "\n", "utf8")
}