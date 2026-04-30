'use client';

import { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Alert, AlertDescription } from '@/components/ui/alert';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { AlertCircle, Plus, Trash2 } from 'lucide-react';
import CategorySubcategorySelect from './CategorySubcategorySelect';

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
  if (!transaction) {
    return null;
  }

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

  const originalAmount = Math.abs(parseFloat(transaction.amount));
  const totalAmount = parts.reduce((sum, part) => sum + parseFloat(part.amount || '0'), 0);
  const remaining = originalAmount - totalAmount;
  const difference = Math.abs(remaining);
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

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      {error && (
        <Alert variant="destructive">
          <AlertCircle className="h-4 w-4" />
          <AlertDescription>{error}</AlertDescription>
        </Alert>
      )}

      <Alert>
        <AlertDescription>
          <div className="flex justify-between items-center">
            <div>
              Original amount: £{originalAmount.toFixed(2)} | Total split: £{totalAmount.toFixed(2)}
            </div>
            <div className={`font-semibold ${difference < 0.01 ? 'text-green-600' : 'text-orange-600'}`}>
              {difference < 0.01 ? '✓ Complete' : `Need: £${remaining.toFixed(2)}`}
            </div>
          </div>
        </AlertDescription>
      </Alert>

      <div className="space-y-4">
        {parts.map((part, idx) => {
          const selectedCategory = categories.find((c) => c.id === part.categoryId);
          return (
            <div key={idx} className="border rounded-lg p-4 space-y-3">
              <div className="flex justify-between items-center">
                <h3 className="font-medium">Part {idx + 1}</h3>
                {parts.length > 2 && (
                  <Button
                    type="button"
                    variant="ghost"
                    size="sm"
                    onClick={() => handleRemovePart(idx)}
                  >
                    <Trash2 className="h-4 w-4 text-red-600" />
                  </Button>
                )}
              </div>

              <div className="space-y-2">
                <Label htmlFor={`amount-${idx}`}>Amount</Label>
                <Input
                  id={`amount-${idx}`}
                  type="number"
                  step="0.01"
                  value={part.amount}
                  onChange={(e) => handlePartChange(idx, 'amount', e.target.value)}
                />
              </div>

              <CategorySubcategorySelect
                categories={categories}
                categoryId={part.categoryId}
                subcategoryId={part.subcategoryId}
                onCategoryChange={(value) => handlePartChange(idx, 'categoryId', value)}
                onSubcategoryChange={(value) => handlePartChange(idx, 'subcategoryId', value)}
                showLabels={true}
              />

            </div>
          );
        })}
      </div>

      <Button
        type="button"
        variant="outline"
        size="sm"
        onClick={handleAddPart}
        className="w-full"
      >
        <Plus className="h-4 w-4 mr-2" />
        Add part
      </Button>

      <div className="flex gap-2">
        <Button
          type="submit"
          disabled={!isValid || loading}
          className="flex-1"
          variant={isValid ? 'default' : 'outline'}
        >
          {loading ? 'Splitting...' : isValid ? 'Split Transaction' : `Need £${remaining.toFixed(2)} more`}
        </Button>
        <Button type="button" variant="outline" onClick={onCancel} className="flex-1">
          Cancel
        </Button>
      </div>
    </form>
  );
}
