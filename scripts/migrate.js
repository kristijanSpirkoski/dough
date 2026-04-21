const postgres = require('postgres');
const fs = require('fs');

async function runMigration() {
  const client = postgres({
    host: 'aws-0-eu-west-1.pooler.supabase.com',
    port: 6543,
    database: 'postgres',
    username: 'postgres.emqnvejhmbnoexgbfkbj',
    password: '6Y/pDb*b?@R5&w6',
    ssl: 'require',
    idle_timeout: 60,
  });

  try {
    const migrationSQL = fs.readFileSync('/tmp/migration.sql', 'utf-8');
    const statements = migrationSQL.split(';').filter(s => s.trim());

    for (const statement of statements) {
      if (statement.trim()) {
        console.log('Executing:', statement.substring(0, 50) + '...');
        await client.unsafe(statement);
      }
    }

    console.log('✓ Migration completed successfully');
  } catch (error) {
    console.error('✗ Migration failed:', error.message);
    process.exit(1);
  } finally {
    await client.end();
  }
}

runMigration();
