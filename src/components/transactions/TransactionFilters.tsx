'use client';

import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import CategorySubcategorySelect from './CategorySubcategorySelect';

interface TransactionFiltersProps {
  categories: any[];
  filters: {
    categoryId: string;
    subcategoryId: string;
    startDate: string;
    endDate: string;
    merchant: string;
    bankSource: string;
  };
  onFiltersChange: (filters: any) => void;
}

export default function TransactionFilters({
  categories,
  filters,
  onFiltersChange,
}: TransactionFiltersProps) {
  const selectedCategory = categories.find((c) => c.id === filters.categoryId);

  const handleChange = (e: React.ChangeEvent<HTMLSelectElement | HTMLInputElement>) => {
    const { name, value } = e.target;
    const newFilters = { ...filters, [name]: value };

    if (name === 'categoryId') {
      newFilters.subcategoryId = '';
    }

    onFiltersChange(newFilters);
  };

  const handleReset = () => {
    onFiltersChange({
      categoryId: '',
      subcategoryId: '',
      startDate: '',
      endDate: '',
      merchant: '',
      bankSource: '',
    });
  };

  return (
    <div className="bg-white rounded-lg shadow p-6 mb-8">
      <div className="grid grid-cols-2 md:grid-cols-6 gap-4">
        <div className="col-span-2">
          <CategorySubcategorySelect
            categories={categories}
            categoryId={filters.categoryId}
            subcategoryId={filters.subcategoryId}
            onCategoryChange={(value) => {
              const newFilters = { ...filters, categoryId: value, subcategoryId: '' };
              onFiltersChange(newFilters);
            }}
            onSubcategoryChange={(value) => {
              const newFilters = { ...filters, subcategoryId: value };
              onFiltersChange(newFilters);
            }}
            showLabels={true}
            emptyLabel="All"
          />
        </div>

        <div className="space-y-2">
          <Label htmlFor="startDate">From</Label>
          <Input
            id="startDate"
            type="date"
            name="startDate"
            value={filters.startDate}
            onChange={handleChange}
          />
        </div>

        <div className="space-y-2">
          <Label htmlFor="endDate">To</Label>
          <Input
            id="endDate"
            type="date"
            name="endDate"
            value={filters.endDate}
            onChange={handleChange}
          />
        </div>

        <div className="space-y-2">
          <Label htmlFor="merchant">Merchant</Label>
          <Input
            id="merchant"
            type="text"
            name="merchant"
            placeholder="Search..."
            value={filters.merchant}
            onChange={handleChange}
          />
        </div>

        <div className="space-y-2">
          <Label htmlFor="bank">Bank</Label>
          <Select value={filters.bankSource} onValueChange={(value) => handleChange({ target: { name: 'bankSource', value } } as any)}>
            <SelectTrigger id="bank">
              <SelectValue placeholder="All" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="">All</SelectItem>
              <SelectItem value="barclays">Barclays</SelectItem>
              <SelectItem value="amex">Amex</SelectItem>
              <SelectItem value="revolut">Revolut</SelectItem>
            </SelectContent>
          </Select>
        </div>
      </div>

      <button
        onClick={handleReset}
        className="mt-4 text-xs text-gray-400 hover:text-gray-600 transition"
      >
        Clear filters
      </button>
    </div>
  );
}
