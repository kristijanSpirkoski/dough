import { db } from '@/db';
import { transactions, categories } from '@/db/schema';
import { eq, desc } from 'drizzle-orm';

type Period = 'week' | 'month' | 'quarter' | 'year';

export async function GET(request: Request) {
  try {
    const { searchParams } = new URL(request.url);
    const period = (searchParams.get('period') || 'month') as Period;

    const allTransactions = await db.query.transactions.findMany({
      where: eq(transactions.status, 'categorized'),
      with: { category: true },
    });

    if (allTransactions.length === 0) {
      return Response.json({
        totalSpent: 0,
        totalIncome: 0,
        net: 0,
        byPeriod: [],
        byCategory: [],
        topMerchants: [],
      });
    }

    const totalSpent = allTransactions
      .filter((t) => parseFloat(t.amount as string) < 0)
      .reduce((sum, t) => sum + Math.abs(parseFloat(t.amount as string)), 0);

    const totalIncome = allTransactions
      .filter((t) => parseFloat(t.amount as string) > 0)
      .reduce((sum, t) => sum + parseFloat(t.amount as string), 0);

    const net = totalIncome - totalSpent;

    const byPeriod = groupByPeriod(allTransactions, period);
    const byCategory = groupByCategory(allTransactions);
    const topMerchants = getTopMerchants(allTransactions);

    return Response.json({
      totalSpent: parseFloat(totalSpent.toFixed(2)),
      totalIncome: parseFloat(totalIncome.toFixed(2)),
      net: parseFloat(net.toFixed(2)),
      byPeriod,
      byCategory,
      topMerchants,
    });
  } catch (error) {
    console.error('Failed to fetch analytics:', error);
    return Response.json(
      { error: 'Failed to fetch analytics' },
      { status: 500 }
    );
  }
}

function groupByPeriod(
  transactions: any[],
  period: Period
): Array<{ name: string; spent: number; income: number }> {
  const grouped: Record<string, { spent: number; income: number }> = {};

  transactions.forEach((tx) => {
    const date = new Date(tx.date);
    let key: string;

    if (period === 'week') {
      const weekStart = new Date(date);
      weekStart.setDate(date.getDate() - date.getDay());
      key = `${weekStart.toLocaleDateString('en-GB', {
        month: 'short',
        day: 'numeric',
      })}`;
    } else if (period === 'month') {
      key = date.toLocaleDateString('en-GB', { month: 'short', year: '2-digit' });
    } else if (period === 'quarter') {
      const quarter = Math.ceil((date.getMonth() + 1) / 3);
      key = `Q${quarter} ${date.getFullYear()}`;
    } else {
      key = date.getFullYear().toString();
    }

    if (!grouped[key]) {
      grouped[key] = { spent: 0, income: 0 };
    }

    const amount = parseFloat(tx.amount as string);
    if (amount < 0) {
      grouped[key].spent += Math.abs(amount);
    } else {
      grouped[key].income += amount;
    }
  });

  return Object.entries(grouped).map(([name, data]) => ({
    name,
    spent: parseFloat(data.spent.toFixed(2)),
    income: parseFloat(data.income.toFixed(2)),
  }));
}

function groupByCategory(
  transactions: any[]
): Array<{ name: string; spent: number; income: number }> {
  const grouped: Record<string, { spent: number; income: number }> = {};

  transactions.forEach((tx) => {
    const categoryName = tx.category?.name || 'Uncategorized';
    if (!grouped[categoryName]) {
      grouped[categoryName] = { spent: 0, income: 0 };
    }

    const amount = parseFloat(tx.amount as string);
    if (amount < 0) {
      grouped[categoryName].spent += Math.abs(amount);
    } else {
      grouped[categoryName].income += amount;
    }
  });

  return Object.entries(grouped)
    .map(([name, data]) => ({
      name,
      spent: parseFloat(data.spent.toFixed(2)),
      income: parseFloat(data.income.toFixed(2)),
    }))
    .sort((a, b) => b.spent - a.spent);
}

function getTopMerchants(
  transactions: any[]
): Array<{ merchant: string; amount: number }> {
  const grouped: Record<string, number> = {};

  transactions.forEach((tx) => {
    const merchant = tx.merchant || 'Unknown';
    const amount = Math.abs(parseFloat(tx.amount as string));
    grouped[merchant] = (grouped[merchant] || 0) + amount;
  });

  return Object.entries(grouped)
    .map(([merchant, amount]) => ({
      merchant,
      amount: parseFloat(amount.toFixed(2)),
    }))
    .sort((a, b) => b.amount - a.amount)
    .slice(0, 5);
}
