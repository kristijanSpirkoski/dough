interface SummaryCardsProps {
  totalSpent: number;
  totalIncome: number;
  net: number;
}

export default function SummaryCards({
  totalSpent,
  totalIncome,
  net,
}: SummaryCardsProps) {
  const avgPerMonth = totalSpent / 12;

  return (
    <div className="grid grid-cols-4 gap-4 mb-8">
      <div className="bg-white rounded-lg shadow p-6">
        <p className="text-gray-600 text-sm font-medium mb-2">Total Spent</p>
        <p className="text-3xl font-bold text-red-600">£{totalSpent.toFixed(2)}</p>
      </div>

      <div className="bg-white rounded-lg shadow p-6">
        <p className="text-gray-600 text-sm font-medium mb-2">Total Income</p>
        <p className="text-3xl font-bold text-green-600">£{totalIncome.toFixed(2)}</p>
      </div>

      <div className="bg-white rounded-lg shadow p-6">
        <p className="text-gray-600 text-sm font-medium mb-2">Net</p>
        <p className={`text-3xl font-bold ${net >= 0 ? 'text-green-600' : 'text-red-600'}`}>
          £{net.toFixed(2)}
        </p>
      </div>

      <div className="bg-white rounded-lg shadow p-6">
        <p className="text-gray-600 text-sm font-medium mb-2">Avg / Month</p>
        <p className="text-3xl font-bold text-blue-600">£{avgPerMonth.toFixed(2)}</p>
      </div>
    </div>
  );
}
