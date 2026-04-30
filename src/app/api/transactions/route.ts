import { db } from '@/db';
import { transactions, categories, subcategories } from '@/db/schema';
import { eq, desc, and, gte, lte, ilike } from 'drizzle-orm';

export async function GET(request: Request) {
  try {
    const { searchParams } = new URL(request.url);
    const categoryId = searchParams.get('categoryId');
    const subcategoryId = searchParams.get('subcategoryId');
    const status = searchParams.get('status');
    const startDate = searchParams.get('startDate');
    const endDate = searchParams.get('endDate');
    const merchant = searchParams.get('merchant');
    const bankSource = searchParams.get('bankSource');

    let query = db.query.transactions.findMany({
      with: {
        category: true,
        subcategory: true,
      },
      orderBy: [desc(transactions.date)],
    });

    const where = [];
    if (categoryId) where.push(eq(transactions.categoryId, categoryId));
    if (subcategoryId)
      where.push(eq(transactions.subcategoryId, subcategoryId));
    if (status) where.push(eq(transactions.status, status as any));
    if (startDate)
      where.push(gte(transactions.date, startDate));
    if (endDate)
      where.push(lte(transactions.date, endDate));
    if (bankSource) where.push(eq(transactions.bankSource, bankSource as any));
    if (merchant) where.push(ilike(transactions.merchant, `%${merchant}%`));

    if (where.length > 0) {
      const results = await db
        .select()
        .from(transactions)
        .where(and(...where))
        .orderBy(desc(transactions.date));

      const enriched = await Promise.all(
        results.map(async (tx) => ({
          ...tx,
          category: await db.query.categories.findFirst({
            where: eq(categories.id, tx.categoryId),
          }),
          subcategory: await db.query.subcategories.findFirst({
            where: eq(subcategories.id, tx.subcategoryId),
          }),
        }))
      );

      return Response.json(enriched);
    }

    const all = await db.query.transactions.findMany({
      with: {
        category: true,
        subcategory: true,
      },
      orderBy: [desc(transactions.date)],
    });

    return Response.json(all);
  } catch (error) {
    console.error('Failed to fetch transactions:', error);
    return Response.json(
      { error: 'Failed to fetch transactions' },
      { status: 500 }
    );
  }
}

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const {
      date,
      description,
      amount,
      merchant,
      notes,
      bankSource,
      categoryId,
      subcategoryId,
    } = body;

    if (!date || !description || !amount || !categoryId || !subcategoryId) {
      return Response.json(
        { error: 'Missing required fields' },
        { status: 400 }
      );
    }

    const newTransaction = await db
      .insert(transactions)
      .values({
        date,
        description,
        amount,
        merchant: merchant || null,
        notes: notes || null,
        bankSource: bankSource || 'barclays',
        categoryId,
        subcategoryId,
        status: 'categorized',
      })
      .returning();

    return Response.json(newTransaction[0], { status: 201 });
  } catch (error) {
    console.error('Failed to create transaction:', error);
    return Response.json(
      { error: 'Failed to create transaction' },
      { status: 500 }
    );
  }
}
