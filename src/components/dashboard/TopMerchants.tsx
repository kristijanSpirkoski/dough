interface TopMerchantsProps {
  merchants: Array<{ merchant: string; amount: number }>;
}

export default function TopMerchants({ merchants }: TopMerchantsProps) {
  return (
    <div className="bg-white rounded-lg shadow p-6">
      <h2 className="text-xl font-semibold mb-4">Top Merchants</h2>

      {merchants.length === 0 ? (
        <p className="text-gray-500 text-sm">No merchant data available</p>
      ) : (
        <div className="space-y-3">
          {merchants.map((item, idx) => (
            <div key={idx} className="flex justify-between items-center pb-3 border-b last:border-0">
              <div>
                <p className="font-medium text-gray-900">{item.merchant}</p>
                <p className="text-xs text-gray-500">#{idx + 1}</p>
              </div>
              <p className="text-lg font-semibold text-gray-900">£{item.amount.toFixed(2)}</p>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
