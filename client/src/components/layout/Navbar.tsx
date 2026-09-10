import { Bell, UserCircle } from 'lucide-react';

export default function Navbar() {
    return (
        <nav className="h-16 bg-white border-b border-gray-200 px-6 flex items-center justify-end shadow-sm z-10">
            <div className='mr-8 font-bold text-gray-800 text-md'>
                Welcome, Admin
            </div>

            <div className="flex items-center space-x-3 text-gray-500">
                <button className="cursor-pointer p-2 text-gray-400 hover:text-indigo-600 hover:bg-indigo-50 rounded-full transition-colors">
                    <Bell className="w-5 h-5" />
                </button>
                <div className="w-px h-5 bg-gray-200 mx-1"></div>
                <button className="cursor-pointer flex items-center justify-center w-8 h-8 rounded-full bg-indigo-100 text-indigo-700 hover:bg-indigo-200 transition-colors ml-2">
                    <UserCircle className="w-6 h-6" />
                </button>
            </div>
        </nav>
    );
}
