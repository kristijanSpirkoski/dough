'use client';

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
      <h2 className="text-lg font-semibold mb-4">Filters</h2>

      <div className="grid grid-cols-2 md:grid-cols-6 gap-4">
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">
            Category
          </label>
          <select
            name="categoryId"
            value={filters.categoryId}
            onChange={handleChange}
            className="w-full rounded border-gray-300 border px-3 py-2"
          >
            <option value="">All</option>
            {categories.map((cat) => (
              <option key={cat.id} value={cat.id}>
                {cat.name}
              </option>
            ))}
          </select>
        </div>

        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">
            Subcategory
          </label>
          <select
            name="subcategoryId"
            value={filters.subcategoryId}
            onChange={handleChange}
            disabled={!selectedCategory}
            className="w-full rounded border-gray-300 border px-3 py-2 disabled:bg-gray-100"
          >
            <option value="">All</option>
            {selectedCategory?.subcategories?.map((sub: any) => (
              <option key={sub.id} value={sub.id}>
                {sub.name}
              </option>
            ))}
          </select>
        </div>

        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">
            From
          </label>
          <input
            type="date"
            name="startDate"
            value={filters.startDate}
            onChange={handleChange}
            className="w-full rounded border-gray-300 border px-3 py-2"
          />
        </div>

        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">
            To
          </label>
          <input
            type="date"
            name="endDate"
            value={filters.endDate}
            onChange={handleChange}
            className="w-full rounded border-gray-300 border px-3 py-2"
          />
        </div>

        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">
            Merchant
          </label>
          <input
            type="text"
            name="merchant"
            placeholder="Search..."
            value={filters.merchant}
            onChange={handleChange}
            className="w-full rounded border-gray-300 border px-3 py-2"
          />
        </div>

        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">
            Bank
          </label>
          <select
            name="bankSource"
            value={filters.bankSource}
            onChange={handleChange}
            className="w-full rounded border-gray-300 border px-3 py-2"
          >
            <option value="">All</option>
            <option value="barclays">Barclays</option>
            <option value="amex">Amex</option>
            <option value="revolut">Revolut</option>
          </select>
        </div>
      </div>

      <button
        onClick={handleReset}
        className="mt-4 text-sm text-gray-600 hover:text-gray-900 underline"
      >
        Clear filters
      </button>
    </div>
  );
}
