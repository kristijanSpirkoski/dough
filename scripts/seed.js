const postgres = require('postgres');

const categories = [
  { name: 'Food', subcategories: ['Groceries', 'Eating Out'] },
  { name: 'Transport', subcategories: ['Commute', 'Travel'] },
  { name: 'Home', subcategories: ['Bills & Rent', 'Maintenance'] },
  { name: 'Entertainment', subcategories: ['Subscriptions', 'Activities'] },
  { name: 'Income', subcategories: ['Salary', 'Other'] },
];

async function seed() {
  const client = postgres({
    host: 'aws-0-eu-west-1.pooler.supabase.com',
    port: 6543,
    database: 'postgres',
    username: 'postgres.emqnvejhmbnoexgbfkbj',
    password: '6Y/pDb*b?@R5&w6',
    ssl: 'require',
  });

  try {
    for (const cat of categories) {
      const [{ id: categoryId }] = await client`
        INSERT INTO categories (name) VALUES (${cat.name}) RETURNING id
      `;

      for (const subName of cat.subcategories) {
        await client`
          INSERT INTO subcategories (category_id, name)
          VALUES (${categoryId}, ${subName})
        `;
      }
    }
    console.log('✓ Seed data inserted successfully');
  } catch (error) {
    console.error('✗ Seeding failed:', error.message);
    process.exit(1);
  } finally {
    await client.end();
  }
}

seed();
