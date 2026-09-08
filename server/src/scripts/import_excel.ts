import { driver } from '../config/neo4j';
import * as xlsx from 'xlsx';
import * as path from 'path';
import * as fs from 'fs';
import { z } from 'zod';

// ==========================================
// 1. ZOD SCHEMAS FOR EXCEL ROWS
// ==========================================
const SystemRowSchema = z.object({
    id: z.string().min(1, "System ID cannot be empty"),
    name: z.string().min(1, "System Name cannot be empty"),
    type: z.string().min(1, "System Type cannot be empty"),
    owner: z.string().optional()
});

const TableRowSchema = z.object({
    id: z.string().min(1, "Table ID cannot be empty"),
    system_id: z.string().min(1, "System ID cannot be empty"),
    name: z.string().min(1, "Table Name cannot be empty"),
    schema: z.string().optional()
}).refine(data => data.id === `${data.system_id}.${data.name}`, {
    message: "Table ID must strictly follow FQN format: system_id.table_name",
    path: ["id"]
});

const ColumnRowSchema = z.object({
    id: z.string().min(1, "Column ID cannot be empty"),
    table_id: z.string().min(1, "Table ID cannot be empty"),
    name: z.string().min(1, "Column Name cannot be empty"),
    dataType: z.string().min(1, "Data Type cannot be empty"),
    isPrimaryKey: z.union([z.boolean(), z.string()]).optional(),
    description: z.string().optional()
}).refine(data => data.id === `${data.table_id}.${data.name}`, {
    message: "Column ID must strictly follow FQN format: table_id.column_name",
    path: ["id"]
});

const FlowRowSchema = z.object({
    source_column_id: z.string().min(1, "Source Column ID cannot be empty"),
    target_column_id: z.string().min(1, "Target Column ID cannot be empty"),
    method: z.string().optional(),
    transformation: z.string().optional()
});

// ==========================================
// 2. VALIDATOR ENGINE
// ==========================================
const validateExcelData = (systems: any[], tables: any[], columns: any[], flows: any[]) => {
    console.log('🔍 Running strict schema and relational validations...');
    let hasErrors = false;

    // A. Schema Validation (Row by Row)
    const validateArray = (arr: any[], schema: z.ZodTypeAny, sheetName: string) => {
        const validItems: any[] = [];
        arr.forEach((row, index) => {
            const result = schema.safeParse(row);
            if (!result.success) {
                hasErrors = true;
                const errMsgs = result.error.issues.map(e => e.message).join(', ');
                console.error(`❌ [${sheetName} Row ${index + 2}] Invalid data: ${errMsgs} | Row Data: ${JSON.stringify(row)}`);
            } else {
                validItems.push(result.data);
            }
        });
        return validItems;
    };

    const validSystems = validateArray(systems, SystemRowSchema, 'Systems');
    const validTables = validateArray(tables, TableRowSchema, 'Tables');
    const validColumns = validateArray(columns, ColumnRowSchema, 'Columns');
    const validFlows = validateArray(flows, FlowRowSchema, 'Flows');

    if (hasErrors) return null;

    // B. Relational & Uniqueness Validation
    const systemIds = new Set<string>();
    const tableIds = new Set<string>();
    const columnIds = new Set<string>();

    // Check Systems uniqueness
    validSystems.forEach((s, index) => {
        if (systemIds.has(s.id)) {
            console.error(`❌ [Systems Row ${index + 2}] Duplicate System ID found: ${s.id}`);
            hasErrors = true;
        }
        systemIds.add(s.id);
    });

    // Check Tables uniqueness & Foreign Keys
    validTables.forEach((t, index) => {
        if (tableIds.has(t.id)) {
            console.error(`❌ [Tables Row ${index + 2}] Duplicate Table ID found: ${t.id}`);
            hasErrors = true;
        }
        if (!systemIds.has(t.system_id)) {
            console.error(`❌ [Tables Row ${index + 2}] Invalid system_id '${t.system_id}'. System does not exist in Systems sheet.`);
            hasErrors = true;
        }
        tableIds.add(t.id);
    });

    // Check Columns uniqueness & Foreign Keys
    validColumns.forEach((c, index) => {
        if (columnIds.has(c.id)) {
            console.error(`❌ [Columns Row ${index + 2}] Duplicate Column ID found: ${c.id}`);
            hasErrors = true;
        }
        if (!tableIds.has(c.table_id)) {
            console.error(`❌ [Columns Row ${index + 2}] Invalid table_id '${c.table_id}'. Table does not exist in Tables sheet.`);
            hasErrors = true;
        }
        columnIds.add(c.id);
    });

    // Check Flows Foreign Keys
    validFlows.forEach((f, index) => {
        if (!columnIds.has(f.source_column_id)) {
            console.error(`❌ [Flows Row ${index + 2}] Invalid source_column_id '${f.source_column_id}'. Column does not exist in Columns sheet.`);
            hasErrors = true;
        }
        if (!columnIds.has(f.target_column_id)) {
            console.error(`❌ [Flows Row ${index + 2}] Invalid target_column_id '${f.target_column_id}'. Column does not exist in Columns sheet.`);
            hasErrors = true;
        }
        if (f.source_column_id === f.target_column_id) {
            console.error(`❌ [Flows Row ${index + 2}] Source and Target cannot be the same column '${f.source_column_id}'.`);
            hasErrors = true;
        }
    });

    if (hasErrors) return null;

    console.log('✅ All validations passed! Data is clean and relational integrity is intact.');
    return { validSystems, validTables, validColumns, validFlows };
};

