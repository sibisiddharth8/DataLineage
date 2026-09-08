import { Server } from 'lucide-react';

interface SystemGroupData {
    label: string;
    owner?: string;
    type?: string;
}

export default function SystemGroupNode({ data }: { data: SystemGroupData }) {
    const { label, owner, type } = data;

    return (
        <div className="relative w-full h-full bg-blue-50/50 border-2 border-blue-200 rounded-xl pointer-events-none">
            {/* Header / Label inside the group */}
            <div className="absolute -top-10 left-0 flex items-center gap-2 px-3 py-1.5 bg-white border border-blue-200 rounded-lg shadow-sm pointer-events-auto">
                <Server className="w-4 h-4 text-blue-600" />
                <div className="flex flex-col">
                    <div className="flex items-center gap-2">
                        <span className="text-xs font-bold text-gray-900">{label}</span>
                        {type && <span className="text-[9px] px-1.5 py-0.5 bg-blue-100 text-blue-700 rounded uppercase">{type}</span>}
                    </div>
                    {owner && <span className="text-[9px] text-gray-500">Owner: {owner}</span>}
                </div>
            </div>
        </div>
    );
}
