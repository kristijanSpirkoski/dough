'use client';

import { useMemo } from 'react';
import { Label } from '@/components/ui/label';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';

interface CategorySubcategorySelectProps {
  categories: any[];
  categoryId: string;
  subcategoryId: string;
  onCategoryChange: (categoryId: string) => void;
  onSubcategoryChange: (subcategoryId: string) => void;
  showLabels?: boolean;
  emptyLabel?: string;
}

export default function CategorySubcategorySelect({
  categories,
  categoryId,
  subcategoryId,
  onCategoryChange,
  onSubcategoryChange,
  showLabels = true,
  emptyLabel,
}: CategorySubcategorySelectProps) {
  const selectedCategory = useMemo(
    () => categories.find((c) => c.id === categoryId),
    [categories, categoryId]
  );

  const selectedCategoryName = useMemo(
    () => selectedCategory?.name || 'Select category',
    [selectedCategory]
  );

  const selectedSubcategoryName = useMemo(() => {
    if (!subcategoryId || !selectedCategory?.subcategories) return 'Select subcategory';
    return (
      selectedCategory.subcategories.find((s: any) => s.id === subcategoryId)?.name ||
      'Select subcategory'
    );
  }, [subcategoryId, selectedCategory]);

  return (
    <>
      <div className="grid grid-cols-2 gap-4">
        <div className="space-y-2">
          {showLabels && <Label htmlFor="category">Category</Label>}
          <Select value={categoryId} onValueChange={onCategoryChange}>
            <SelectTrigger id="category">
              <SelectValue>{selectedCategoryName}</SelectValue>
            </SelectTrigger>
            <SelectContent className="max-h-64 overflow-y-auto">
              {emptyLabel && <SelectItem value="">{emptyLabel}</SelectItem>}
              {categories.map((cat) => (
                <SelectItem key={cat.id} value={cat.id}>
                  {cat.name}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>

        <div key={categoryId} className="space-y-2">
          {showLabels && <Label htmlFor="subcategory">Subcategory</Label>}
          <Select
            value={subcategoryId}
            onValueChange={onSubcategoryChange}
            disabled={!categoryId}
          >
            <SelectTrigger id="subcategory" disabled={!categoryId}>
              <SelectValue>{selectedSubcategoryName}</SelectValue>
            </SelectTrigger>
            <SelectContent className="max-h-64 overflow-y-auto">
              {emptyLabel && <SelectItem value="">{emptyLabel}</SelectItem>}
              {selectedCategory?.subcategories?.map((sub: any) => (
                <SelectItem key={sub.id} value={sub.id}>
                  {sub.name}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>
      </div>
    </>
  );
}
