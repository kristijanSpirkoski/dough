'use client';

import { useState } from 'react';

interface SplitFormProps {
  transaction: any;
  categories: any[];
  onSuccess: (data: { transactions: any[] }) => void;
  onCancel: () => void;
}

interface SplitPart {
  amount: string;
  description: string;
  categoryId: string;
  subcategoryId: string;
}

export default function SplitForm({
  transaction,
  categories,
  onSuccess,
  onCancel,
}: SplitFormProps) {
  const [parts, setParts] = useState<SplitPart[]>([
    {
      amount: (parseFloat(transaction.amount) / 2).toFixed(2),
      description: transaction.description,
      categoryId: transaction.categoryId,
      subcategoryId: transaction.subcategoryId,
    },
    {
      amount: (parseFloat(transaction.amount) / 2).toFixed(2),
      description: transaction.description,
      categoryId: transaction.categoryId,
      subcategoryId: transaction.subcategoryId,
    },
  ]);

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const originalAmount = parseFloat(transaction.amount);
  const totalAmount = parts.reduce((sum, part) => sum + parseFloat(part.amount || '0'), 0);
  const difference = Math.abs(totalAmount - originalAmount);
  const isValid = difference < 0.01 && parts.length >= 2;

  const handleAddPart = () => {
    setParts([
      ...parts,
      {
        amount: '0.00',
        description: transaction.description,
        categoryId: transaction.categoryId,
        subcategoryId: transaction.subcategoryId,
      },
    ]);
  };

  const handleRemovePart = (index: number) => {
    if (parts.length > 2) {
      setParts(parts.filter((_, i) => i !== index));
    }
  };

  const handlePartChange = (index: number, field: keyof SplitPart, value: string) => {
    const updated = [...parts];
    updated[index][field] = value;
    setParts(updated);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!isValid) return;

    setLoading(true);
    setError(null);

    try {
      const res = await fetch(`/api/transactions/${transaction.id}/split`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ parts }),
      });

      let data;
      try {
        data = await res.json();
      } catch (parseErr) {
        console.error('Failed to parse response:', await res.text());
        throw new Error(`Server error: ${res.status} ${res.statusText}`);
      }

      if (!res.ok) {
        const errorMsg = data.details || data.error || 'Failed to split transaction';
        throw new Error(errorMsg);
      }

      onSuccess(data);
    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : String(err);
      setError(errorMessage);
      console.error('Split error:', errorMessage);
    } finally {
      setLoading(false);
    }
  };

  const selectedCategory = categories.find((c) => c.id === parts[0]?.categoryId);

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      {error && (
        <div className="bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded">
          {error}
        </div>
      )}

      <div className="bg-blue-50 border border-blue-200 text-blue-700 px-4 py-3 rounded">
        <p className="text-sm">
          Original amount: £{originalAmount.toFixed(2)} | Total split: £{totalAmount.toFixed(2)}
          {!isValid && (
            <span className="text-red-600 ml-2">
              (Difference: £{difference.toFixed(2)})
            </span>
          )}
        </p>
      </div>

      <div className="space-y-4">
        {parts.map((part, idx) => (
          <div key={idx} className="border rounded-lg p-4 space-y-3">
            <div className="flex justify-between items-center">
              <h3 className="font-medium">Part {idx + 1}</h3>
              {parts.length > 2 && (
                <button
                  type="button"
                  onClick={() => handleRemovePart(idx)}
                  className="text-red-600 hover:text-red-800 text-sm"
                >
                  Remove
                </button>
              )}
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Amount
                </label>
                <input
                  type="number"
                  step="0.01"
                  value={part.amount}
                  onChange={(e) => handlePartChange(idx, 'amount', e.target.value)}
                  className="w-full rounded border-gray-300 border px-3 py-2"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Description
                </label>
                <input
                  type="text"
                  value={part.description}
                  onChange={(e) => handlePartChange(idx, 'description', e.target.value)}
                  className="w-full rounded border-gray-300 border px-3 py-2"
                />
              </div>
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Category
                </label>
                <select
                  value={part.categoryId}
                  onChange={(e) => handlePartChange(idx, 'categoryId', e.target.value)}
                  className="w-full rounded border-gray-300 border px-3 py-2"
                >
                  <option value="">Select category</option>
                  {categories.map((cat) => (
                    <option key={cat.id} value={cat.id}>
                      {cat.name}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Subcategory
                </label>
                <select
                  value={part.subcategoryId}
                  onChange={(e) => handlePartChange(idx, 'subcategoryId', e.target.value)}
                  disabled={!part.categoryId}
                  className="w-full rounded border-gray-300 border px-3 py-2 disabled:bg-gray-100"
                >
                  <option value="">Select subcategory</option>
                  {categories
                    .find((c) => c.id === part.categoryId)
                    ?.subcategories?.map((sub: any) => (
                      <option key={sub.id} value={sub.id}>
                        {sub.name}
                      </option>
                    ))}
                </select>
              </div>
            </div>
          </div>
        ))}
      </div>

      <button
        type="button"
        onClick={handleAddPart}
        className="text-blue-600 hover:text-blue-800 text-sm font-medium"
      >
        + Add part
      </button>

      <div className="flex gap-2">
        <button
          type="submit"
          disabled={!isValid || loading}
          className="flex-1 bg-blue-600 text-white px-4 py-2 rounded hover:bg-blue-700 disabled:bg-gray-400"
        >
          {loading ? 'Splitting...' : 'Split Transaction'}
        </button>
        <button
          type="button"
          onClick={onCancel}
          className="flex-1 bg-gray-300 text-gray-700 px-4 py-2 rounded hover:bg-gray-400"
        >
          Cancel
        </button>
      </div>
    </form>
  );
}