// ==========================================
// 3. MAIN SCRIPT
// ==========================================
const importExcel = async () => {
    const session = driver.session();
    try {
        const inputPath = path.resolve(__dirname, '../../data_dictionary_template.xlsx');

        if (!fs.existsSync(inputPath)) {
            console.error(`❌ Cannot find Excel file at ${inputPath}`);
            process.exit(1);
        }

        console.log('📖 Reading Excel file...');
        const wb = xlsx.readFile(inputPath);

        const rawSystems = xlsx.utils.sheet_to_json(wb.Sheets['Systems']) || [];
        const rawTables = xlsx.utils.sheet_to_json(wb.Sheets['Tables']) || [];
        const rawColumns = xlsx.utils.sheet_to_json(wb.Sheets['Columns']) || [];
        const rawFlows = xlsx.utils.sheet_to_json(wb.Sheets['Flows']) || [];

        const validatedData = validateExcelData(rawSystems, rawTables, rawColumns, rawFlows);

        if (!validatedData) {
            console.error('🚫 Import aborted due to validation errors. Please fix the Excel file and try again.');
            process.exit(1);
        }

        const { validSystems, validTables, validColumns, validFlows } = validatedData;

        console.log(`\n🧹 Clearing existing database...`);
        await session.run('MATCH (n) DETACH DELETE n');

        console.log(`🏗️  Creating ${validSystems.length} Systems...`);
        if (validSystems.length > 0) {
            await session.run(`
                UNWIND $systems AS sys
                CREATE (s:System {
                    id: sys.id,
                    name: sys.name,
                    type: sys.type,
                    owner: sys.owner
                })
            `, { systems: validSystems });
        }

        console.log(`🏗️  Creating ${validTables.length} Tables & HAS_TABLE relations...`);
        if (validTables.length > 0) {
            await session.run(`
                UNWIND $tables AS tbl
                MATCH (s:System {id: tbl.system_id})
                CREATE (t:Table {
                    id: tbl.id,
                    name: tbl.name,
                    schema: tbl.schema
                })
                CREATE (s)-[:HAS_TABLE]->(t)
            `, { tables: validTables });
        }

        console.log(`🏗️  Creating ${validColumns.length} Columns & HAS_COLUMN relations...`);
        if (validColumns.length > 0) {
            const cleanColumns = validColumns.map((c: any) => ({
                ...c,
                isPrimaryKey: String(c.isPrimaryKey).toLowerCase() === 'true',
                description: c.description || ''
            }));

            await session.run(`
                UNWIND $columns AS col
                MATCH (t:Table {id: col.table_id})
                CREATE (c:Column {
                    id: col.id,
                    name: col.name,
                    dataType: col.dataType,
                    isPrimaryKey: col.isPrimaryKey,
                    description: col.description
                })
                CREATE (t)-[:HAS_COLUMN]->(c)
            `, { columns: cleanColumns });
        }

        console.log(`🏗️  Creating ${validFlows.length} FLOWS_TO edges...`);
        if (validFlows.length > 0) {
            await session.run(`
                UNWIND $flows AS flow
                MATCH (c1:Column {id: flow.source_column_id})
                MATCH (c2:Column {id: flow.target_column_id})
                CREATE (c1)-[:FLOWS_TO {
                    method: flow.method,
                    transformation: flow.transformation
                }]->(c2)
            `, { flows: validFlows });
        }

        console.log('\n✨ Import completed successfully!');

    } catch (error) {
        console.error('❌ Error importing Excel:', error);
    } finally {
        await session.close();
        process.exit(0);
    }
};

importExcel();
