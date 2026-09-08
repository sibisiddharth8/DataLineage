import { driver } from '../config/neo4j';

export const getFullGraph = async () => {
    const session = driver.session();
    try {
        const cypherQuery = `
            MATCH (n)
            OPTIONAL MATCH (n)-[r]->(m)
            RETURN 
                collect(DISTINCT n) as nodes, 
                collect(DISTINCT r) as edges
        `;

        const result = await session.run(cypherQuery);

        if (result.records.length === 0) {
            return { nodes: [], edges: [] };
        }

        const record = result.records[0];

        const nodes = record.get('nodes').map((node: any) => ({
            id: node.elementId,
            labels: node.labels,
            properties: node.properties
        }));

        const edges = record.get('edges')
            .filter((edge: any) => edge !== null)
            .map((edge: any) => ({
                id: edge.elementId,
                type: edge.type,
                startNode: edge.startNodeElementId,
                endNode: edge.endNodeElementId,
                properties: edge.properties
            }));

        return { nodes, edges };
    } finally {
        await session.close();
    }
};

export const getAttributeLineage = async (id: string, depth: number, direction: string, mode: string = 'graph') => {
    const session = driver.session();
    try {
        if (mode === 'graph') {
            let apocRelFilter = 'FLOWS_TO';
            if (direction === 'upstream') apocRelFilter = '<FLOWS_TO';
            else if (direction === 'downstream') apocRelFilter = 'FLOWS_TO>';

            const cypherQuery = `
                MATCH (startNode) WHERE elementId(startNode) = $id
                CALL apoc.path.subgraphAll(startNode, {
                    relationshipFilter: $apocRelFilter,
                    maxLevel: toInteger($depth)
                })
                YIELD nodes AS lineageNodes, relationships AS flowEdges
                
                UNWIND lineageNodes AS node
                
                OPTIONAL MATCH p = (parent)-[:HAS_TABLE|HAS_COLUMN*1..2]->(node)
                
                WITH lineageNodes, flowEdges, collect(DISTINCT parent) AS parents, collect(p) AS paths
                
                WITH lineageNodes, flowEdges, parents, 
                     apoc.coll.toSet(apoc.coll.flatten([path IN paths WHERE path IS NOT NULL | relationships(path)])) AS structEdges
                
                WITH apoc.coll.toSet(lineageNodes + parents) AS nodes,
                     apoc.coll.toSet(flowEdges + structEdges) AS edges
                     
                RETURN nodes, edges
            `;

            const result = await session.run(cypherQuery, { id, depth, apocRelFilter });

            if (result.records.length === 0) {
                return { nodes: [], edges: [], paths: [], totalPaths: 0 };
            }

            const record = result.records[0];
            const nodes = record.get('nodes');
            const edges = record.get('edges');

            const formattedNodes = nodes.map((node: any) => ({
                id: node.elementId,
                labels: node.labels,
                properties: node.properties
            }));

            const formattedEdges = edges
                .filter((edge: any) => edge !== null)
                .map((edge: any) => ({
                    id: edge.elementId,
                    type: edge.type,
                    startNode: edge.startNodeElementId,
                    endNode: edge.endNodeElementId,
                    properties: edge.properties
                }));

            return {
                nodes: formattedNodes,
                edges: formattedEdges,
                paths: [],
                totalPaths: 0
            };
        } else {
            // INFO MODE
            // 1. Fetch paths with NODE_PATH uniqueness, limit 1000
            // 2. Fetch structural nodes (Tables/Systems) for the path nodes
            const maxPathsLimit = 500;
            let pathQuery = '';
            let expandFilter = '';

            if (direction === 'both') {
                pathQuery = `
                    CALL {
                        MATCH (startNode) WHERE elementId(startNode) = $id
                        CALL apoc.path.expandConfig(startNode, {
                            relationshipFilter: '<FLOWS_TO',
                            maxLevel: toInteger($depth),
                            uniqueness: 'NODE_PATH',
                            limit: toInteger($maxPathsLimit)
                        }) YIELD path
                        RETURN path, 'upstream' AS dir
                        
                        UNION ALL
                        
                        MATCH (startNode) WHERE elementId(startNode) = $id
                        CALL apoc.path.expandConfig(startNode, {
                            relationshipFilter: 'FLOWS_TO>',
                            maxLevel: toInteger($depth),
                            uniqueness: 'NODE_PATH',
                            limit: toInteger($maxPathsLimit)
                        }) YIELD path
                        RETURN path, 'downstream' AS dir
                    }
                    WITH path, dir, nodes(path) AS pathNodes, [rel IN relationships(path) | rel] AS pathEdges
                    
                    UNWIND pathNodes AS node
                    OPTIONAL MATCH p = (parent)-[:HAS_TABLE|HAS_COLUMN*1..2]->(node)
                    
                    WITH collect(DISTINCT {edges: pathEdges, dir: dir}) AS allPaths, 
                         collect(DISTINCT node) + collect(DISTINCT parent) AS allNodesList, 
                         collect(p) AS structPaths
                         
                    UNWIND (CASE WHEN size(structPaths) = 0 THEN [null] ELSE structPaths END) AS p
                    UNWIND (CASE WHEN p IS NULL THEN [null] ELSE relationships(p) END) AS rel
                    WITH allPaths, allNodesList, collect(DISTINCT rel) AS structEdges
                    
                    UNWIND allNodesList AS n
                    WITH allPaths, collect(DISTINCT n) AS nodes, 
                         [e IN structEdges WHERE e IS NOT NULL] AS sEdges,
                         apoc.coll.flatten([p IN allPaths | p.edges]) AS fEdges
                         
                    WITH allPaths, nodes, apoc.coll.toSet(sEdges + fEdges) AS edges
                    RETURN allPaths, nodes, edges
                `;
            } else {
                expandFilter = direction === 'upstream' ? '<FLOWS_TO' : 'FLOWS_TO>';
                pathQuery = `
                    MATCH (startNode) WHERE elementId(startNode) = $id
                    CALL apoc.path.expandConfig(startNode, {
                        relationshipFilter: $expandFilter,
                        maxLevel: toInteger($depth),
                        uniqueness: 'NODE_PATH',
                        limit: toInteger($maxPathsLimit)
                    }) YIELD path
                    WITH path, $direction AS dir, nodes(path) AS pathNodes, [rel IN relationships(path) | rel] AS pathEdges
                    
                    UNWIND pathNodes AS node
                    OPTIONAL MATCH p = (parent)-[:HAS_TABLE|HAS_COLUMN*1..2]->(node)
                    
                    WITH collect(DISTINCT {edges: pathEdges, dir: dir}) AS allPaths, 
                         collect(DISTINCT node) + collect(DISTINCT parent) AS allNodesList, 
                         collect(p) AS structPaths
                         
                    UNWIND (CASE WHEN size(structPaths) = 0 THEN [null] ELSE structPaths END) AS p
                    UNWIND (CASE WHEN p IS NULL THEN [null] ELSE relationships(p) END) AS rel
                    WITH allPaths, allNodesList, collect(DISTINCT rel) AS structEdges
                    
                    UNWIND allNodesList AS n
                    WITH allPaths, collect(DISTINCT n) AS nodes, 
                         [e IN structEdges WHERE e IS NOT NULL] AS sEdges,
                         apoc.coll.flatten([p IN allPaths | p.edges]) AS fEdges
                         
                    WITH allPaths, nodes, apoc.coll.toSet(sEdges + fEdges) AS edges
                    RETURN allPaths, nodes, edges
                `;
            }

            const result = await session.run(pathQuery, { id, depth, direction, maxPathsLimit, expandFilter });

            if (result.records.length === 0) {
                return { nodes: [], edges: [], paths: [], totalPaths: 0 };
            }

            const record = result.records[0];
            const allPathsData = record.get('allPaths');
            const nodes = record.get('nodes');
            const edges = record.get('edges');

            const formattedNodes = nodes.filter((n: any) => n !== null).map((node: any) => ({
                id: node.elementId,
                labels: node.labels,
                properties: node.properties
            }));

            const formattedEdges = edges
                .filter((edge: any) => edge !== null)
                .map((edge: any) => ({
                    id: edge.elementId,
                    type: edge.type,
                    startNode: edge.startNodeElementId,
                    endNode: edge.endNodeElementId,
                    properties: edge.properties
                }));

            let allPaths = allPathsData.map((pathObj: any) => {
                const pathEdges = pathObj.edges;
                const pathDir = pathObj.dir;
                let edgesArr = pathEdges.map((edge: any) => ({
                    id: edge.elementId,
                    type: edge.type,
                    startNode: edge.startNodeElementId,
                    endNode: edge.endNodeElementId,
                    properties: edge.properties
                }));

                if (pathDir === 'upstream') {
                    edgesArr.reverse();
                }

                return edgesArr;
            }).filter((path: any[]) => path.length > 0);

            const preFilterCount = allPaths.length;

            // Pre-compute Sets for O(1) lookups
            const pathSets = allPaths.map((path: any[]) => new Set(path.map((e: any) => e.id)));

            // Maximal path filter in JS (removes subpaths)
            let formattedPaths = allPaths.filter((currentPath: any[], i: number) => {
                return !allPaths.some((otherPath: any[], j: number) => {
                    if (i === j) return false;
                    if (otherPath.length <= currentPath.length) return false;

                    // O(1) lookup: instantly checks if edge exists in the larger path
                    return currentPath.every((edge: any) => pathSets[j].has(edge.id));
                });
            });

            // Hard cap to 200 paths for UI safety, but return preFilterCount as totalPaths
            const finalPaths = formattedPaths.slice(0, 200);

            return {
                nodes: formattedNodes,
                edges: formattedEdges,
                paths: finalPaths,
                totalPaths: formattedPaths.length
            };
        }
    } catch (e) {
        return { success: false, message: 'Error in fetching lineage', nodes: [], edges: [], paths: [], totalPaths: 0 };
    }
    finally {
        await session.close();
    }
};
