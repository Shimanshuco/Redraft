const db = require('../config/database');

const first = (result) => result.rows[0] || null;

const PublishingLog = {
  async start({ rewriteId, destinationId, mode, triggerType, publishedBy }, tx = db) {
    return first(await tx.query(
      `INSERT INTO publishing_logs (rewritten_post_id, destination_id, mode, trigger_type, published_by, attempt_no)
       SELECT $1, $2, $3, $4, $5, COALESCE(max(attempt_no), 0) + 1
       FROM publishing_logs WHERE rewritten_post_id = $1 RETURNING *`,
      [rewriteId, destinationId, mode, triggerType, publishedBy]
    ));
  },

  async finish(id, { status, postId = null, postUrl = null, errorMessage = null }, tx = db) {
    await tx.query(
      `UPDATE publishing_logs SET status = $2, linkedin_post_id = $3, linkedin_post_url = $4,
              error_message = $5, finished_at = now() WHERE id = $1`,
      [id, status, postId, postUrl, errorMessage]
    );
  },

  // Looks across all AI versions of the same source post.
  async lastForSourcePost(collectedPostId) {
    return first(await db.query(
      `SELECT l.* FROM publishing_logs l JOIN ai_rewritten_posts r ON r.id = l.rewritten_post_id
       WHERE r.collected_post_id = $1 ORDER BY l.started_at DESC LIMIT 1`,
      [collectedPostId]
    ));
  },

  async findByRewrite(rewriteId) {
    return (await db.query(
      `SELECT l.*, d.name AS destination_name, u.name AS published_by_name FROM publishing_logs l
       LEFT JOIN destinations d ON d.id = l.destination_id LEFT JOIN users u ON u.id = l.published_by
       WHERE l.rewritten_post_id = $1 ORDER BY l.attempt_no DESC`,
      [rewriteId]
    )).rows;
  },

  async findPage({ limit, offset }) {
    const rows = await db.query(
      `SELECT l.*, d.name AS destination_name, u.name AS published_by_name, r.headline
       FROM publishing_logs l JOIN ai_rewritten_posts r ON r.id = l.rewritten_post_id
       LEFT JOIN destinations d ON d.id = l.destination_id LEFT JOIN users u ON u.id = l.published_by
       ORDER BY l.started_at DESC, l.id LIMIT $1 OFFSET $2`,
      [limit, offset]
    );
    const total = await db.query('SELECT count(*)::int AS total FROM publishing_logs');
    return { rows: rows.rows, total: total.rows[0].total };
  },

  // If the server stopped in the middle of publishing, the result is not known.
  recoverInterrupted() {
    return db.withTransaction(async (tx) => {
      const stuck = await tx.query(
        `UPDATE publishing_logs SET status = 'unknown', finished_at = now(),
                error_message = 'The server stopped before LinkedIn answered'
         WHERE status = 'started' AND started_at < now() - interval '10 minutes' RETURNING rewritten_post_id`
      );
      const ids = stuck.rows.map((row) => row.rewritten_post_id);
      if (ids.length) {
        await tx.query(
          `UPDATE ai_rewritten_posts SET status = 'failed' WHERE id = ANY($1::uuid[]) AND status = 'publishing'`,
          [ids]
        );
      }
      return ids.length;
    });
  },
};

module.exports = PublishingLog;
