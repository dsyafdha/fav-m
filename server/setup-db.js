const fs = require('fs');
const path = require('path');
require('dotenv').config({ path: path.join(__dirname, '.env') });

async function setupDatabase() {
  if (!process.env.DATABASE_URL) {
    throw new Error('DATABASE_URL belum diatur. Isi koneksi Neon PostgreSQL.');
  }

  const { Client } = require('pg');
  const client = new Client({ connectionString: process.env.DATABASE_URL });

  try {
    await client.connect();
    const schema = fs.readFileSync(path.join(__dirname, 'schema.sql'), 'utf8');
    await client.query(schema);
    console.log('Schema PostgreSQL FAV-M siap.');
  } finally {
    await client.end();
  }
}

setupDatabase().catch((error) => {
  console.error('Gagal menyiapkan database:', error.message);
  process.exitCode = 1;
});
