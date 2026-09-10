import { useState, useEffect, useMemo } from 'react';
import { Network, LayoutTemplate, AlignLeft } from "lucide-react";
import SearchDropdown from '../components/ui/SearchDropdown';
import Loader from '../components/ui/Loader';
import LineageInfoMode from '../components/lineage/LineageInfoMode';
import { searchAttributes } from '../services/attributeService';
import { getAttributeLineage } from '../services/lineageService';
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

export default function LineageFinderPage() {
    const [targetId, setTargetId] = useState<string | null>(null);
    const [inputDepth, setInputDepth] = useState(3);
    const depth = useDebounce(inputDepth, 300);
    const [direction, setDirection] = useState('both');
    const [viewMode, setViewMode] = useState<'graph' | 'info'>('graph');

    const [nodes, setNodes, onNodesChange] = useNodesState<any>([]);
    const [edges, setEdges, onEdgesChange] = useEdgesState<any>([]);
    const [rawNodes, setRawNodes] = useState<any[]>([]);
    const [rawEdges, setRawEdges] = useState<any[]>([]);
    const [rawPaths, setRawPaths] = useState<any[][]>([]);
    const [totalPaths, setTotalPaths] = useState<number>(0);
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState<string | null>(null);

    const nodeTypes = useMemo(() => ({ table: TableNode, system: SystemGroupNode }), []);

    useEffect(() => {
        const loadLineage = async () => {
            if (!targetId) return;
            setLoading(true);
            setError(null);
            try {
                const json = await getAttributeLineage(targetId, depth, direction, viewMode);

                if (json.success && json.data) {
                    setRawNodes(json.data.nodes);
                    setRawEdges(json.data.edges);
                    setRawPaths(json.data.paths || []);
                    setTotalPaths(json.data.totalPaths || (json.data.paths ? json.data.paths.length : 0));
                    const { nodes: rfNodes, edges: rfEdges } = await buildFlowGraph(json.data.nodes, json.data.edges, 'default', targetId);
                    setNodes(rfNodes);
                    setEdges(rfEdges);
                } else {
                    throw new Error('Invalid response structure');
                }
            } catch (err: any) {
                setError(err.message || 'Failed to load targeted lineage.');
                setNodes([]);
                setEdges([]);
                setRawNodes([]);
                setRawEdges([]);
                setRawPaths([]);
                setTotalPaths(0);
            } finally {
                setLoading(false);
            }
        };

        loadLineage();
    }, [targetId, depth, direction, viewMode]);

    return (
        <div className="h-full flex flex-col bg-gray-50">
            {/* Top Toolbar */}
            <div className="relative bg-white border-b border-gray-200 p-4 flex items-center gap-6 shadow-sm z-10">

                <div className="flex-1 max-w-lg ">
                    <label htmlFor="search-dropdown" className="block text-[10px] font-bold text-gray-500 mb-1 uppercase tracking-wide">Select Attribute</label>
                    <SearchDropdown
                        selectedId={targetId}
                        onSelect={(item: any) => {
                            setTargetId(item._id);
                        }}
                        fetchData={(query, page) => searchAttributes(query, page, 5)}
                        renderItem={(attr: any) => (
                            <>
                                <div className="flex items-center justify-between">
                                    <span className="text-sm font-medium text-gray-900">{attr.name}</span>
                                    <div className="flex items-center gap-2">
                                        {attr.isPrimaryKey && (
                                            <span className="text-[10px] bg-amber-100 text-amber-700 px-1.5 py-0.5 rounded font-bold uppercase">PK</span>
                                        )}
                                        {attr.dataType && (
                                            <span className="text-[10px] text-gray-500 uppercase">{attr.dataType}</span>
                                        )}
                                    </div>
                                </div>
                                <div className="flex items-center gap-2 mt-1 truncate">
                                    <span className="text-xs text-gray-500">{attr.id}</span>
                                    {(attr.tableName || attr.systemName) && (
                                        <span className="text-xs text-gray-400">&bull;</span>
                                    )}
                                    {attr.systemName && (
                                        <span className="text-xs text-indigo-600 font-medium">{attr.systemName}</span>
                                    )}
                                    {attr.systemName && attr.tableName && (
                                        <span className="text-xs text-gray-400">/</span>
                                    )}
                                    {attr.tableName && (
                                        <span className="text-xs text-indigo-600 font-medium">{attr.tableName}</span>
                                    )}
                                </div>
                            </>
                        )}
                        getItemId={(item: any) => item._id}
                        getItemName={(item: any) => item.name}
                        placeholder="Search attributes (columns)..."
                    />
                </div>

                <div className="flex items-center gap-4 ml-auto">
                    <div className='flex flex-col'>
                        <label className='text-[10px] text-gray-500 uppercase font-bold mb-1'>View Mode</label>
                        <div className="flex bg-gray-100 p-1 rounded-md border border-gray-200">
                            <button
                                onClick={() => setViewMode('graph')}
                                className={`cursor-pointer flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium rounded transition-colors ${viewMode === 'graph' ? 'bg-white text-indigo-700 shadow-sm' : 'text-gray-500 hover:text-gray-700'
                                    }`}
                            >
                                <LayoutTemplate className="w-3.5 h-3.5" /> Graph
                            </button>
                            <button
                                onClick={() => setViewMode('info')}
                                className={`cursor-pointer flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium rounded transition-colors ${viewMode === 'info' ? 'bg-white text-indigo-700 shadow-sm' : 'text-gray-500 hover:text-gray-700'
                                    }`}
                            >
                                <AlignLeft className="w-3.5 h-3.5" /> Info
                            </button>
                        </div>
                    </div>

                    <div className="flex flex-col">
                        <label className="text-[10px] text-gray-500 uppercase font-bold mb-1">Direction</label>
                        <select
                            value={direction}
                            onChange={(e) => setDirection(e.target.value)}
                            className="bg-gray-50 border border-gray-300 text-sm text-gray-700 rounded px-3 py-1.5 focus:outline-none focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500 transition-colors"
                        >
                            <option value="both">Both (Upstream & Downstream)</option>
                            <option value="upstream">Upstream Only</option>
                            <option value="downstream">Downstream Only</option>
                        </select>
                    </div>

                    <div className="flex flex-col">
                        <label className="text-[10px] text-gray-500 uppercase font-bold mb-1">Depth</label>
                        <input
                            type="number"
                            min="1"
                            max="100"
                            value={inputDepth}
                            onChange={(e) => setInputDepth(Math.max(1, parseInt(e.target.value, 10) || 1))}
                            className="bg-gray-50 border border-gray-300 text-sm text-gray-700 rounded px-3 py-1.5 focus:outline-none focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500 w-24 transition-colors"
                        />
                    </div>
                </div>
            </div>

            {/* Canvas Area */}
            <div className="flex-1 relative bg-gray-50">
                {!targetId ? (
                    <div className="absolute inset-0 flex flex-col items-center justify-center text-gray-500">
                        <Network className="w-16 h-16 mb-4 text-gray-300" />
                        <h3 className="text-xl font-medium text-gray-600">No Attribute Selected</h3>
                        <p className="text-sm mt-2 max-w-md text-center text-gray-500">Search and select a column from the dropdown above to map its data flow lineage across the enterprise.</p>
                    </div>
                ) : loading ? (
                    <Loader text="Tracing data lineage..." />
                ) : error ? (
                    <div className="absolute inset-0 flex items-center justify-center text-red-500">
                        {error}
                    </div>
                ) : (
                    <>
                        {viewMode === 'info' ? (
                            <LineageInfoMode nodes={rawNodes} edges={rawEdges} paths={rawPaths} targetId={targetId} totalPaths={totalPaths} />
                        ) : (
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
                                        return '#818cf8';
                                    }}
                                    maskColor="rgba(249, 250, 251, 0.7)"
                                    className="bg-white border border-gray-200 rounded-lg overflow-hidden shadow-sm"
                                />
                            </ReactFlow>
                        )}
                    </>
                )}
            </div>
        </div>
    );
}
