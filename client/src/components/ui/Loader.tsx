import { Loader2 } from "lucide-react";

interface LoaderProps {
    text?: string;
    fullScreen?: boolean;
}

export default function Loader({ text = 'Loading data lineage...', fullScreen = true }: LoaderProps) {
    const containerClasses = fullScreen 
        ? "absolute inset-0 flex flex-col items-center justify-center bg-gray-50/80 backdrop-blur-sm z-50"
        : "flex flex-col items-center justify-center p-8";

    return (
        <div className={containerClasses}>
            <div className="relative flex items-center justify-center">
                {/* Outer glowing ring */}
                <div className="absolute h-20 w-20 rounded-full border-4 border-transparent border-t-indigo-500 border-b-indigo-500 animate-[spin_2s_linear_infinite] opacity-80"></div>
                {/* Inner contrasting ring */}
                <div className="absolute h-14 w-14 rounded-full border-4 border-transparent border-l-rose-500 border-r-rose-500 animate-[spin_1.5s_linear_infinite_reverse] opacity-80"></div>
                {/* Center static icon */}
                <Loader2 className="h-6 w-6 text-indigo-600 animate-pulse" />
            </div>
            {text && (
                <p className="mt-8 text-xs font-bold text-gray-500 uppercase tracking-widest animate-pulse">
                    {text}
                </p>
            )}
        </div>
    );
}
