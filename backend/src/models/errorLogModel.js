const db = require('../config/database');

const ErrorLog = {
  // Logging must never cause a second failure, so problems here only go to the console.
  async record(area, error, { userId = null, ...details } = {}) {
    try {
      await db.query('INSERT INTO error_logs (area, message, details, user_id) VALUES ($1, $2, $3::jsonb, $4)', [
        area, String(error.message || error).slice(0, 1000), JSON.stringify(details), userId,
      ]);
    } catch (loggingError) {
      console.error('Could not save the error log:', loggingError.message);
    }
  },

  async findPage({ limit, offset }) {
    const rows = await db.query(
      `SELECT l.*, u.name AS user_name FROM error_logs l LEFT JOIN users u ON u.id = l.user_id
       ORDER BY l.created_at DESC, l.id LIMIT $1 OFFSET $2`,
      [limit, offset]
    );
    const total = await db.query('SELECT count(*)::int AS total FROM error_logs');
    return { rows: rows.rows, total: total.rows[0].total };
  },
};

module.exports = ErrorLog;
