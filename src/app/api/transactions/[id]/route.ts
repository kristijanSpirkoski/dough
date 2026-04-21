import { db } from '@/db';
import { transactions } from '@/db/schema';
import { eq } from 'drizzle-orm';

export async function PATCH(
  request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;
    const body = await request.json();
    const {
      date,
      description,
      amount,
      merchant,
      notes,
      categoryId,
      subcategoryId,
      status,
    } = body;

    const updates: Record<string, any> = {};
    if (date !== undefined) updates.date = date;
    if (description !== undefined) updates.description = description;
    if (amount !== undefined) updates.amount = amount;
    if (merchant !== undefined) updates.merchant = merchant;
    if (notes !== undefined) updates.notes = notes;
    if (categoryId !== undefined) updates.categoryId = categoryId;
    if (subcategoryId !== undefined) updates.subcategoryId = subcategoryId;
    if (status !== undefined) updates.status = status;

    const updated = await db
      .update(transactions)
      .set(updates)
      .where(eq(transactions.id, id))
      .returning();

    if (!updated.length) {
      return Response.json({ error: 'Transaction not found' }, { status: 404 });
    }

    return Response.json(updated[0]);
  } catch (error) {
    console.error('Failed to update transaction:', error);
    return Response.json(
      { error: 'Failed to update transaction' },
      { status: 500 }
    );
  }
}

export async function DELETE(
  request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;
    const deleted = await db
      .delete(transactions)
      .where(eq(transactions.id, id))
      .returning();

    if (!deleted.length) {
      return Response.json({ error: 'Transaction not found' }, { status: 404 });
    }

    return Response.json({ success: true });
  } catch (error) {
    console.error('Failed to delete transaction:', error);
    return Response.json(
      { error: 'Failed to delete transaction' },
      { status: 500 }
    );
  }
}
