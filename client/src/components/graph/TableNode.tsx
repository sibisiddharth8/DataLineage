import { Handle, Position } from '@xyflow/react';
import { LayoutTemplate, Key } from 'lucide-react';

interface ColumnData {
    id: string | number;
    name: string;
    dataType?: string;
    isPrimaryKey?: boolean;
    isTarget?: boolean;
}

interface TableNodeData {
    label: string;
    schema: string;
    columns: ColumnData[];
}

export default function TableNode({ data }: { data: TableNodeData }) {
    const { label, schema, columns } = data;

    return (
        <div className="bg-white border border-indigo-200 rounded-lg shadow-md min-w-[220px] max-w-[280px]">
            {/* Table Header */}
            <div className="bg-indigo-50 px-3 py-2 border-b border-indigo-100 flex items-center gap-2 rounded-t-lg">
                <LayoutTemplate className="w-4 h-4 text-indigo-500" />
                <div className="flex flex-col">
                    <span className="text-[9px] text-indigo-400 font-bold uppercase tracking-wider">{schema}</span>
                    <span className="text-sm font-bold text-gray-900 truncate">{label}</span>
                </div>
            </div>

            {/* Table Columns */}
            <div className="flex flex-col py-1">
                {columns?.map((col) => (
                    <div key={col.id} className={`relative flex justify-between items-center px-3 py-1 transition-colors group ${col.isTarget ? 'bg-green-100 hover:bg-green-200 border-y border-green-300' : 'hover:bg-gray-50'}`}>
                        {/* Target Handle (Incoming) */}
                        <Handle
                            type="target"
                            position={Position.Left}
                            id={col.id.toString()}
                            className="w-2 h-2 !bg-indigo-400 !border-0 -ml-[14px]"
                        />

                        <div className="flex items-center gap-2 w-full overflow-hidden">
                            {col.isPrimaryKey ? (
                                <Key className="w-3 h-3 text-amber-500 flex-shrink-0" />
                            ) : (
                                <div className="w-3 h-3 flex-shrink-0" />
                            )}
                            <span className="text-[11px] text-gray-700 font-medium truncate">{col.name}</span>
                            <span className="text-[9px] text-gray-400 ml-auto uppercase flex-shrink-0">{col.dataType}</span>
                        </div>

                        {/* Source Handle (Outgoing) */}
                        <Handle
                            type="source"
                            position={Position.Right}
                            id={col.id.toString()}
                            className="w-2 h-2 !bg-indigo-400 !border-0 -mr-[14px]"
                        />
                    </div>
                ))}
            </div>
        </div>
    );
}
