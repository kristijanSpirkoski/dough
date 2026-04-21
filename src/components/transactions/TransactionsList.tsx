'use client';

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
  onEdit: (id: string) => void;
  onDelete: (id: string) => void;
}

export default function TransactionsList({
  transactions,
  loading,
  onEdit,
  onDelete,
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
            <th className="px-6 py-3 text-left text-sm font-semibold text-gray-700">
              Status
            </th>
            <th className="px-6 py-3 text-left text-sm font-semibold text-gray-700">
              Actions
            </th>
          </tr>
        </thead>
        <tbody className="divide-y">
          {transactions.map((transaction) => (
            <tr key={transaction.id} className="hover:bg-gray-50">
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
              <td className="px-6 py-4 text-sm">
                <span
                  className={`px-2 py-1 rounded text-xs font-medium ${
                    transaction.status === 'categorized'
                      ? 'bg-green-100 text-green-800'
                      : 'bg-yellow-100 text-yellow-800'
                  }`}
                >
                  {transaction.status}
                </span>
              </td>
              <td className="px-6 py-4 text-sm">
                <button
                  onClick={() => onEdit(transaction.id)}
                  className="text-blue-600 hover:text-blue-800 mr-4"
                >
                  Edit
                </button>
                <button
                  onClick={() => onDelete(transaction.id)}
                  className="text-red-600 hover:text-red-800"
                >
                  Delete
                </button>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
