import path from "path"

import {getSchemaFiles} from "./directory-scanner.js"
import { readPrismaFile } from "./file-reader.js"


export async function assembleSchema(sourceDir: string): Promise<string> {
    const files = await getSchemaFiles(sourceDir);
    let schema = ``;

    for(const file of files){
        const relativePath = path.relative(sourceDir, file);
        schema += ``;

        const content = await readPrismaFile(file);

        schema += content.trim();
        schema +="\n\n"

        
    }
    return schema;
}