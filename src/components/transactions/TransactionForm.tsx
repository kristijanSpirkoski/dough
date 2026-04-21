'use client';

import { useState, useEffect } from 'react';

interface TransactionFormProps {
  categories: any[];
  onSubmit: (data: any) => void;
  onCancel: () => void;
  editingTransaction?: any;
}

export default function TransactionForm({
  categories,
  onSubmit,
  onCancel,
  editingTransaction,
}: TransactionFormProps) {
  const [formData, setFormData] = useState({
    date: new Date().toISOString().split('T')[0],
    description: '',
    amount: '',
    merchant: '',
    notes: '',
    bankSource: 'barclays',
    categoryId: '',
    subcategoryId: '',
  });

  const [selectedCategory, setSelectedCategory] = useState<any>(null);

  useEffect(() => {
    if (editingTransaction) {
      setFormData({
        date: editingTransaction.date,
        description: editingTransaction.description,
        amount: editingTransaction.amount.toString(),
        merchant: editingTransaction.merchant || '',
        notes: editingTransaction.notes || '',
        bankSource: editingTransaction.bankSource,
        categoryId: editingTransaction.categoryId,
        subcategoryId: editingTransaction.subcategoryId,
      });
      const cat = categories.find((c) => c.id === editingTransaction.categoryId);
      setSelectedCategory(cat);
    }
  }, [editingTransaction, categories]);

  const handleChange = (
    e: React.ChangeEvent<
      HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement
    >
  ) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));

    if (name === 'categoryId') {
      const cat = categories.find((c) => c.id === value);
      setSelectedCategory(cat);
      setFormData((prev) => ({ ...prev, subcategoryId: '' }));
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onSubmit({
      ...formData,
      amount: parseFloat(formData.amount),
    });
    if (!editingTransaction) {
      setFormData({
        date: new Date().toISOString().split('T')[0],
        description: '',
        amount: '',
        merchant: '',
        notes: '',
        bankSource: 'barclays',
        categoryId: '',
        subcategoryId: '',
      });
    }
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      <div className="grid grid-cols-2 gap-4">
        <div>
          <label className="block text-sm font-medium text-gray-700">
            Date
          </label>
          <input
            type="date"
            name="date"
            value={formData.date}
            onChange={handleChange}
            required
            className="mt-1 block w-full rounded border-gray-300 border px-3 py-2"
          />
        </div>

        <div>
          <label className="block text-sm font-medium text-gray-700">
            Amount
          </label>
          <input
            type="number"
            name="amount"
            step="0.01"
            value={formData.amount}
            onChange={handleChange}
            required
            placeholder="0.00"
            className="mt-1 block w-full rounded border-gray-300 border px-3 py-2"
          />
        </div>
      </div>

      <div>
        <label className="block text-sm font-medium text-gray-700">
          Description
        </label>
        <input
          type="text"
          name="description"
          value={formData.description}
          onChange={handleChange}
          required
          className="mt-1 block w-full rounded border-gray-300 border px-3 py-2"
        />
      </div>

      <div>
        <label className="block text-sm font-medium text-gray-700">
          Merchant
        </label>
        <input
          type="text"
          name="merchant"
          value={formData.merchant}
          onChange={handleChange}
          className="mt-1 block w-full rounded border-gray-300 border px-3 py-2"
        />
      </div>

      <div className="grid grid-cols-2 gap-4">
        <div>
          <label className="block text-sm font-medium text-gray-700">
            Category
          </label>
          <select
            name="categoryId"
            value={formData.categoryId}
            onChange={handleChange}
            required
            className="mt-1 block w-full rounded border-gray-300 border px-3 py-2"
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
          <label className="block text-sm font-medium text-gray-700">
            Subcategory
          </label>
          <select
            name="subcategoryId"
            value={formData.subcategoryId}
            onChange={handleChange}
            required
            disabled={!selectedCategory}
            className="mt-1 block w-full rounded border-gray-300 border px-3 py-2 disabled:bg-gray-100"
          >
            <option value="">Select subcategory</option>
            {selectedCategory?.subcategories?.map((sub: any) => (
              <option key={sub.id} value={sub.id}>
                {sub.name}
              </option>
            ))}
          </select>
        </div>
      </div>

      <div>
        <label className="block text-sm font-medium text-gray-700">
          Bank Source
        </label>
        <select
          name="bankSource"
          value={formData.bankSource}
          onChange={handleChange}
          className="mt-1 block w-full rounded border-gray-300 border px-3 py-2"
        >
          <option value="barclays">Barclays</option>
          <option value="amex">Amex</option>
          <option value="revolut">Revolut</option>
        </select>
      </div>

      <div>
        <label className="block text-sm font-medium text-gray-700">
          Notes
        </label>
        <textarea
          name="notes"
          value={formData.notes}
          onChange={handleChange}
          rows={3}
          className="mt-1 block w-full rounded border-gray-300 border px-3 py-2"
        />
      </div>

      <div className="flex gap-2">
        <button
          type="submit"
          className="bg-blue-600 text-white px-4 py-2 rounded hover:bg-blue-700"
        >
          {editingTransaction ? 'Update' : 'Add'} Transaction
        </button>
        <button
          type="button"
          onClick={onCancel}
          className="bg-gray-300 text-gray-700 px-4 py-2 rounded hover:bg-gray-400"
        >
          Cancel
        </button>
      </div>
    </form>
  );
}
