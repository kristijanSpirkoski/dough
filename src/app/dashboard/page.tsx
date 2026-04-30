'use client';

import { useEffect, useState } from 'react';
import SummaryCards from '@/components/dashboard/SummaryCards';
import SpendingChart from '@/components/dashboard/SpendingChart';
import CategoryChart from '@/components/dashboard/CategoryChart';
import TopMerchants from '@/components/dashboard/TopMerchants';

interface AnalyticsData {
  totalSpent: number;
  totalIncome: number;
  net: number;
  byPeriod: Array<{ name: string; spent: number; income: number }>;
  byCategory: Array<{ name: string; spent: number; income: number }>;
  topMerchants: Array<{ merchant: string; amount: number }>;
}

export default function DashboardPage() {
  const [data, setData] = useState<AnalyticsData | null>(null);
  const [loading, setLoading] = useState(true);
  const [period, setPeriod] = useState<'week' | 'month' | 'quarter' | 'year'>('month');

  useEffect(() => {
    fetchAnalytics();
  }, [period]);

  async function fetchAnalytics() {
    setLoading(true);
    try {
      const res = await fetch(`/api/analytics?period=${period}`);
      const analytics = await res.json();
      setData(analytics);
    } catch (error) {
      console.error('Failed to fetch analytics:', error);
    } finally {
      setLoading(false);
    }
  }

  if (loading) {
    return <div className="min-h-screen bg-gray-50 p-8 flex items-center justify-center">Loading...</div>;
  }

  if (!data) {
    return (
      <div className="min-h-screen bg-gray-50 p-8">
        <div className="max-w-6xl mx-auto text-center py-12">
          <p className="text-gray-600">No transaction data available. Start by importing some transactions.</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50 p-8">
      <div className="max-w-6xl mx-auto">
        <h1 className="text-3xl font-bold mb-8">Dashboard</h1>

        <SummaryCards
          totalSpent={data.totalSpent}
          totalIncome={data.totalIncome}
          net={data.net}
        />

        <SpendingChart data={data.byPeriod} period={period} onPeriodChange={setPeriod} loading={loading} />

        <div className="grid grid-cols-3 gap-8">
          <div className="col-span-2">
            <CategoryChart data={data.byCategory} />
          </div>
          <div>
            <TopMerchants merchants={data.topMerchants} />
          </div>
        </div>
      </div>
    </div>
  );
}
