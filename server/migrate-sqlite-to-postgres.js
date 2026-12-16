const fs = require('fs');
const path = require('path');
require('dotenv').config({ path: path.join(__dirname, '.env') });

const TABLES = {
  users: ['id', 'email', 'password_hash', 'name', 'birthday', 'school', 'year_level', 'card_color', 'photo', 'created_at'],
  sessions: ['token', 'user_id', 'created_at'],
  tasks: ['id', 'user_id', 'text', 'quadrant', 'done', 'created_at'],
  moods: ['id', 'user_id', 'mood_text', 'mood_label', 'energy_level', 'reflection', 'action_advice', 'created_at']
};

async function migrate() {
  if (!process.env.DATABASE_URL) {
    throw new Error('DATABASE_URL belum diatur. Isi koneksi Neon PostgreSQL.');
  }

  const sqlitePath = path.join(__dirname, 'data', 'favm.db');
  if (!fs.existsSync(sqlitePath)) {
    throw new Error(`Database SQLite tidak ditemukan: ${sqlitePath}`);
  }

  const { DatabaseSync } = require('node:sqlite');
  const { Client } = require('pg');
  const sqlite = new DatabaseSync(sqlitePath, { readOnly: true });
  const client = new Client({ connectionString: process.env.DATABASE_URL });
  let transactionOpen = false;

  try {
    await client.connect();
    const schema = fs.readFileSync(path.join(__dirname, 'schema.sql'), 'utf8');
    await client.query(schema);

    await client.query('BEGIN');
    transactionOpen = true;
    for (const table of Object.keys(TABLES)) {
      const { rows } = await client.query(`SELECT COUNT(*)::int AS count FROM ${table}`);
      if (rows[0].count > 0) {
        throw new Error(`Tabel ${table} di PostgreSQL sudah berisi data. Migrasi dibatalkan agar data tujuan tidak tertimpa.`);
      }
    }

    const totals = {};
    for (const [table, columns] of Object.entries(TABLES)) {
      const rows = sqlite.prepare(`SELECT ${columns.join(', ')} FROM ${table}`).all();
      totals[table] = rows.length;

      if (rows.length === 0) continue;

      const columnSql = columns.join(', ');
      const placeholders = columns.map((_, index) => `$${index + 1}`).join(', ');
      const insert = `INSERT INTO ${table} (${columnSql}) VALUES (${placeholders})`;

      for (const row of rows) {
        await client.query(insert, columns.map((column) => row[column]));
      }
    }

    for (const table of ['users', 'tasks', 'moods']) {
      await client.query(`
        SELECT setval(
          pg_get_serial_sequence('${table}', 'id'),
          COALESCE((SELECT MAX(id) FROM ${table}), 1),
          EXISTS (SELECT 1 FROM ${table})
        )
      `);
    }

    await client.query('COMMIT');
    transactionOpen = false;
    console.log('Migrasi SQLite ke PostgreSQL selesai:', totals);
  } catch (error) {
    if (transactionOpen) await client.query('ROLLBACK');
    throw error;
  } finally {
    sqlite.close();
    await client.end();
  }
}

migrate().catch((error) => {
  console.error('Migrasi gagal:', error.message);
  process.exitCode = 1;
});
