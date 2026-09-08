import { Database, Table as TableIcon, Server } from 'lucide-react';
import Modal from '../ui/Modal';

interface ColumnDetailModalProps {
    isOpen: boolean;
    onClose: () => void;
    column: Record<string, any> | null;
    table: Record<string, any> | null;
    system: Record<string, any> | null;
}

export default function ColumnDetailModal({ isOpen, onClose, column, table, system }: ColumnDetailModalProps) {
    if (!column) return null;

    return (
        <Modal
            isOpen={isOpen}
            onClose={onClose}
            title={column.name}
            titleExtra={
                column.isPrimaryKey && (
                    <span className="text-[10px] bg-amber-100 text-amber-700 px-1.5 py-0.5 rounded font-bold uppercase shrink-0">PK</span>
                )
            }
        // footer={
        //     <button onClick={onClose} className="cursor-pointer px-5 py-2 bg-indigo-600 text-white text-sm font-medium rounded-lg hover:bg-indigo-700 transition-colors shadow-sm">
        //         Close
        //     </button>
        // }
        >
            <div className="p-5 flex flex-col gap-5">
                <div>
                    <h3 className="text-[10px] font-bold text-gray-400 uppercase tracking-widest mb-1.5">Actual Attribute Name</h3>
                    <p className="text-xs font-mono text-gray-600 bg-gray-100 px-2 py-1 rounded w-max border border-gray-200">{column.id}</p>
                </div>

                <div>
                    <h3 className="text-[10px] font-bold text-gray-400 uppercase tracking-widest mb-1.5">Description</h3>
                    <div className="text-sm text-gray-700 leading-relaxed bg-indigo-50/50 p-4 rounded-lg border border-indigo-100/50">
                        {column.description || <span className="italic text-gray-500">No description available.</span>}
                    </div>
                </div>

                <div className="grid grid-cols-2 gap-4">
                    <div className="bg-gray-50 p-3.5 rounded-lg border border-gray-100 flex flex-col">
                        <h3 className="text-[10px] font-bold text-gray-400 uppercase tracking-widest mb-1 flex items-center gap-1.5"><Database className="w-3 h-3" /> Data Type</h3>
                        <p className="text-sm font-semibold text-gray-800 mt-1">{column.dataType}</p>
                    </div>
                    <div className="bg-blue-50/30 p-3.5 rounded-lg border border-blue-100/50 flex flex-col">
                        <h3 className="text-[10px] font-bold text-blue-400 uppercase tracking-widest mb-1 flex items-center gap-1.5"><TableIcon className="w-3 h-3" /> Table</h3>
                        <p className="text-sm font-semibold text-blue-900 mt-1">{table ? table.name : 'Unknown'}</p>
                    </div>
                    <div className="bg-purple-50/30 p-3.5 rounded-lg border border-purple-100/50 col-span-2 flex flex-col">
                        <h3 className="text-[10px] font-bold text-purple-400 uppercase tracking-widest mb-1 flex items-center gap-1.5"><Server className="w-3 h-3" /> System</h3>
                        <p className="text-sm font-semibold text-purple-900 mt-1">{system ? system.name : 'Unknown'}</p>
                    </div>
                </div>
            </div>
        </Modal>
    );
}
