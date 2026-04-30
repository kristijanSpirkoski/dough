import { db } from '@/db';
import { rawTransactions, transactions, categories, subcategories } from '@/db/schema';
import { parseCSV } from '@/lib/csv-parsers';
import { eq } from 'drizzle-orm';

export async function POST(request: Request) {
  try {
    const formData = await request.formData();
    const file = formData.get('file') as File;
    const bankSource = formData.get('bankSource') as string;

    if (!file) {
      return Response.json({ error: 'No file provided' }, { status: 400 });
    }

    if (!['barclays', 'amex', 'revolut'].includes(bankSource)) {
      return Response.json({ error: 'Invalid bank source' }, { status: 400 });
    }

    const csvContent = await file.text();
    const parsedData = parseCSV(csvContent, bankSource as any);

    if (parsedData.length === 0) {
      return Response.json({ error: 'No valid transactions found in CSV' }, { status: 400 });
    }

    // Get first category and its first subcategory for pending transactions
    const defaultCategory = await db.query.categories.findFirst();
    if (!defaultCategory) {
      return Response.json(
        { error: 'No categories found. Please seed categories first.' },
        { status: 400 }
      );
    }

    const defaultSubcategory = await db.query.subcategories.findFirst({
      where: eq(subcategories.categoryId, defaultCategory.id),
    });
    if (!defaultSubcategory) {
      return Response.json(
        { error: 'No subcategories found for default category.' },
        { status: 400 }
      );
    }

    let importedCount = 0;
    const results: any[] = [];

    for (const row of parsedData) {
      try {
        // Insert into raw_transactions
        const [rawTx] = await db
          .insert(rawTransactions)
          .values({
            bankSource: bankSource as any,
            rawData: row.rawData,
          })
          .returning();

        // Create pending transaction from raw transaction
        const [tx] = await db
          .insert(transactions)
          .values({
            rawTransactionId: rawTx.id,
            date: row.date,
            description: row.description,
            amount: row.amount,
            merchant: row.merchant || null,
            bankSource: bankSource as any,
            categoryId: defaultCategory.id,
            subcategoryId: defaultSubcategory.id,
            status: 'pending',
          })
          .returning();

        results.push({ raw: rawTx.id, transaction: tx.id });
        importedCount++;
      } catch (error) {
        console.error('Error importing transaction:', error);
      }
    }

    return Response.json(
      {
        success: true,
        importedCount,
        totalRows: parsedData.length,
        results,
      },
      { status: 201 }
    );
  } catch (error) {
    console.error('CSV import error:', error);
    return Response.json(
      { error: 'Failed to import CSV', details: (error as Error).message },
      { status: 500 }
    );
  }
}
