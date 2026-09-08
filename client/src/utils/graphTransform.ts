import { MarkerType } from '@xyflow/react';
import ELK from 'elkjs/lib/elk.bundled.js';

const elk = new ELK();

export const buildFlowGraph = async (apiNodes: any[], apiEdges: any[], mode: 'default' | 'impact' = 'default', targetId?: string) => {
    const systems = apiNodes.filter((n: any) => n.labels.includes('System'));
    const tables = apiNodes.filter((n: any) => n.labels.includes('Table'));
    const columns = apiNodes.filter((n: any) => n.labels.includes('Column'));

    const hasColumnEdges = apiEdges.filter((e: any) => e.type === 'HAS_COLUMN');
    const hasTableEdges = apiEdges.filter((e: any) => e.type === 'HAS_TABLE');
    const flowEdges = apiEdges.filter((e: any) => e.type === 'FLOWS_TO');

    // Maps to resolve parent relationships
    const colToTableMap = new Map();
    hasColumnEdges.forEach((e: any) => colToTableMap.set(e.endNode, e.startNode));

    const tableToSystemMap = new Map();
    hasTableEdges.forEach((e: any) => tableToSystemMap.set(e.endNode, e.startNode));

    const rfNodes: any[] = [];
    const rfEdges: any[] = [];

    const tablesData = tables.map((table: any) => {
        const myCols = hasColumnEdges
            .filter((e: any) => e.startNode === table.id)
            .map((e: any) => columns.find((c: any) => c.id === e.endNode))
            .filter(Boolean)
            .map((c: any) => ({
                id: c.id,
                name: c.properties.name,
                dataType: c.properties.dataType,
                isPrimaryKey: c.properties.isPrimaryKey,
                isTarget: c.properties.id === targetId || c.id.toString() === targetId
            }));

        return {
            id: table.id.toString(),
            type: 'table',
            position: { x: 0, y: 0 },
            data: {
                label: table.properties.name,
                schema: table.properties.schema || 'public',
                columns: myCols,
                systemId: tableToSystemMap.get(table.id)
            },
            width: 250,
            height: 50 + (myCols.length * 28)
        };
    });

    // Build Flow Edges
    flowEdges.forEach((e: any) => {
        const sourceTableId = colToTableMap.get(e.startNode) || e.startNode;
        const targetTableId = colToTableMap.get(e.endNode) || e.endNode;

        const isImpact = mode === 'impact';
        const strokeColor = isImpact ? '#ef4444' : '#3b82f6';

        rfEdges.push({
            id: e.id.toString(),
            source: sourceTableId.toString(),
            target: targetTableId.toString(),
            sourceHandle: colToTableMap.has(e.startNode) ? String(e.startNode) : undefined,
            targetHandle: colToTableMap.has(e.endNode) ? String(e.endNode) : undefined,
            label: e.properties?.method || 'FLOWS_TO',
            animated: true,
            style: { stroke: strokeColor, strokeWidth: isImpact ? 2 : 1.5 },
            labelStyle: { fill: isImpact ? '#f87171' : '#9ca3af', fontWeight: 600, fontSize: 10, letterSpacing: '0.5px' },
            markerEnd: { type: MarkerType.ArrowClosed, color: strokeColor },
            type: 'smoothstep'
        });
    });

    // Setup ELK Graph
    const elkEdges: any[] = [];
    const parentEdges = new Set<string>();

    flowEdges.forEach((e: any) => {
        const sourceTableId = colToTableMap.get(e.startNode) || e.startNode;
        const targetTableId = colToTableMap.get(e.endNode) || e.endNode;

        // Add the actual edge between tables for ELK to route
        elkEdges.push({
            id: e.id.toString(),
            sources: [sourceTableId.toString()],
            targets: [targetTableId.toString()]
        });

        // Add layout-only edge between parent systems so ELK knows to order them Left-to-Right
        const sourceSysId = tableToSystemMap.get(sourceTableId);
        const targetSysId = tableToSystemMap.get(targetTableId);

        if (sourceSysId && targetSysId && sourceSysId !== targetSysId) {
            const edgeKey = `${sourceSysId}->${targetSysId}`;
            if (!parentEdges.has(edgeKey)) {
                parentEdges.add(edgeKey);
                elkEdges.push({
                    id: `sys_edge_${edgeKey}`,
                    sources: [`system_${sourceSysId}`],
                    targets: [`system_${targetSysId}`]
                });
            }
        }
    });

    const elkChildren: any[] = [];
    const systemMap = new Map<string, any>();

    systems.forEach((system: any) => {
        const systemId = system.id.toString();
        systemMap.set(systemId, {
            id: `system_${systemId}`,
            layoutOptions: {
                'elk.algorithm': 'layered',
                'elk.direction': 'RIGHT',
                'elk.padding': '[top=20,left=10,bottom=40,right=40]',
                'elk.spacing.nodeNode': '60',
                'elk.layered.spacing.nodeNodeBetweenLayers': '100'
            },
            children: []
        });
    });

    tablesData.forEach(table => {
        const sysId = table.data.systemId?.toString();
        const elkNode = {
            id: table.id,
            width: table.width,
            height: table.height
        };
        if (sysId && systemMap.has(sysId)) {
            systemMap.get(sysId).children.push(elkNode);
        } else {
            elkChildren.push(elkNode);
        }
    });

    // Only include systems that actually have tables
    systems.forEach((system: any) => {
        const sysId = system.id.toString();
        const sysElkNode = systemMap.get(sysId);
        if (sysElkNode.children.length > 0) {
            elkChildren.push(sysElkNode);
        }
    });

    const graph = {
        id: "root",
        layoutOptions: {
            'elk.algorithm': 'layered',
            'elk.direction': 'RIGHT',
            'elk.layered.spacing.nodeNodeBetweenLayers': '120',
            'elk.spacing.nodeNode': '90',
            'elk.spacing.componentComponent': '100'
        },
        children: elkChildren,
        edges: elkEdges
    };

    const layoutedGraph = await elk.layout(graph);

    // Helper to get absolute positions and map to React Flow format
    const setAbsPositions = (node: any, offsetX = 0, offsetY = 0) => {
        if (node.id !== "root") {
            const isSystem = node.id.startsWith("system_");
            if (isSystem) {
                const sysId = node.id.replace("system_", "");
                const sysData = systems.find((s: any) => s.id.toString() === sysId);
                if (sysData) {
                    rfNodes.push({
                        id: node.id,
                        type: 'system',
                        position: { x: node.x + offsetX, y: node.y + offsetY },
                        width: node.width,
                        height: node.height,
                        style: {
                            width: node.width,
                            height: node.height,
                            zIndex: -1
                        },
                        data: {
                            label: sysData.properties.name,
                            owner: sysData.properties.owner,
                            type: sysData.properties.type
                        }
                    });
                }
            } else {
                const tData = tablesData.find(t => t.id === node.id);
                if (tData) {
                    rfNodes.push({
                        id: tData.id,
                        type: 'table',
                        position: { x: node.x + offsetX, y: node.y + offsetY },
                        data: tData.data,
                        targetPosition: 'left',
                        sourcePosition: 'right'
                    });
                }
            }
        }

        if (node.children) {
            node.children.forEach((child: any) => {
                setAbsPositions(child, (node.x || 0) + offsetX, (node.y || 0) + offsetY);
            });
        }
    };

    if (layoutedGraph.children) {
        layoutedGraph.children.forEach((child: any) => {
            setAbsPositions(child, 0, 0);
        });
    }

    return { nodes: rfNodes, edges: rfEdges };
};
