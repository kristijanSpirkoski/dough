'use client';

import { useRef, useEffect, useState } from 'react';

interface ActionMenuProps {
  transactionId: string;
  status: 'pending' | 'categorized';
  isLoading: boolean;
  onEdit: (id: string) => void;
  onDelete: (id: string) => void;
  onSplit: (id: string) => void;
  onAccept?: (id: string) => void;
}

export default function ActionMenu({
  transactionId,
  status,
  isLoading,
  onEdit,
  onDelete,
  onSplit,
  onAccept,
}: ActionMenuProps) {
  const [isOpen, setIsOpen] = useState(false);
  const menuRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    function handleClickOutside(event: MouseEvent) {
      if (menuRef.current && !menuRef.current.contains(event.target as Node)) {
        setIsOpen(false);
      }
    }

    if (isOpen) {
      document.addEventListener('mousedown', handleClickOutside);
      return () => document.removeEventListener('mousedown', handleClickOutside);
    }
  }, [isOpen]);

  const handleAction = (callback: (id: string) => void) => {
    callback(transactionId);
    setIsOpen(false);
  };

  return (
    <div className="relative" ref={menuRef}>
      <button
        onClick={() => setIsOpen(!isOpen)}
        disabled={isLoading}
        className={`p-1 ${
          isLoading
            ? 'text-gray-400 cursor-not-allowed'
            : 'text-gray-600 hover:text-gray-900'
        }`}
        title="Actions"
      >
        ⋮
      </button>

      {isOpen && !isLoading && (
        <div className="absolute right-0 mt-2 w-48 bg-white rounded-lg shadow-lg border border-gray-200 z-10">
          {status === 'pending' && onAccept && (
            <button
              onClick={() => handleAction(onAccept!)}
              className="w-full text-left px-4 py-2 hover:bg-gray-50 first:rounded-t-lg text-sm text-green-600 hover:text-green-800 font-medium"
            >
              ✓ Accept
            </button>
          )}
          <button
            onClick={() => handleAction(onEdit)}
            className={`w-full text-left px-4 py-2 hover:bg-gray-50 text-sm text-blue-600 hover:text-blue-800 font-medium ${
              status === 'pending' ? '' : 'first:rounded-t-lg'
            }`}
          >
            Edit
          </button>
          <button
            onClick={() => handleAction(onSplit)}
            className="w-full text-left px-4 py-2 hover:bg-gray-50 text-sm text-purple-600 hover:text-purple-800"
          >
            Split
          </button>
          <button
            onClick={() => handleAction(onDelete)}
            className="w-full text-left px-4 py-2 hover:bg-gray-50 last:rounded-b-lg text-sm text-red-600 hover:text-red-800"
          >
            Delete
          </button>
        </div>
      )}
    </div>
  );
}
