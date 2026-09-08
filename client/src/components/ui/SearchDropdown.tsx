import { useState, useEffect, useRef } from 'react';
import { searchAttributes } from '../../services/attributeService';
import { Search, Loader2 } from 'lucide-react';
import { useDebounce } from '../../hooks/useDebounce';

interface SearchDropdownProps {
    selectedId?: string | null;
    onSelect: (attributeId: string, attributeName: string) => void;
}

export default function SearchDropdown({ selectedId, onSelect }: SearchDropdownProps) {
    const [query, setQuery] = useState('');
    const [results, setResults] = useState<any[]>([]);
    const [isLoading, setIsLoading] = useState(false);
    const [isOpen, setIsOpen] = useState(false);
    const [page, setPage] = useState(1);
    const [hasMore, setHasMore] = useState(true);

    const [totalPages, setTotalPages] = useState(1);

    const dropdownRef = useRef<HTMLDivElement>(null);

    // Close on click outside
    useEffect(() => {
        const handleClickOutside = (event: MouseEvent) => {
            if (dropdownRef.current && !dropdownRef.current.contains(event.target as Node)) {
                setIsOpen(false);
            }
        };
        document.addEventListener('mousedown', handleClickOutside);
        return () => document.removeEventListener('mousedown', handleClickOutside);
    }, []);

    const fetchResults = async (searchQuery: string, targetPage: number) => {
        setIsLoading(true);
        try {
            const res = await searchAttributes(searchQuery, targetPage, 5);
            if (res.success) {
                setResults(res.data);
                setPage(targetPage);
                setHasMore(res.meta?.hasNextPage ?? (res.data.length === 5));
                setTotalPages(res.meta?.totalPages ?? 1);
            }
        } catch (error) {
            console.error("Search failed:", error);
        } finally {
            setIsLoading(false);
        }
    };

    const debouncedQuery = useDebounce(query, 300);

    // Fetch for new queries
    useEffect(() => {
        if (debouncedQuery.trim().length === 0) {
            setResults([]);
            setIsOpen(false);
            setPage(1);
            setTotalPages(1);
            return;
        }
        fetchResults(debouncedQuery, 1);
    }, [debouncedQuery]);

    const handlePageChange = (newPage: number) => {
        if (newPage < 1 || newPage > totalPages) return;
        fetchResults(query, newPage);
    };

    return (
        <div ref={dropdownRef} className="relative w-[400px]">
            <div className="relative">
                <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                    <Search className="h-4 w-4 text-gray-400" />
                </div>
                <input
                    type="text"
                    className="block w-full pl-10 pr-3 py-2 border border-gray-300 rounded-md leading-5 bg-gray-50 text-gray-900 placeholder-gray-400 focus:outline-none focus:bg-white focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500 sm:text-sm transition-colors"
                    placeholder="Search attributes (columns)..."
                    value={query}
                    onChange={(e) => {
                        setQuery(e.target.value);
                        if (e.target.value.trim().length > 0) setIsOpen(true);
                    }}
                    onFocus={() => { if (results.length > 0) setIsOpen(true); }}
                />
                {isLoading && (
                    <div className="absolute inset-y-0 right-0 pr-3 flex items-center">
                        <Loader2 className="h-4 w-4 text-indigo-500 animate-spin" />
                    </div>
                )}
            </div>

            {isOpen && (
                <div className="absolute z-50 mt-1 w-full bg-white border border-gray-200 rounded-md shadow-lg flex flex-col">
                    <div className="max-h-80 overflow-y-auto scrollbar-thin scrollbar-thumb-gray-300">
                        {results.length === 0 && !isLoading ? (
                            <div className="px-4 py-3 text-sm text-gray-500">No results found.</div>
                        ) : (
                            <ul className="py-1">
                                {results.map((attr, index) => {
                                    return (
                                        <li
                                            key={attr._id || index}
                                            onClick={() => {
                                                onSelect(attr._id, attr.name);
                                                setQuery(attr.name);
                                                setIsOpen(false);
                                            }}
                                            className={`px-4 py-2 cursor-pointer flex flex-col ${selectedId === attr._id ? 'bg-indigo-50 border-l-4 border-indigo-500' : 'hover:bg-gray-100'
                                                }`}
                                        >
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
                                        </li>
                                    );
                                })}
                            </ul>
                        )}
                    </div>

                    {/* Pagination Controls */}
                    {totalPages > 1 && results.length > 0 && (
                        <div className="flex justify-between items-center p-2 border-t border-gray-200 bg-gray-50 rounded-b-md">
                            <button
                                onClick={(e) => { e.preventDefault(); handlePageChange(page - 1); }}
                                disabled={page === 1 || isLoading}
                                className="cursor-pointer text-xs px-3 py-1.5 bg-white text-gray-700 rounded border border-gray-300 hover:bg-gray-100 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
                            >
                                Prev
                            </button>
                            <span className="text-xs text-gray-500 font-medium">Page <span className="text-gray-900">{page}</span> of <span className="text-gray-900">{totalPages}</span></span>
                            <button
                                onClick={(e) => { e.preventDefault(); handlePageChange(page + 1); }}
                                disabled={!hasMore || isLoading}
                                className="cursor-pointer text-xs px-3 py-1.5 bg-white text-gray-700 rounded border border-gray-300 hover:bg-gray-100 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
                            >
                                Next
                            </button>
                        </div>
                    )}
                </div>
            )}
        </div>
    );
}
