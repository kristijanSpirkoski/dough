import { db } from '@/db';
import { categories, subcategories, transactions } from '@/db/schema';
import { eq } from 'drizzle-orm';

export async function GET() {
  try {
    const allCategories = await db.query.categories.findMany({
      columns: { id: true, name: true },
      with: {
        subcategories: {
          columns: { id: true, name: true },
        },
      },
    });

    return Response.json(allCategories);
  } catch (error) {
    console.error('Failed to fetch categories:', error);
    return Response.json(
      { error: 'Failed to fetch categories' },
      { status: 500 }
    );
  }
}

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const { name, subName, categoryId } = body;

    if (subName && categoryId) {
      const result = await db
        .insert(subcategories)
        .values({ name: subName, categoryId })
        .returning();
      return Response.json(result[0]);
    } else if (name) {
      const result = await db
        .insert(categories)
        .values({ name })
        .returning();
      return Response.json(result[0]);
    } else {
      return Response.json(
        { error: 'Missing required fields' },
        { status: 400 }
      );
    }
  } catch (error) {
    console.error('Failed to create category/subcategory:', error);
    return Response.json(
      { error: 'Failed to create category/subcategory' },
      { status: 500 }
    );
  }
}

export async function DELETE(request: Request) {
  try {
    const body = await request.json();
    const { id, isSubcategory } = body;

    if (isSubcategory) {
      await db.delete(subcategories).where(eq(subcategories.id, id));
    } else {
      let defaultCategory = await db.query.categories.findFirst({
        where: eq(categories.name, 'Unassigned'),
        with: { subcategories: true },
      });

      if (!defaultCategory) {
        const createdCat = await db
          .insert(categories)
          .values({ name: 'Unassigned' })
          .returning();
        defaultCategory = createdCat[0];

        const createdSub = await db
          .insert(subcategories)
          .values({ name: 'Unassigned', categoryId: defaultCategory.id })
          .returning();

        defaultCategory.subcategories = createdSub;
      }

      const defaultSubcategory = defaultCategory.subcategories[0];
      if (defaultSubcategory) {
        await db
          .update(transactions)
          .set({
            categoryId: defaultCategory.id,
            subcategoryId: defaultSubcategory.id,
          })
          .where(eq(transactions.categoryId, id));
      }

      await db.delete(categories).where(eq(categories.id, id));
    }

    return Response.json({ success: true });
  } catch (error) {
    console.error('Failed to delete category/subcategory:', error);
    return Response.json(
      { error: 'Failed to delete category/subcategory' },
      { status: 500 }
    );
  }
}
