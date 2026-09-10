import { NavLink } from 'react-router-dom';
import { Network, Route, Database, AlertTriangle, Layers } from 'lucide-react';

export default function Sidebar() {
    const navItems = [
        { name: 'Full Graph', path: '/', icon: Network },
        { name: 'Lineage Finder', path: '/finder', icon: Route },
        { name: 'Impact Analysis', path: '/impact', icon: AlertTriangle },
        { name: 'Components', path: '/components', icon: Layers },
    ];

    return (
        <aside className="group/sidebar w-16 hover:w-64 h-screen bg-white flex flex-col border-r border-gray-200 transition-all duration-300 overflow-hidden z-20 flex-shrink-0 relative shadow-sm">
            <div className="h-16 flex items-center px-4 border-b border-gray-100">
                <div className="p-1.5 bg-indigo-50 rounded-lg flex-shrink-0">
                    <Database className="w-5 h-5 text-indigo-600" />
                </div>
                <h1 className="text-xl font-bold tracking-tight text-gray-900 ml-3 opacity-0 group-hover/sidebar:opacity-100 transition-opacity duration-300 whitespace-nowrap">Lineage<span className="text-indigo-600">Finder</span></h1>
            </div>

            <nav className="flex-1 py-6 px-3 space-y-2">
                {navItems.map((item) => (
                    <NavLink
                        key={item.name}
                        to={item.path}
                        className={({ isActive }) =>
                            `flex items-center px-2.5 py-3 rounded-lg transition-all duration-200 group/nav ${isActive
                                ? 'bg-indigo-50 text-indigo-700 font-medium'
                                : 'text-gray-500 hover:bg-gray-50 hover:text-indigo-600'
                            }`
                        }
                    >
                        <item.icon className={`w-5 h-5 flex-shrink-0 transition-transform group-hover/nav:scale-110 ${window.location.pathname === item.path ? 'text-indigo-600' : 'text-gray-400 group-hover/nav:text-indigo-500'}`} />
                        <span className="ml-3 text-sm opacity-0 group-hover/sidebar:opacity-100 transition-opacity duration-300 whitespace-nowrap">
                            {item.name}
                        </span>
                    </NavLink>
                ))}
            </nav>
        </aside>
    );
}
