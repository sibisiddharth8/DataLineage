import { useEffect } from 'react';
import { createPortal } from 'react-dom';
import { X } from 'lucide-react';

interface ModalProps {
    isOpen: boolean;
    onClose: () => void;
    children: React.ReactNode;
    /** Optional title rendered in a styled header with a close button */
    title?: React.ReactNode;
    /** Optional extra element(s) rendered inline with the title (e.g. badges) */
    titleExtra?: React.ReactNode;
    /** Optional footer content rendered in a styled footer bar */
    footer?: React.ReactNode;
    /** Max width class. Defaults to 'max-w-lg' */
    maxWidth?: string;
}

export default function Modal({ isOpen, onClose, children, title, titleExtra, footer, maxWidth = 'max-w-lg' }: ModalProps) {
    useEffect(() => {
        const handleKeyDown = (e: KeyboardEvent) => {
            if (e.key === 'Escape') {
                onClose();
            }
        };

        if (isOpen) {
            document.addEventListener('keydown', handleKeyDown);
            document.body.style.overflow = 'hidden';
        }

        return () => {
            document.removeEventListener('keydown', handleKeyDown);
            document.body.style.overflow = 'unset';
        };
    }, [isOpen, onClose]);

    if (!isOpen) return null;

    return createPortal(
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 sm:p-6">
            {/* Backdrop */}
            <div
                className="fixed inset-0 bg-black/50 backdrop-blur-sm transition-opacity"
                onClick={onClose}
                aria-hidden="true"
            />

            {/* Modal Content container */}
            <div className={`relative z-10 w-full ${maxWidth}`}>
                <div className="bg-white rounded-xl shadow-2xl flex flex-col max-h-[90vh] animate-in fade-in zoom-in-95 duration-200">
                    {/* Header — rendered when title is provided */}
                    {title !== undefined && (
                        <div className="p-5 border-b border-gray-100 flex justify-between items-center bg-gray-50 rounded-t-xl">
                            <h2 className="text-lg font-bold text-gray-900 flex items-center gap-2">
                                {title}
                                {titleExtra}
                            </h2>
                            <button
                                onClick={onClose}
                                className="cursor-pointer text-gray-400 hover:text-gray-700 p-1 rounded-full hover:bg-gray-200 transition-colors"
                                aria-label="Close"
                            >
                                <X className="w-5 h-5" />
                            </button>
                        </div>
                    )}

                    {/* Body */}
                    <div className="overflow-y-auto flex-1 scrollbar-thin scrollbar-thumb-gray-200">
                        {children}
                    </div>

                    {/* Footer — rendered when footer is provided */}
                    {footer !== undefined && (
                        <div className="p-4 border-t border-gray-100 bg-gray-50 rounded-b-xl flex justify-end gap-3">
                            {footer}
                        </div>
                    )}
                </div>
            </div>
        </div>,
        document.body
    );
}
