'use client';

import { useEffect, useState } from 'react';
import TransactionsList from '@/components/transactions/TransactionsList';
import TransactionForm from '@/components/transactions/TransactionForm';
import SplitForm from '@/components/transactions/SplitForm';

export default function PendingPage() {
  const [transactions, setTransactions] = useState([]);
  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(true);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [splittingId, setSplittingId] = useState<string | null>(null);
  const [actionLoadingId, setActionLoadingId] = useState<string | null>(null);

  useEffect(() => {
    fetchCategories();
    fetchTransactions();
  }, []);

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
      const res = await fetch('/api/transactions?status=pending');
      const data = await res.json();
      setTransactions(data);
    } catch (error) {
      console.error('Failed to fetch transactions:', error);
    } finally {
      setLoading(false);
    }
  }

  const handleUpdateTransaction = async (id: string, data: any) => {
    setActionLoadingId(id);
    try {
      const res = await fetch(`/api/transactions/${id}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(data),
      });

      if (res.ok) {
        const updated = await res.json();
        setTransactions(
          transactions.map((t: any) => (t.id === id ? updated : t))
        );
        setEditingId(null);
      } else {
        const error = await res.json();
        console.error('Update failed:', error);
        await fetchTransactions();
      }
    } catch (error) {
      console.error('Failed to update transaction:', error);
      await fetchTransactions();
    } finally {
      setActionLoadingId(null);
    }
  };

  const handleDeleteTransaction = async (id: string) => {
    if (!confirm('Delete this transaction?')) return;

    setActionLoadingId(id);
    try {
      const res = await fetch(`/api/transactions/${id}`, {
        method: 'DELETE',
      });

      if (res.ok) {
        setTransactions(transactions.filter((t: any) => t.id !== id));
      } else {
        await fetchTransactions();
      }
    } catch (error) {
      console.error('Failed to delete transaction:', error);
      await fetchTransactions();
    } finally {
      setActionLoadingId(null);
    }
  };

  const handleOpenSplitModal = (id: string) => {
    setSplittingId(id);
  };

  const handleSplitSuccess = (data: any) => {
    const id = splittingId!;
    setSplittingId(null);
    setTransactions(
      transactions
        .filter((t: any) => t.id !== id)
        .concat(data.transactions)
    );
  };

  const handleAcceptTransaction = async (id: string) => {
    setActionLoadingId(id);
    try {
      const res = await fetch(`/api/transactions/${id}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ status: 'categorized' }),
      });

      if (res.ok) {
        setTransactions(transactions.filter((t: any) => t.id !== id));
      } else {
        await fetchTransactions();
      }
    } catch (error) {
      console.error('Failed to accept transaction:', error);
      await fetchTransactions();
    } finally {
      setActionLoadingId(null);
    }
  };

  return (
    <div className="min-h-screen bg-gray-50 p-8">
      <div className="max-w-6xl mx-auto">
        <h1 className="text-3xl font-bold mb-2">Pending Transactions</h1>
        <p className="text-gray-600 mb-8">
          Review and accept transactions to move them to your main list
        </p>

        {splittingId && (
          <div className="fixed inset-0 bg-black/25 flex items-center justify-center p-4 z-50">
            <div className="bg-white rounded-lg shadow max-w-2xl w-full max-h-[90vh] overflow-y-auto">
              <div className="p-6">
                <h2 className="text-2xl font-bold mb-4">Split Transaction</h2>
                <SplitForm
                  transaction={transactions.find((t: any) => t.id === splittingId)}
                  categories={categories}
                  onSuccess={handleSplitSuccess}
                  onCancel={() => setSplittingId(null)}
                />
              </div>
            </div>
          </div>
        )}

        {editingId && (
          <div className="fixed inset-0 bg-black/25 flex items-center justify-center p-4 z-50">
            <div className="bg-white rounded-lg shadow max-w-2xl w-full max-h-[90vh] overflow-y-auto">
              <div className="p-6">
                <h2 className="text-2xl font-bold mb-4">Edit Transaction</h2>
                <TransactionForm
                  categories={categories}
                  onSubmit={(data) =>
                    handleUpdateTransaction(editingId, data).then(() =>
                      setEditingId(null)
                    )
                  }
                  onCancel={() => setEditingId(null)}
                  editingTransaction={transactions.find((t: any) => t.id === editingId)}
                />
              </div>
            </div>
          </div>
        )}

        <TransactionsList
          transactions={transactions}
          loading={loading}
          actionLoadingId={actionLoadingId}
          onEdit={(id) => setEditingId(id)}
          onDelete={handleDeleteTransaction}
          onSplit={handleOpenSplitModal}
          onAccept={handleAcceptTransaction}
        />
      </div>
    </div>
  );
}
