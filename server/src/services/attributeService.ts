import { driver } from '../config/neo4j';

export const searchAttributes = async (query: string, skip: number, limit: number) => {
    const session = driver.session();
    try {
        const cypherQuery = `
            MATCH (s:System)-[:HAS_TABLE]->(t:Table)-[:HAS_COLUMN]->(c:Column)
            WHERE toLower(c.name) CONTAINS toLower($query)
            WITH count(c) as totalCount
            
            MATCH (s:System)-[:HAS_TABLE]->(t:Table)-[:HAS_COLUMN]->(c:Column)
            WHERE toLower(c.name) CONTAINS toLower($query)
            WITH c, t, s, totalCount
            ORDER BY c.name
            SKIP toInteger($skip)
            LIMIT toInteger($limit)
            
            RETURN c, t.name as tableName, s.name as systemName, totalCount
        `;

        const result = await session.run(cypherQuery, {
            query,
            skip,
            limit
        });

        let totalCount = 0;
        const attributes = result.records.map(record => {
            totalCount = record.get('totalCount').toNumber();
            const node = record.get('c');
            const tableName = record.get('tableName');
            const systemName = record.get('systemName');
            return {
                ...node.properties,
                _id: node.elementId,
                tableName,
                systemName
            };
        });

        if (attributes.length === 0) {
            const countResult = await session.run(`
                MATCH (c:Column)
                WHERE toLower(c.name) CONTAINS toLower($query)
                RETURN count(c) as totalCount
            `, { query });
            totalCount = countResult.records[0].get('totalCount').toNumber();
        }

        return { attributes, totalCount };
    } finally {
        await session.close();
    }
};
