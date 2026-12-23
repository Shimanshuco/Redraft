// Gives the models one small interface: query(sql, params) and withTransaction(work).
// With DATABASE_URL we talk to Supabase PostgreSQL. Without it we use PGlite, which is
// real PostgreSQL running inside Node, so the same schema and SQL work in both cases.
const fs = require('node:fs');
const path = require('node:path');
const env = require('./env');

let connection;

function connectToPostgres() {
  const { Pool } = require('pg');
  const isLocal = /@(localhost|127\.0\.0\.1)[:/]/.test(env.DATABASE_URL);
  let ssl = false;
  if (!isLocal) {
    // Always encrypted. The server identity is also checked when a CA file is given.
    ssl = env.DATABASE_CA_FILE
      ? { ca: fs.readFileSync(env.DATABASE_CA_FILE, 'utf8') }
      : { rejectUnauthorized: false };
  }
  const pool = new Pool({ connectionString: env.DATABASE_URL, ssl, max: 10 });
  pool.on('error', (error) => console.error('Idle database connection failed:', error.message));

  return {
    query: (sql, params) => pool.query(sql, params),
    runScript: (sql) => pool.query(sql),
    async withTransaction(work) {
      const client = await pool.connect();
      try {
        await client.query('BEGIN');
        const result = await work(client);
        await client.query('COMMIT');
        return result;
      } catch (error) {
        await client.query('ROLLBACK');
        throw error;
      } finally {
        client.release();
      }
    },
    close: () => pool.end(),
  };
}

function connectToLocalDatabase() {
  const { PGlite } = require('@electric-sql/pglite');
  const folder = path.join(__dirname, '../../.data');
  const database = env.NODE_ENV === 'test' ? new PGlite() : new PGlite(folder);

  return {
    query: (sql, params) => database.query(sql, params),
    runScript: (sql) => database.exec(sql),
    withTransaction: (work) => database.transaction(work),
    close: () => database.close(),
  };
}

function getConnection() {
  if (!connection) {
    connection = env.DATABASE_URL ? connectToPostgres() : connectToLocalDatabase();
  }
  return connection;
}

module.exports = {
  query: (sql, params) => getConnection().query(sql, params),
  runScript: (sql) => getConnection().runScript(sql),
  withTransaction: (work) => getConnection().withTransaction(work),
  close: () => getConnection().close(),
};
