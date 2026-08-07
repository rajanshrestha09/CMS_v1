import { promises as fs } from "fs";
import path from "path"
import { pathExists } from "./files-system.js";

const BUILD_ORDER = [
  "generator.prisma",
  "datasource.prisma",
  "enums",
  "foundation",
  "identity",
  "company",
  "project",
  "workforce",
  "reporting",
  "equipment",
  "notification",
  "audit",
] as const;

export async function getSchemaFiles(sourceDir: string): Promise<string[]>{
    const files: string[] =[];
    for(const entry of BUILD_ORDER){
        const entryPath = path.join(sourceDir, entry);

        const stat = await fs.stat(entryPath);

        if(!(await pathExists(entryPath))){
            console.warn(`Skipping missing module: ${entry}`);
            continue;
        }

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
    return files
}