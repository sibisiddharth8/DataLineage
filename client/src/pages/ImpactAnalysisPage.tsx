import { useState, useEffect, useMemo } from 'react';
import { AlertTriangle } from "lucide-react";
import SearchDropdown from '../components/ui/SearchDropdown';
import Loader from '../components/ui/Loader';
import { getImpactAnalysis } from '../services/lineageService';
import { buildFlowGraph } from '../utils/graphTransform';
import { useDebounce } from '../hooks/useDebounce';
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

export default function ImpactAnalysisPage() {
    const [targetId, setTargetId] = useState<string | null>(null);
    const [inputDepth, setInputDepth] = useState(3);
    const depth = useDebounce(inputDepth, 300);

    const [nodes, setNodes, onNodesChange] = useNodesState<any>([]);
    const [edges, setEdges, onEdgesChange] = useEdgesState<any>([]);
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState<string | null>(null);

    const nodeTypes = useMemo(() => ({ table: TableNode, system: SystemGroupNode }), []);

    useEffect(() => {
        if (!targetId) return;

        const fetchImpact = async () => {
            setLoading(true);
            setError(null);
            try {
                const json = await getImpactAnalysis(targetId, depth);

                if (json.success && json.data) {
                    const { nodes: rfNodes, edges: rfEdges } = await buildFlowGraph(json.data.nodes, json.data.edges, 'impact', targetId);
                    setNodes(rfNodes);
                    setEdges(rfEdges);
                } else {
                    throw new Error('Invalid response structure');
                }
            } catch (err: any) {
                setError(err.message || 'Failed to load impact analysis.');
                setNodes([]);
                setEdges([]);
            } finally {
                setLoading(false);
            }
        };

        fetchImpact();
    }, [targetId, depth, setNodes, setEdges]);

    return (
        <div className="h-full flex flex-col bg-gray-50">
            {/* Top Toolbar */}
            <div className="relative bg-white border-b border-gray-200 p-3 flex items-center gap-6 shadow-sm z-10">
                <div className="flex-1 max-w-lg">
                    <label htmlFor="search-dropdown" className="block text-[10px] font-bold text-gray-500 mb-1 uppercase tracking-wide">Impact Analysis attribute</label>
                    <SearchDropdown
                        selectedId={targetId}
                        onSelect={(id) => {
                            setTargetId(id);
                        }}
                    />
                </div>


                <div className="flex items-center gap-4 ml-auto">
                    <div className="flex flex-col">
                        <label className="text-[10px] text-gray-500 uppercase font-bold mb-1">Impact Depth</label>
                        <input
                            type="number"
                            min="1"
                            max="100"
                            value={inputDepth}
                            onChange={(e) => setInputDepth(Math.max(1, parseInt(e.target.value, 10) || 1))}
                            className="bg-gray-50 border border-gray-300 text-sm text-gray-700 rounded px-3 py-1.5 focus:outline-none focus:border-red-500 focus:ring-1 focus:ring-red-500 w-24 transition-colors"
                        />
                    </div>
                </div>
            </div>

            {/* Canvas Area */}
            <div className="flex-1 relative bg-gray-50">
                {!targetId ? (
                    <div className="absolute inset-0 flex flex-col items-center justify-center text-gray-500">
                        <AlertTriangle className="w-16 h-16 mb-4 opacity-20 text-red-500" />
                        <h3 className="text-xl font-medium text-gray-600">Select an Origin Attribute</h3>
                        <p className="text-sm mt-2 max-w-md text-center text-gray-500">Search for a column to view its downstream blast radius. You will see every attribute that could be affected if the selected column changes format.</p>
                    </div>
                ) : loading ? (
                    <Loader text="Analyzing blast radius..." />
                ) : error ? (
                    <div className="absolute inset-0 flex items-center justify-center text-red-500">
                        {error}
                    </div>
                ) : (
                    <>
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
                            <Background color="#cbd5e1" gap={24} />
                            <Controls className="bg-white border-gray-200 fill-gray-600 shadow-sm" />
                            <MiniMap
                                nodeColor={(node) => {
                                    if (node.type === 'system') return 'transparent';
                                    return '#f87171'; // Red for tables in impact mode
                                }}
                                maskColor="rgba(249, 250, 251, 0.7)"
                                className="bg-white border border-gray-200 rounded-lg overflow-hidden shadow-sm"
                            />
                        </ReactFlow>
                    </>
                )}
            </div>
        </div>
    );
}
