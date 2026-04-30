'use client';

import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import { MoreHorizontal, CheckCircle, Edit, Split, Trash2 } from 'lucide-react';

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
  return (
    <DropdownMenu>
      <DropdownMenuTrigger disabled={isLoading} className={`inline-flex items-center justify-center cursor-pointer p-0 h-8 w-8 hover:bg-gray-100 rounded ${isLoading ? 'opacity-50 cursor-not-allowed' : ''}`}>
        <MoreHorizontal className="h-4 w-4" />
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end">
        {status === 'pending' && onAccept && (
          <DropdownMenuItem
            onClick={() => onAccept(transactionId)}
            className="text-green-600"
          >
            <CheckCircle className="mr-2 h-4 w-4" />
            <span>Accept</span>
          </DropdownMenuItem>
        )}
        <DropdownMenuItem onClick={() => onEdit(transactionId)}>
          <Edit className="mr-2 h-4 w-4" />
          <span>Edit</span>
        </DropdownMenuItem>
        <DropdownMenuItem onClick={() => onSplit(transactionId)}>
          <Split className="mr-2 h-4 w-4" />
          <span>Split</span>
        </DropdownMenuItem>
        <DropdownMenuItem
          onClick={() => onDelete(transactionId)}
          className="text-red-600"
        >
          <Trash2 className="mr-2 h-4 w-4" />
          <span>Delete</span>
        </DropdownMenuItem>
      </DropdownMenuContent>
    </DropdownMenu>
  );
}
