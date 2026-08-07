import { promises as fs } from "fs";

export async function readPrismaFile(filePath: string): Promise<string> {
    return await fs.readFile(filePath, "utf8");
}