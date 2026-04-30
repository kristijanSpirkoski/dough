import { db } from '@/db';
import { transactions, categories, subcategories } from '@/db/schema';
import { eq } from 'drizzle-orm';

interface SplitRequest {
  parts: Array<{
    amount: string;
    description?: string;
    categoryId: string;
    subcategoryId: string;
  }>;
}

export async function POST(
  request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;
    const body: SplitRequest = await request.json();

    // Validate parts
    if (!body.parts || body.parts.length < 2) {
      return Response.json(
        { error: 'Must split into at least 2 parts' },
        { status: 400 }
      );
    }

    // Get the original transaction
    const [originalTx] = await db
      .select()
      .from(transactions)
      .where(eq(transactions.id, id));

    if (!originalTx) {
      return Response.json(
        { error: 'Transaction not found' },
        { status: 404 }
      );
    }

    // Validate amounts add up
    const totalAmount = body.parts.reduce(
      (sum, part) => sum + parseFloat(part.amount),
      0
    );

    const originalAmount = parseFloat(originalTx.amount as string);
    if (Math.abs(totalAmount - originalAmount) > 0.01) {
      return Response.json(
        {
          error: `Split amounts (${totalAmount}) must equal original amount (${originalAmount})`,
        },
        { status: 400 }
      );
    }

    // Delete original transaction
    await db.delete(transactions).where(eq(transactions.id, id));

    // Create new transactions for each part
    const newTransactions = await db
      .insert(transactions)
      .values(
        body.parts.map((part) => ({
          rawTransactionId: originalTx.rawTransactionId,
          date: originalTx.date,
          description: part.description || originalTx.description,
          amount: parseFloat(part.amount).toFixed(2),
          merchant: originalTx.merchant,
          notes: originalTx.notes,
          bankSource: originalTx.bankSource,
          categoryId: part.categoryId,
          subcategoryId: part.subcategoryId,
          status: 'categorized' as const,
          uploadedAt: originalTx.uploadedAt,
        }))
      )
      .returning();

    // Enrich transactions with category and subcategory data
    const enrichedTransactions = await Promise.all(
      newTransactions.map(async (tx) => ({
        ...tx,
        category: await db.query.categories.findFirst({
          where: eq(categories.id, tx.categoryId),
        }),
        subcategory: await db.query.subcategories.findFirst({
          where: eq(subcategories.id, tx.subcategoryId),
        }),
      }))
    );

    return Response.json(
      {
        success: true,
        splitInto: enrichedTransactions.length,
        transactions: enrichedTransactions,
      },
      { status: 201 }
    );
  } catch (error) {
    console.error('Failed to split transaction:', error);
    const errorMsg = error instanceof Error ? error.message : String(error);
    console.error('Error details:', errorMsg);
    return Response.json(
      { error: 'Failed to split transaction', details: errorMsg },
      { status: 500 }
    );
  }
}
