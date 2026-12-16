const { Pool } = require('pg');

if (!process.env.DATABASE_URL) {
  throw new Error('DATABASE_URL belum diatur. Isi koneksi Neon PostgreSQL.');
}

const pool = new Pool({
  connectionString: process.env.DATABASE_URL,
  max: 1,
  idleTimeoutMillis: 10000,
  allowExitOnIdle: true
});

function postgresQuery(sql) {
  let index = 0;
  return sql.replace(/\?/g, () => `$${++index}`);
}

function prepare(sql) {
  const query = postgresQuery(sql);
  return {
    async get(...params) {
      const result = await pool.query(query, params);
      return result.rows[0];
    },
    async all(...params) {
      const result = await pool.query(query, params);
      return result.rows;
    },
    async run(...params) {
      const result = await pool.query(query, params);
      return {
        lastInsertRowid: result.rows[0]?.id,
        changes: result.rowCount
      };
    }
  };
}

module.exports = { prepare, pool };
