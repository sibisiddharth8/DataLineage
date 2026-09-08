import { useEffect, useState, useMemo } from 'react';
import {
    ReactFlow,
    Background,
    Controls,
    MiniMap,
    useNodesState,
    useEdgesState,
} from '@xyflow/react';
import '@xyflow/react/dist/style.css';
import TableNode from '../components/graph/TableNode';
import SystemGroupNode from '../components/graph/SystemGroupNode';
import { buildFlowGraph } from '../utils/graphTransform';
import { getFullGraph } from '../services/lineageService';
import Loader from '../components/ui/Loader';

export default function FullGraphPage() {
    const [nodes, setNodes, onNodesChange] = useNodesState<any>([]);
    const [edges, setEdges, onEdgesChange] = useEdgesState<any>([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState<string | null>(null);

    const nodeTypes = useMemo(() => ({ table: TableNode, system: SystemGroupNode }), []);

    useEffect(() => {
        const fetchGraph = async () => {
            try {
                const response = await getFullGraph();
                if (!response.success) {
                    throw new Error('Failed to fetch graph data');
                }

                if (response.success && response.data) {
                    const apiNodes = response.data.nodes;
                    const apiEdges = response.data.edges;
                    const { nodes: rfNodes, edges: rfEdges } = await buildFlowGraph(apiNodes, apiEdges);

                    setNodes(rfNodes);
                    setEdges(rfEdges);
                } else {
                    throw new Error('Invalid response structure');
                }
            } catch (err: any) {
                setError(err.message || 'Something went wrong');
            } finally {
                setLoading(false);
            }
        };

        fetchGraph();
    }, [setNodes, setEdges]);

    if (loading) {
        return (
            <div className="h-full w-full relative bg-gray-50">
                <Loader text="Building enterprise graph..." />
            </div>
        );
    }

    if (error) {
        return (
            <div className="h-full flex items-center justify-center bg-gray-50">
                <div className="text-red-500 text-lg">Error: {error}</div>
            </div>
        );
    }

    return (
        <div className="h-full w-full relative bg-gray-50">
            <div className="absolute top-2 left-2 z-10 pointer-events-none rounded-full bg-white/75 px-6 py-3 border border-gray-100 border-2 shadow-xs">
                <h1 className="text-2xl font-bold text-gray-900 mb-1">Data Lineage Graph</h1>
                <p className="text-xs text-gray-600">Complete view of all systems, tables, and data flows.</p>
            </div>

            <ReactFlow
                nodes={nodes}
                edges={edges}
                onNodesChange={onNodesChange}
                onEdgesChange={onEdgesChange}
                nodeTypes={nodeTypes}
                fitView
                className="bg-gray-50"
                minZoom={0.1}
                maxZoom={1.5}
            >
                <Background color="#d7e8f0ff" gap={24} />
                <Controls className="bg-white border-gray-200 fill-gray-600 shadow-sm" />
                <MiniMap
                    nodeColor={(node) => {
                        if (node.type === 'system') return 'transparent';
                        return '#818cf8';
                    }}
                    maskColor="rgba(213, 216, 219, 0.7)"
                    className="bg-white border border-gray-200 rounded-lg overflow-hidden shadow-sm"
                />
            </ReactFlow>
        </div>
    );
}
