import { db } from '@/db';
import { categories } from '@/db/schema';
import { eq } from 'drizzle-orm';

export async function GET() {
  try {
    const allCategories = await db.query.categories.findMany({
      with: {
        subcategories: true,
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
