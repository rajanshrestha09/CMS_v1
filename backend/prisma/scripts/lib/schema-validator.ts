export interface ValidationResult{
    valid: boolean;
    errors: string[]
}


function extractModels(schema: string): string[]{
    const matches = schema.matchAll(/model\s+(\w+)/g)

    return Array.from(matches).map(
        match => match[1]
    )
}

function extractEnums(schema:string): string[] {
    const matches = schema.matchAll(/enum\s+(\w+)/g)

    return Array.from(matches).map(
        match=>match[1]
    )
}

function findDuplicates(items: string[]):string[]{
    return items.filter(
        (item, index)=>
            items.indexOf(item)!==index
    )
}


export function validateSchema(schema:string): ValidationResult {
    const errors:string[] = [];

    const models = extractModels(schema);

    const duplicateModels = findDuplicates(models);

    if(duplicateModels.length){
        errors.push(`Duplicate models: ${duplicateModels.join(", ")}`)
    }
    const enums = extractEnums(schema)
    const duplicateEnums = findDuplicates(enums)

    if(duplicateEnums.length){
        errors.push(`Duplicate enums: ${duplicateEnums.join(", ")
      }`)
    }

    return {
        valid: errors.length===0,
        errors
    }
}

