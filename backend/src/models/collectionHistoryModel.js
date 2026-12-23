const db = require('../config/database');

const first = (result) => result.rows[0] || null;

const CollectionHistory = {
  // Returns null when today's scheduled run already exists.
  async start({ triggerType, runDate, startedBy = null }) {
    return first(await db.query(
      `INSERT INTO collection_history (trigger_type, run_date, started_by) VALUES ($1, $2, $3)
       ON CONFLICT DO NOTHING RETURNING *`,
      [triggerType, runDate, startedBy]
    ));
  },

  async finish(id, { status, sourcesChecked, postsCollected, duplicates, errors, details }) {
    return first(await db.query(
      `UPDATE collection_history SET status = $2, sources_checked = $3, posts_collected = $4, duplicates = $5,
              errors = $6, details = $7::jsonb, finished_at = now() WHERE id = $1 RETURNING *`,
      [id, status, sourcesChecked, postsCollected, duplicates, errors, JSON.stringify(details)]
    ));
  },

  async findPage({ limit, offset }) {
    const rows = await db.query(
      `SELECT h.*, u.name AS started_by_name FROM collection_history h LEFT JOIN users u ON u.id = h.started_by
       ORDER BY h.started_at DESC, h.id LIMIT $1 OFFSET $2`,
      [limit, offset]
    );
    const total = await db.query('SELECT count(*)::int AS total FROM collection_history');
    return { rows: rows.rows, total: total.rows[0].total };
  },

  async failInterrupted() {
    await db.query(
      `UPDATE collection_history SET status = 'failed', finished_at = now()
       WHERE status = 'running' AND started_at < now() - interval '30 minutes'`
    );
  },
};

module.exports = CollectionHistory;
