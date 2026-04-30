'use client';

import { useState, useEffect } from 'react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import CategorySubcategorySelect from './CategorySubcategorySelect';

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

  useEffect(() => {
    if (editingTransaction) {
      try {
        setFormData({
          date: editingTransaction.date || new Date().toISOString().split('T')[0],
          description: editingTransaction.description || '',
          amount: editingTransaction.amount?.toString() || '',
          merchant: editingTransaction.merchant || '',
          notes: editingTransaction.notes || '',
          bankSource: editingTransaction.bankSource || 'barclays',
          categoryId: editingTransaction.categoryId || '',
          subcategoryId: editingTransaction.subcategoryId || '',
        });
      } catch (error) {
        console.error('Error loading transaction data:', error);
      }
    }
  }, [editingTransaction, categories]);

  const handleChange = (
    e: React.ChangeEvent<
      HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement
    >
  ) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
  };

  const handleBankSourceChange = (value: string) => {
    setFormData((prev) => ({ ...prev, bankSource: value }));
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
        <div className="space-y-2">
          <Label htmlFor="date">Date</Label>
          <Input
            id="date"
            type="date"
            name="date"
            value={formData.date}
            onChange={handleChange}
            required
          />
        </div>

        <div className="space-y-2">
          <Label htmlFor="amount">Amount</Label>
          <Input
            id="amount"
            type="number"
            name="amount"
            step="0.01"
            value={formData.amount}
            onChange={handleChange}
            required
            placeholder="0.00"
          />
        </div>
      </div>


      <div className="space-y-2">
        <Label htmlFor="merchant">Merchant</Label>
        <Input
          id="merchant"
          type="text"
          name="merchant"
          value={formData.merchant}
          onChange={handleChange}
        />
      </div>

      <CategorySubcategorySelect
        categories={categories}
        categoryId={formData.categoryId}
        subcategoryId={formData.subcategoryId}
        onCategoryChange={(value) => setFormData((prev) => ({ ...prev, categoryId: value, subcategoryId: '' }))}
        onSubcategoryChange={(value) => setFormData((prev) => ({ ...prev, subcategoryId: value }))}
      />

      <div className="space-y-2">
        <Label htmlFor="bankSource">Bank Source</Label>
        <Select value={formData.bankSource} onValueChange={handleBankSourceChange}>
          <SelectTrigger id="bankSource">
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="barclays">Barclays</SelectItem>
            <SelectItem value="amex">Amex</SelectItem>
            <SelectItem value="revolut">Revolut</SelectItem>
          </SelectContent>
        </Select>
      </div>

      <div className="space-y-2">
        <Label htmlFor="notes">Notes</Label>
        <Textarea
          id="notes"
          name="notes"
          value={formData.notes}
          onChange={handleChange}
          rows={3}
        />
      </div>

      <div className="flex gap-2">
        <Button type="submit">
          {editingTransaction ? 'Update' : 'Add'} Transaction
        </Button>
        <Button type="button" variant="outline" onClick={onCancel}>
          Cancel
        </Button>
      </div>
    </form>
  );
}
