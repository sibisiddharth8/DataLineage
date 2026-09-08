import { Outlet } from 'react-router-dom';
import Sidebar from './Sidebar';
import Navbar from './Navbar';

export default function AppLayout() {
    return (
        <div className="flex h-screen w-screen overflow-hidden bg-gray-50 font-sans">
            <Sidebar />
            <div className="flex-1 flex flex-col h-full overflow-hidden">
                <Navbar />
                <main className="flex-1 overflow-auto">
                    <div className="h-full bg-gray-100 border border-gray-200 shadow-sm overflow-hidden relative">
                        {/* This is where the page content (React Flow) will get injected */}
                        <Outlet />
                    </div>
                </main>
            </div>
        </div>
    );
}
