'use client';

import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts';

interface CategoryChartProps {
  data: Array<{ name: string; spent: number; income: number }>;
}

export default function CategoryChart({ data }: CategoryChartProps) {
  const spendData = data.map((d) => ({ name: d.name, amount: d.spent })).filter((d) => d.amount > 0);

  return (
    <div className="bg-white rounded-lg shadow p-6 mb-8">
      <h2 className="text-xl font-semibold mb-6">Spending by Category</h2>

      <ResponsiveContainer width="100%" height={400}>
        <BarChart
          data={spendData}
          layout="vertical"
          margin={{ top: 5, right: 30, left: 200, bottom: 5 }}
        >
          <CartesianGrid strokeDasharray="3 3" />
          <XAxis type="number" />
          <YAxis dataKey="name" type="category" width={190} />
          <Tooltip formatter={(value: number) => `£${value.toFixed(2)}`} />
          <Bar dataKey="amount" fill="#3b82f6" />
        </BarChart>
      </ResponsiveContainer>
    </div>
  );
}
