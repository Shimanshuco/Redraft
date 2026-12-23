const db = require('../config/database');

const Approval = {
  async create({ rewriteId, revision, decision, comment, contentSnapshot, reviewerId }, tx = db) {
    await tx.query(
      `INSERT INTO approval_records (rewritten_post_id, revision, decision, comment, content_snapshot, reviewer_id)
       VALUES ($1, $2, $3, $4, $5, $6)`,
      [rewriteId, revision, decision, comment, contentSnapshot, reviewerId]
    );
  },

  async findByRewrite(rewriteId) {
    return (await db.query(
      `SELECT a.*, u.name AS reviewer_name FROM approval_records a JOIN users u ON u.id = a.reviewer_id
       WHERE a.rewritten_post_id = $1 ORDER BY a.decided_at DESC`,
      [rewriteId]
    )).rows;
  },

  async isApproved(rewriteId, revision) {
    const result = await db.query(
      `SELECT 1 FROM approval_records WHERE rewritten_post_id = $1 AND revision = $2 AND decision = 'approved'`,
      [rewriteId, revision]
    );
    return result.rows.length > 0;
  },

  async findPage({ limit, offset }) {
    const rows = await db.query(
      `SELECT a.*, u.name AS reviewer_name, r.headline FROM approval_records a
       JOIN users u ON u.id = a.reviewer_id JOIN ai_rewritten_posts r ON r.id = a.rewritten_post_id
       ORDER BY a.decided_at DESC, a.id LIMIT $1 OFFSET $2`,
      [limit, offset]
    );
    const total = await db.query('SELECT count(*)::int AS total FROM approval_records');
    return { rows: rows.rows, total: total.rows[0].total };
  },
};

module.exports = Approval;
