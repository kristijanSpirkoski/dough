'use client';

import { useEffect, useState } from 'react';
import TransactionForm from '@/components/transactions/TransactionForm';
import TransactionsList from '@/components/transactions/TransactionsList';
import TransactionFilters from '@/components/transactions/TransactionFilters';
import UploadForm from '@/components/transactions/UploadForm';

export default function TransactionsPage() {
  const [transactions, setTransactions] = useState([]);
  const [categories, setCategories] = useState([]);
  const [filters, setFilters] = useState({
    categoryId: '',
    subcategoryId: '',
    status: '',
    startDate: '',
    endDate: '',
  });
  const [showForm, setShowForm] = useState(false);
  const [loading, setLoading] = useState(true);
  const [editingId, setEditingId] = useState<string | null>(null);

  useEffect(() => {
    fetchCategories();
    fetchTransactions();
  }, [filters]);

  async function fetchCategories() {
    try {
      const res = await fetch('/api/categories');
      const data = await res.json();
      setCategories(data);
    } catch (error) {
      console.error('Failed to fetch categories:', error);
    }
  }

  async function fetchTransactions() {
    setLoading(true);
    try {
      const params = new URLSearchParams();
      if (filters.categoryId) params.append('categoryId', filters.categoryId);
      if (filters.subcategoryId)
        params.append('subcategoryId', filters.subcategoryId);
      if (filters.status) params.append('status', filters.status);
      if (filters.startDate) params.append('startDate', filters.startDate);
      if (filters.endDate) params.append('endDate', filters.endDate);

      const res = await fetch(`/api/transactions?${params}`);
      const data = await res.json();
      setTransactions(data);
    } catch (error) {
      console.error('Failed to fetch transactions:', error);
    } finally {
      setLoading(false);
    }
  }

  const handleAddTransaction = async (data: any) => {
    try {
      const res = await fetch('/api/transactions', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(data),
      });

      if (res.ok) {
        setShowForm(false);
        fetchTransactions();
      }
    } catch (error) {
      console.error('Failed to add transaction:', error);
    }
  };

  const handleUpdateTransaction = async (id: string, data: any) => {
    try {
      const res = await fetch(`/api/transactions/${id}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(data),
      });

      if (res.ok) {
        setEditingId(null);
        fetchTransactions();
      }
    } catch (error) {
      console.error('Failed to update transaction:', error);
    }
  };

  const handleDeleteTransaction = async (id: string) => {
    if (!confirm('Delete this transaction?')) return;

    try {
      const res = await fetch(`/api/transactions/${id}`, {
        method: 'DELETE',
      });

      if (res.ok) {
        fetchTransactions();
      }
    } catch (error) {
      console.error('Failed to delete transaction:', error);
    }
  };

  return (
    <div className="min-h-screen bg-gray-50 p-8">
      <div className="max-w-6xl mx-auto">
        <h1 className="text-3xl font-bold mb-8">Transactions</h1>

        <div className="mb-8">
          <UploadForm onSuccess={fetchTransactions} />
        </div>

        {showForm || editingId ? (
          <div className="bg-white rounded-lg shadow p-6 mb-8">
            <TransactionForm
              categories={categories}
              onSubmit={
                editingId
                  ? (data) =>
                      handleUpdateTransaction(editingId, data).then(() =>
                        setEditingId(null)
                      )
                  : handleAddTransaction
              }
              onCancel={() => {
                setShowForm(false);
                setEditingId(null);
              }}
              editingTransaction={
                editingId
                  ? transactions.find((t: any) => t.id === editingId)
                  : null
              }
            />
          </div>
        ) : (
          <button
            onClick={() => setShowForm(true)}
            className="bg-blue-600 text-white px-4 py-2 rounded-lg mb-8 hover:bg-blue-700"
          >
            + Add Transaction
          </button>
        )}

        <TransactionFilters
          categories={categories}
          filters={filters}
          onFiltersChange={setFilters}
        />

        <TransactionsList
          transactions={transactions}
          loading={loading}
          onEdit={(id) => setEditingId(id)}
          onDelete={handleDeleteTransaction}
        />
      </div>
    </div>
  );
}
