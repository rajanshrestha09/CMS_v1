import { promises as fs } from "fs";
import path from "path"
import { pathExists } from "./files-system.js";

const BUILD_ORDER = [
  "generator.prisma",
  "datasource.prisma",
  "enums",
  "foundation",
  "modules/identity",
  "modules/company",
  "modules/project",
  "modules/workforce",
  "modules/reporting",
  "modules/equipment",
  "modules/notification",
  "modules/audit",
] as const;

export async function getSchemaFiles(sourceDir: string): Promise<string[]>{
    const files: string[] =[];
    for(const entry of BUILD_ORDER){
        const entryPath = path.join(sourceDir, entry);

        

        if(!(await pathExists(entryPath))){
            console.warn(`Skipping missing module: ${entry}`);
            continue;
        }
        const stat = await fs.stat(entryPath);
        if(stat.isFile()){
            files.push(entryPath)
        }else if (stat.isDirectory()){
            const children = await fs.readdir(entryPath);

            const prismaFiles = children.filter((file)=>file.endsWith(".prisma")).sort();

            for (const file of prismaFiles){
                files.push(path.join(entryPath, file))
            }
        }
    }
    console.log("\nFiles included in schema build:");

for (const file of files) {
    console.log("-", path.relative(sourceDir, file));
}
    return files
}