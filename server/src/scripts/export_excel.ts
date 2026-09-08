import { driver } from '../config/neo4j';
import * as xlsx from 'xlsx';
import * as path from 'path';

const exportExcel = async () => {
    const session = driver.session();
    try {
        console.log('📊 Starting export to Excel...');
        
        // 1. Fetch Systems
        const sysResult = await session.run('MATCH (s:System) RETURN s');
        const systems = sysResult.records.map(record => {
            const props = record.get('s').properties;
            return {
                id: props.id,
                name: props.name,
                type: props.type,
                owner: props.owner
            };
        });

        // 2. Fetch Tables
        const tableResult = await session.run(`
            MATCH (s:System)-[:HAS_TABLE]->(t:Table)
            RETURN s.id + '.' + t.name AS id, s.id AS system_id, t.name AS name, t.schema AS schema
        `);
        const tables = tableResult.records.map(record => {
            return {
                id: record.get('id'),
                system_id: record.get('system_id'),
                name: record.get('name'),
                schema: record.get('schema')
            };
        });

        // 3. Fetch Columns
        const colResult = await session.run(`
            MATCH (s:System)-[:HAS_TABLE]->(t:Table)-[:HAS_COLUMN]->(c:Column)
            RETURN s.id + '.' + t.name + '.' + c.name AS id, 
                   s.id + '.' + t.name AS table_id, 
                   c.name AS name, 
                   c.dataType AS dataType, 
                   c.isPrimaryKey AS isPrimaryKey, 
                   c.description AS description
        `);
        const columns = colResult.records.map(record => {
            return {
                id: record.get('id'),
                table_id: record.get('table_id'),
                name: record.get('name'),
                dataType: record.get('dataType'),
                isPrimaryKey: record.get('isPrimaryKey') ? 'true' : 'false',
                description: record.get('description') || ''
            };
        });

        // 4. Fetch Flows
        const flowResult = await session.run(`
            MATCH (s1:System)-[:HAS_TABLE]->(t1:Table)-[:HAS_COLUMN]->(c1:Column)-[r:FLOWS_TO]->(c2:Column)<-[:HAS_COLUMN]-(t2:Table)<-[:HAS_TABLE]-(s2:System)
            RETURN 
                s1.id + '.' + t1.name + '.' + c1.name AS source_column_id, 
                s2.id + '.' + t2.name + '.' + c2.name AS target_column_id, 
                r.method AS method, 
                r.transformation AS transformation
        `);
        const flows = flowResult.records.map(record => {
            return {
                source_column_id: record.get('source_column_id'),
                target_column_id: record.get('target_column_id'),
                method: record.get('method') || '',
                transformation: record.get('transformation') || ''
            };
        });

        // Create workbook
        const wb = xlsx.utils.book_new();

        // Convert to worksheets
        const wsSystems = xlsx.utils.json_to_sheet(systems);
        const wsTables = xlsx.utils.json_to_sheet(tables);
        const wsColumns = xlsx.utils.json_to_sheet(columns);
        const wsFlows = xlsx.utils.json_to_sheet(flows);

        // Append worksheets
        xlsx.utils.book_append_sheet(wb, wsSystems, 'Systems');
        xlsx.utils.book_append_sheet(wb, wsTables, 'Tables');
        xlsx.utils.book_append_sheet(wb, wsColumns, 'Columns');
        xlsx.utils.book_append_sheet(wb, wsFlows, 'Flows');

        // Save
        const outputPath = path.resolve(__dirname, '../../data_dictionary_template.xlsx');
        xlsx.writeFile(wb, outputPath);

        console.log(`✅ Successfully exported ${systems.length} systems, ${tables.length} tables, ${columns.length} columns, and ${flows.length} flows!`);
        console.log(`📁 File saved to: ${outputPath}`);

    } catch (error) {
        console.error('❌ Error exporting to Excel:', error);
    } finally {
        await session.close();
        process.exit(0);
    }
};

exportExcel();
