import { useState, useMemo } from 'react';
import { Database, Table as TableIcon, Server, CheckCircle2, Info } from 'lucide-react';
import ColumnDetailModal from './ColumnDetailModal';

interface LineageInfoModeProps {
    nodes: any[];
    edges: any[];
    paths?: any[][];
    totalPaths?: number;
    targetId: string | null;
}

export default function LineageInfoMode({ nodes, edges, paths = [], totalPaths = 0, targetId }: LineageInfoModeProps) {
    const [modalNodeId, setModalNodeId] = useState<string | null>(null);
    const test = 1;

    const { colMap, tableMap, systemMap, colToTableId, tableIdToSystemId, columns } = useMemo(() => {
        const columns = nodes.filter(n => n.labels.includes('Column'));
        const tables = nodes.filter(n => n.labels.includes('Table'));
        const systems = nodes.filter(n => n.labels.includes('System'));

        const colMap = new Map(columns.map(c => [c.id, c.properties]));
        const tableMap = new Map(tables.map(t => [t.id, t.properties]));
        const systemMap = new Map(systems.map(s => [s.id, s.properties]));

        const hasColumnEdges = edges.filter(e => e.type === 'HAS_COLUMN');
        const colToTableId = new Map(hasColumnEdges.map(e => [e.endNode, e.startNode]));

        const hasTableEdges = edges.filter(e => e.type === 'HAS_TABLE');
        const tableIdToSystemId = new Map(hasTableEdges.map(e => [e.endNode, e.startNode]));

        return { colMap, tableMap, systemMap, colToTableId, tableIdToSystemId, columns };
    }, [nodes, edges]);

    const targetInfo = useMemo(() => {
        const targetColNode = columns.find(c => c.id === targetId || c.properties.id === targetId);
        const targetProps = targetColNode?.properties;
        const targetTableId = targetColNode ? colToTableId.get(targetColNode.id) : null;
        const targetTable = targetTableId ? tableMap.get(targetTableId) : null;
        const targetSystemId = targetTableId ? tableIdToSystemId.get(targetTableId) : null;
        const targetSystem = targetSystemId ? systemMap.get(targetSystemId) : null;

        return { targetColNode, targetProps, targetTable, targetSystem };
    }, [columns, colToTableId, tableMap, tableIdToSystemId, systemMap, targetId]);

    const { targetColNode, targetProps, targetTable, targetSystem } = targetInfo;

    const pathSequences = useMemo(() => {
        return paths.map(path => {
            const sequence: { type: 'node' | 'edge', data: any, id: string }[] = [];
            if (!path || path.length === 0) return sequence;

            sequence.push({ type: 'node', data: colMap.get(path[0].startNode), id: path[0].startNode });

            path.forEach(edge => {
                sequence.push({ type: 'edge', data: edge.properties, id: edge.id });
                sequence.push({ type: 'node', data: colMap.get(edge.endNode), id: edge.endNode });
            });
            return sequence;
        });
    }, [paths, colMap]);

    // Resolve modal context
    const modalColumn = modalNodeId ? colMap.get(modalNodeId) ?? null : null;
    const modalTableId = modalNodeId ? colToTableId.get(modalNodeId) : null;
    const modalTable = modalTableId ? tableMap.get(modalTableId) ?? null : null;
    const modalSystemId = modalTableId ? tableIdToSystemId.get(modalTableId) : null;
    const modalSystem = modalSystemId ? systemMap.get(modalSystemId) ?? null : null;

    return (
        <div className="absolute inset-0 overflow-y-auto bg-gray-50/50 p-4">
            <div className="mx-auto space-y-8 pb-20">
                <ColumnDetailModal
                    isOpen={!!modalNodeId}
                    onClose={() => setModalNodeId(null)}
                    column={modalColumn}
                    table={modalTable}
                    system={modalSystem}
                />

                {/* Target Attribute Summary */}
                {targetProps && (
                    <section className="bg-white p-6 rounded-xl border border-indigo-100 shadow-sm relative overflow-hidden">
                        <div className="absolute top-0 left-0 w-1 h-full bg-indigo-500"></div>
                        <div className="flex items-start justify-between">
                            <div>
                                <h2 className="text-sm font-bold text-indigo-500 tracking-wider uppercase mb-1 flex items-center gap-2">
                                    <CheckCircle2 className="w-4 h-4" /> Selected Target
                                </h2>
                                <h1 className="text-2xl font-extrabold text-gray-900">{targetProps.name}</h1>
                                <p className="text-xs font-mono text-gray-500 mt-1">{targetProps.id}</p>
                                <p className="text-sm text-gray-600 mt-3 max-w-3xl leading-relaxed">{targetProps.description}</p>
                            </div>
                            {targetProps.isPrimaryKey && (
                                <span className="bg-amber-100 text-amber-700 px-3 py-1 rounded font-bold uppercase text-xs">Primary Key</span>
                            )}
                        </div>
                        <div className="flex flex-wrap gap-6 mt-6 pt-4 border-t border-gray-100">
                            <div className="flex items-center gap-2 text-sm">
                                <Database className="w-4 h-4 text-gray-400" />
                                <span className="font-medium text-gray-700">{targetProps.dataType}</span>
                            </div>
                            {targetTable && (
                                <div className="flex items-center gap-2 text-sm">
                                    <TableIcon className="w-4 h-4 text-blue-400" />
                                    <span className="font-medium text-gray-700">Table: {targetTable.name}</span>
                                </div>
                            )}
                            {targetSystem && (
                                <div className="flex items-center gap-2 text-sm">
                                    <Server className="w-4 h-4 text-purple-400" />
                                    <span className="font-medium text-gray-700">System: {targetSystem.name}</span>
                                </div>
                            )}
                        </div>
                    </section>
                )}

                {/* Flow List */}
                <section>
                    <h2 className="text-xl font-bold text-gray-900 border-b border-gray-300 pb-2 mb-4">Unique Lineage Paths ({totalPaths || paths.length})</h2>

                    {paths.length < totalPaths && (
                        <div className="bg-blue-50 border border-blue-200 text-blue-700 p-4 rounded-lg text-sm mb-6 flex items-start gap-3 shadow-sm">
                            <Info className="w-5 h-5 shrink-0 text-blue-500 mt-0.5" />
                            <div>
                                <p className="font-bold mb-0.5">Showing {paths.length} of {totalPaths} unique data flow routes</p>
                                <p className="text-blue-600/90 text-xs">This attribute has highly complex fan-out/fan-in relationships. Results are capped to prevent visual overload and performance issues.</p>
                            </div>
                        </div>
                    )}

                    {pathSequences.length === 0 ? (
                        <p className="text-gray-500 bg-white p-6 rounded-lg border border-gray-200">No extended data flows found for this attribute.</p>
                    ) : (
                        <div className="space-y-6">
                            {pathSequences.map((sequence, pathIdx) => {
                                return (
                                    <div key={pathIdx} className="bg-white rounded-xl p-5 border border-gray-200 shadow-sm transition-shadow hover:shadow-md overflow-hidden">
                                        <div className="text-xs font-bold text-gray-400 uppercase tracking-widest mb-4">Lineage {pathIdx + 1}</div>
                                        <div className="flex items-start gap-3 overflow-x-auto pb-4 pt-2 px-2 scrollbar-thin scrollbar-thumb-gray-200">
                                            {sequence.map((item, i) => {
                                                if (item.type === 'node') {
                                                    if (!item.data) return null;
                                                    const isTarget = item.id === targetColNode?.id;

                                                    const tblId = colToTableId.get(item.id);
                                                    const tbl = tblId ? tableMap.get(tblId) : null;
                                                    const sysId = tblId ? tableIdToSystemId.get(tblId) : null;
                                                    const sys = sysId ? systemMap.get(sysId) : null;

                                                    return (
                                                        <div
                                                            key={i}
                                                            onClick={() => setModalNodeId(item.id)}
                                                            className={`flex flex-col shrink-0 w-48 rounded-lg p-3 cursor-pointer transition-all ${isTarget ? 'bg-indigo-50 border-2 border-indigo-300 shadow-sm hover:border-indigo-400' : 'bg-white border border-gray-200 shadow-sm hover:border-indigo-300 hover:shadow'
                                                                }`}
                                                        >
                                                            <div className="font-bold text-gray-900 truncate" title={item.data.name}>{item.data.name}</div>
                                                            <div className="text-[10px] text-gray-400 font-mono truncate mt-0.5" title={item.data.id}>{item.data.id}</div>
                                                            <div className="flex flex-col gap-1.5 mt-3 text-[10px] uppercase font-bold text-gray-500">
                                                                {sys && <span className="truncate flex items-center gap-1.5 text-purple-700 bg-purple-50/50 border border-purple-100 px-1.5 py-1 rounded" title={sys.name}><Server className="w-3 h-3 shrink-0" /> {sys.name}</span>}
                                                                {tbl && <span className="truncate flex items-center gap-1.5 text-blue-700 bg-blue-50/50 border border-blue-100 px-1.5 py-1 rounded" title={tbl.name}><TableIcon className="w-3 h-3 shrink-0" /> {tbl.name}</span>}
                                                                <span className="truncate flex items-center gap-1.5 text-gray-600 bg-gray-50 border border-gray-100 px-1.5 py-1 rounded" title={item.data.dataType}><Database className="w-3 h-3 shrink-0" /> {item.data.dataType}</span>
                                                            </div>
                                                        </div>
                                                    );
                                                } else {
                                                    // Edge
                                                    return (
                                                        <div key={i} className="flex flex-col items-center justify-start shrink-0 min-w-[80px] pt-6">
                                                            <div className="w-full flex items-center">
                                                                <div className="h-[2px] bg-indigo-200 w-full relative">
                                                                    <div className="absolute right-0 top-1/2 -translate-y-1/2 w-0 h-0 border-y-4 border-y-transparent border-l-[6px] border-l-indigo-400"></div>
                                                                </div>
                                                            </div>
                                                            <div className="flex flex-col items-center mt-3 text-center">
                                                                <span className="text-[9px] uppercase font-bold text-gray-400 tracking-wider">Via {item.data.method || 'System'}</span>
                                                                {item.data.transformation && (
                                                                    <span className="text-[10px] text-gray-600 font-medium bg-amber-50 px-2 py-0.5 rounded border border-amber-100 mt-1.5 w-max max-w-[100px] truncate" title={item.data.transformation}>
                                                                        {item.data.transformation}
                                                                    </span>
                                                                )}
                                                            </div>
                                                        </div>
                                                    );
                                                }
                                            })}
                                        </div>
                                    </div>
                                )
                            })}
                        </div>
                    )}
                </section>
            </div>
        </div>
    );
}
