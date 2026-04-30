'use client';

import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table';
import ActionMenu from './ActionMenu';
import { Plus } from 'lucide-react';

interface Transaction {
  id: string;
  date: string;
  description: string;
  amount: string | number;
  merchant?: string;
  status: 'pending' | 'categorized';
  category: { name: string };
  subcategory: { name: string };
}

interface TransactionsListProps {
  transactions: Transaction[];
  loading: boolean;
  actionLoadingId?: string | null;
  onEdit: (id: string) => void;
  onDelete: (id: string) => void;
  onSplit: (id: string) => void;
  onAccept?: (id: string) => void;
  onAdd?: () => void;
}

export default function TransactionsList({
  transactions,
  loading,
  actionLoadingId,
  onEdit,
  onDelete,
  onSplit,
  onAccept,
  onAdd,
}: TransactionsListProps) {
  if (loading) {
    return <div className="text-center py-8">Loading...</div>;
  }

  if (transactions.length === 0) {
    return (
      <div className="text-center py-8 text-gray-500">
        No transactions found
      </div>
    );
  }

  return (
    <div className="rounded-lg border">
      <Table>
        <TableHeader>
          <TableRow>
            <TableHead>Date</TableHead>
            <TableHead>Description</TableHead>
            <TableHead>Amount</TableHead>
            <TableHead>Category</TableHead>
            <TableHead className="w-12 text-right pr-4">
              {onAdd && (
                <button
                  onClick={onAdd}
                  className="text-gray-400 hover:text-gray-600 transition"
                >
                  <Plus className="h-5 w-5" />
                </button>
              )}
            </TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {transactions.map((transaction) => (
            <TableRow key={transaction.id}>
              <TableCell className="font-medium">
                {new Date(transaction.date).toLocaleDateString()}
              </TableCell>
              <TableCell>
                {transaction.merchant || '—'}
              </TableCell>
              <TableCell className="font-medium">
                {(() => {
                  const amount = parseFloat(transaction.amount.toString());
                  const isIncome = amount > 0;
                  return (
                    <span className={isIncome ? 'text-green-600' : ''}>
                      {isIncome ? '+' : ''}{Math.abs(amount).toFixed(2)}
                    </span>
                  );
                })()}
              </TableCell>
              <TableCell>
                <div>{transaction.category.name}</div>
                <div className="text-xs text-gray-500">
                  {transaction.subcategory.name}
                </div>
              </TableCell>
              <TableCell className="text-right">
                <ActionMenu
                  transactionId={transaction.id}
                  status={transaction.status}
                  isLoading={actionLoadingId === transaction.id}
                  onEdit={onEdit}
                  onDelete={onDelete}
                  onSplit={onSplit}
                  onAccept={onAccept}
                />
              </TableCell>
            </TableRow>
          ))}
        </TableBody>
      </Table>
    </div>
  );
}
