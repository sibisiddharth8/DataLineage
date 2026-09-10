import { useState } from 'react';
import { ReactFlowProvider } from '@xyflow/react';
import Loader from '../components/ui/Loader';
import Modal from '../components/ui/Modal';
import SearchDropdown from '../components/ui/SearchDropdown';
import TableNode from '../components/graph/TableNode';
import SystemGroupNode from '../components/graph/SystemGroupNode';

export default function ComponentsPage() {
    const [isModalOpen, setIsModalOpen] = useState(false);
    const [searchVal, setSearchVal] = useState<string | null>(null);

    const dummyTableData = {
        label: 'Users',
        schema: 'public',
        columns: [
            { id: '1', name: 'id', dataType: 'UUID', isPrimaryKey: true },
            { id: '2', name: 'email', dataType: 'VARCHAR' },
            { id: '3', name: 'created_at', dataType: 'TIMESTAMP', isTarget: true }
        ]
    };

    const dummySystemData = {
        label: 'Data Warehouse',
        type: 'snowflake'
    };

    return (
        <div className="p-8 h-full overflow-auto bg-gray-50 flex flex-col gap-12 pb-32">
            <div>
                <h1 className="text-3xl font-bold text-gray-900 mb-2">Components Showcase</h1>
                <p className="text-gray-500">A showcase of all custom components used in the application.</p>
            </div>

            <section className="bg-white p-6 rounded-xl shadow-sm border border-gray-200">
                <h2 className="text-xl font-bold text-gray-800 mb-6 border-b border-gray-100 pb-2">UI Components</h2>
                
                <div className="flex flex-col gap-12">
                    {/* Loader */}
                    <div>
                        <h3 className="text-sm font-semibold text-gray-500 uppercase tracking-wider mb-4">Loader</h3>
                        <div className="border border-gray-100 rounded-lg p-8 bg-gray-50 flex justify-center items-center relative overflow-hidden h-64">
                            <Loader fullScreen={false} text="Loading component..." />
                        </div>
                    </div>

                    {/* Modal */}
                    <div>
                        <h3 className="text-sm font-semibold text-gray-500 uppercase tracking-wider mb-4">Modal</h3>
                        <div className="border border-gray-100 rounded-lg p-8 bg-gray-50 flex justify-center items-center">
                            <button 
                                onClick={() => setIsModalOpen(true)}
                                className="cursor-pointer px-4 py-2 bg-indigo-600 text-white rounded-lg hover:bg-indigo-700 transition-colors font-medium shadow-sm"
                            >
                                Open Modal
                            </button>
                        </div>
                        <Modal 
                            isOpen={isModalOpen} 
                            onClose={() => setIsModalOpen(false)}
                            title="Example Modal"
                            footer={
                                <button 
                                    onClick={() => setIsModalOpen(false)}
                                    className="cursor-pointer px-4 py-2 bg-gray-900 text-white rounded-lg hover:bg-gray-800 transition-colors"
                                >
                                    Close
                                </button>
                            }
                        >
                            <div className="p-6">
                                <p className="text-gray-600">This is a showcase of the Modal component. It supports custom headers, footers, and content.</p>
                            </div>
                        </Modal>
                    </div>

                    {/* SearchDropdown */}
                    <div>
                        <h3 className="text-sm font-semibold text-gray-500 uppercase tracking-wider mb-4">Search Dropdown</h3>
                        <div className="border border-gray-100 rounded-lg p-8 bg-gray-50 min-h-[300px]">
                            <p className="text-sm text-gray-500 mb-4">Selected ID: <span className="font-mono bg-gray-200 px-1 rounded">{searchVal || 'None'}</span></p>
                            <SearchDropdown 
                                selectedId={searchVal}
                                onSelect={(item: any) => setSearchVal(item.id)}
                                fetchData={async (query) => {
                                    return {
                                        data: [{ id: 'test-1', name: query + ' Result 1' }, { id: 'test-2', name: query + ' Result 2' }],
                                        meta: { hasNextPage: false, totalPages: 1 }
                                    };
                                }}
                                renderItem={(item: any) => (
                                    <div className="flex items-center justify-between">
                                        <span className="text-sm font-medium text-gray-900">{item.name}</span>
                                    </div>
                                )}
                                getItemId={(item: any) => item.id}
                                getItemName={(item: any) => item.name}
                                placeholder="Search generic items..."
                            />
                        </div>
                    </div>
                </div>
            </section>

            <section className="bg-white p-6 rounded-xl shadow-sm border border-gray-200">
                <h2 className="text-xl font-bold text-gray-800 mb-6 border-b border-gray-100 pb-2">Graph Nodes</h2>
                
                <div className="flex flex-col gap-12">
                    {/* Table Node */}
                    <div>
                        <h3 className="text-sm font-semibold text-gray-500 uppercase tracking-wider mb-4">Table Node</h3>
                        <div className="border border-gray-100 rounded-lg p-8 bg-gray-50 flex justify-center items-center bg-dots">
                            <ReactFlowProvider>
                                <TableNode data={dummyTableData} />
                            </ReactFlowProvider>
                        </div>
                    </div>

                    {/* System Group Node */}
                    <div>
                        <h3 className="text-sm font-semibold text-gray-500 uppercase tracking-wider mb-4">System Group Node</h3>
                        <div className="border border-gray-100 rounded-lg p-8 bg-gray-50 flex justify-center items-center bg-dots">
                            <ReactFlowProvider>
                                <SystemGroupNode data={dummySystemData} />
                            </ReactFlowProvider>
                        </div>
                    </div>
                </div>
            </section>
        </div>
    );
}
