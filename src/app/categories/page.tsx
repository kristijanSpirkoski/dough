'use client';

import { useEffect, useState } from 'react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Plus, MoreVertical } from 'lucide-react';

interface Category {
  id: string;
  name: string;
  subcategories: { id: string; name: string }[];
}

export default function CategoriesPage() {
  const [categories, setCategories] = useState<Category[]>([]);
  const [loading, setLoading] = useState(true);
  const [newCategoryName, setNewCategoryName] = useState('');
  const [subcategoryInputs, setSubcategoryInputs] = useState<Record<string, string>>({});
  const [deleting, setDeleting] = useState<string | null>(null);
  const [openMenuId, setOpenMenuId] = useState<string | null>(null);

  useEffect(() => {
    fetchCategories();
  }, []);

  async function fetchCategories() {
    try {
      const res = await fetch('/api/categories');
      const data = await res.json();
      setCategories(data);
    } catch (error) {
      console.error('Failed to fetch categories:', error);
    } finally {
      setLoading(false);
    }
  }

  async function handleAddCategory() {
    if (!newCategoryName.trim()) return;

    try {
      const res = await fetch('/api/categories', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ name: newCategoryName }),
      });

      if (res.ok) {
        setNewCategoryName('');
        await fetchCategories();
      }
    } catch (error) {
      console.error('Failed to add category:', error);
    }
  }

  async function handleAddSubcategory(categoryId: string) {
    const subName = subcategoryInputs[categoryId]?.trim();
    if (!subName) return;

    try {
      const res = await fetch('/api/categories', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          subName,
          categoryId,
        }),
      });

      if (res.ok) {
        setSubcategoryInputs((prev) => ({ ...prev, [categoryId]: '' }));
        await fetchCategories();
      }
    } catch (error) {
      console.error('Failed to add subcategory:', error);
    }
  }

  async function handleDelete(id: string, isSubcategory: boolean) {
    setDeleting(id);
    try {
      const res = await fetch('/api/categories', {
        method: 'DELETE',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ id, isSubcategory }),
      });

      if (res.ok) {
        await fetchCategories();
      }
    } catch (error) {
      console.error('Failed to delete:', error);
    } finally {
      setDeleting(null);
    }
  }

  if (loading) {
    return <div className="min-h-screen bg-gray-50 p-8 text-center">Loading...</div>;
  }

  return (
    <div className="min-h-screen bg-gray-50 p-8">
      <div className="max-w-6xl mx-auto">
        <div className="mb-8 flex gap-2">
          <Input
            placeholder="Add category"
            value={newCategoryName}
            onChange={(e) => setNewCategoryName(e.target.value)}
            onKeyPress={(e) => e.key === 'Enter' && handleAddCategory()}
            className="max-w-xs"
          />
          <Button onClick={handleAddCategory} size="icon" variant="outline">
            <Plus className="h-4 w-4" />
          </Button>
        </div>

        <div className="grid grid-cols-3 gap-4">
          {categories.filter((cat) => cat.name !== 'Unassigned').map((category) => (
            <div key={category.id} className="bg-white rounded-lg shadow p-4 hover:shadow-md transition">
              <div className="flex justify-between items-start mb-4">
                <h3 className="font-semibold text-sm flex-1">{category.name}</h3>
                <div className="relative">
                  <button
                    onClick={() => setOpenMenuId(openMenuId === category.id ? null : category.id)}
                    className="text-gray-400 hover:text-gray-600 transition p-1"
                  >
                    <MoreVertical className="h-4 w-4" />
                  </button>
                  {openMenuId === category.id && (
                    <div className="absolute right-0 mt-1 bg-white border border-gray-200 rounded shadow-lg z-10">
                      <button
                        onClick={() => {
                          handleDelete(category.id, false);
                          setOpenMenuId(null);
                        }}
                        disabled={deleting === category.id}
                        className="w-full text-left px-4 py-2 text-sm text-red-600 hover:bg-red-50 transition disabled:opacity-50 first:rounded-t last:rounded-b"
                      >
                        Delete
                      </button>
                    </div>
                  )}
                </div>
              </div>

              {category.subcategories.length > 0 && (
                <div className="space-y-2 mb-3">
                  {category.subcategories.map((sub) => (
                    <div key={sub.id} className="flex justify-between items-center bg-gray-50 p-2 rounded text-xs group">
                      <span className="text-gray-700 truncate">{sub.name}</span>
                      <div className="relative">
                        <button
                          onClick={() => setOpenMenuId(openMenuId === sub.id ? null : sub.id)}
                          className="text-gray-300 group-hover:text-gray-400 transition p-1"
                        >
                          <MoreVertical className="h-3 w-3" />
                        </button>
                        {openMenuId === sub.id && (
                          <div className="absolute right-0 mt-1 bg-white border border-gray-200 rounded shadow-lg z-10">
                            <button
                              onClick={() => {
                                handleDelete(sub.id, true);
                                setOpenMenuId(null);
                              }}
                              disabled={deleting === sub.id}
                              className="w-full text-left px-3 py-1 text-xs text-red-600 hover:bg-red-50 transition disabled:opacity-50 rounded"
                            >
                              Delete
                            </button>
                          </div>
                        )}
                      </div>
                    </div>
                  ))}
                </div>
              )}

              <div className="flex gap-2 mt-3">
                <Input
                  placeholder="Add subcategory"
                  value={subcategoryInputs[category.id] || ''}
                  onChange={(e) =>
                    setSubcategoryInputs((prev) => ({ ...prev, [category.id]: e.target.value }))
                  }
                  onKeyPress={(e) => e.key === 'Enter' && handleAddSubcategory(category.id)}
                  className="text-xs h-8"
                />
                <Button
                  onClick={() => handleAddSubcategory(category.id)}
                  size="icon"
                  variant="outline"
                  className="h-8 w-8"
                >
                  <Plus className="h-3 w-3" />
                </Button>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
