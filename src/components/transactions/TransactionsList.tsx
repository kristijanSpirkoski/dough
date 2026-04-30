'use client';

import ActionMenu from './ActionMenu';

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
}

export default function TransactionsList({
  transactions,
  loading,
  actionLoadingId,
  onEdit,
  onDelete,
  onSplit,
  onAccept,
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
    <div className="bg-white rounded-lg shadow overflow-hidden">
      <table className="w-full">
        <thead className="bg-gray-100 border-b">
          <tr>
            <th className="px-6 py-3 text-left text-sm font-semibold text-gray-700">
              Date
            </th>
            <th className="px-6 py-3 text-left text-sm font-semibold text-gray-700">
              Description
            </th>
            <th className="px-6 py-3 text-left text-sm font-semibold text-gray-700">
              Amount
            </th>
            <th className="px-6 py-3 text-left text-sm font-semibold text-gray-700">
              Category
            </th>
            <th className="px-2 py-3 text-center text-sm font-semibold text-gray-700">
            </th>
          </tr>
        </thead>
        <tbody className="divide-y">
          {transactions.map((transaction) => (
            <tr
              key={transaction.id}
              className="hover:bg-gray-50"
            >
              <td className="px-6 py-4 text-sm text-gray-900">
                {new Date(transaction.date).toLocaleDateString()}
              </td>
              <td className="px-6 py-4 text-sm text-gray-900">
                <div>{transaction.description}</div>
                {transaction.merchant && (
                  <div className="text-xs text-gray-500">{transaction.merchant}</div>
                )}
              </td>
              <td className="px-6 py-4 text-sm font-medium text-gray-900">
                £{parseFloat(transaction.amount.toString()).toFixed(2)}
              </td>
              <td className="px-6 py-4 text-sm text-gray-900">
                <div>{transaction.category.name}</div>
                <div className="text-xs text-gray-500">
                  {transaction.subcategory.name}
                </div>
              </td>
              <td className="px-2 py-4 text-center">
                <ActionMenu
                  transactionId={transaction.id}
                  status={transaction.status}
                  isLoading={actionLoadingId === transaction.id}
                  onEdit={onEdit}
                  onDelete={onDelete}
                  onSplit={onSplit}
                  onAccept={onAccept}
                />
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
