const db = require('../config/database');

const first = (result) => result.rows[0] || null;

const SELECT_REWRITE = `
  SELECT r.*, p.source_url, p.author_name, p.content AS source_content, p.posted_at, p.origin,
         s.name AS source_name, c.name AS created_by_name, e.name AS edited_by_name,
         d.name AS destination_name
  FROM ai_rewritten_posts r
  JOIN collected_posts p ON p.id = r.collected_post_id
  LEFT JOIN source_pages s ON s.id = p.source_page_id
  LEFT JOIN users c ON c.id = r.created_by
  LEFT JOIN users e ON e.id = r.edited_by
  LEFT JOIN destinations d ON d.id = r.destination_id`;

const Rewrite = {
  async findPage({ status = null, category = null, search = '', limit, offset }) {
    const where = `
      WHERE ($1::text IS NULL OR r.status = $1) AND r.status <> 'superseded'
        AND ($2::text IS NULL OR r.category = $2)
        AND (r.headline ILIKE $3 OR r.caption ILIKE $3 OR array_to_string(r.hashtags, ' ') ILIKE $3)`;
    const filters = [status, category, `%${search}%`];
    const rows = await db.query(
      `${SELECT_REWRITE} ${where} ORDER BY r.updated_at DESC, r.id LIMIT $4 OFFSET $5`,
      [...filters, limit, offset]
    );
    const total = await db.query(`SELECT count(*)::int AS total FROM ai_rewritten_posts r ${where}`, filters);
    return { rows: rows.rows, total: total.rows[0].total };
  },

  async findById(id, tx = db) {
    return first(await tx.query(`${SELECT_REWRITE} WHERE r.id = $1`, [id]));
  },

  async findByPost(collectedPostId) {
    return (await db.query(
      'SELECT id, version_no, status, ai_model, tone, created_at FROM ai_rewritten_posts WHERE collected_post_id = $1 ORDER BY version_no DESC',
      [collectedPostId]
    )).rows;
  },

  async findBetween(from, to) {
    return (await db.query(
      `${SELECT_REWRITE} WHERE r.scheduled_at >= $1 AND r.scheduled_at < $2 AND r.status <> 'superseded'
       ORDER BY r.scheduled_at`,
      [from, to]
    )).rows;
  },

  async findDue() {
    return (await db.query(
      `SELECT id, destination_id FROM ai_rewritten_posts
       WHERE status = 'approved' AND scheduled_at <= now() ORDER BY scheduled_at LIMIT 20`
    )).rows;
  },

  // Older versions are replaced and the new one is added in a single transaction.
  createVersion(collectedPostId, content) {
    return db.withTransaction(async (tx) => {
      // Lock the post so two people cannot create the same version number
      await tx.query('SELECT id FROM collected_posts WHERE id = $1 FOR UPDATE', [collectedPostId]);
      const busy = await tx.query(
        `SELECT 1 FROM ai_rewritten_posts WHERE collected_post_id = $1 AND status IN ('publishing', 'published')`,
        [collectedPostId]
      );
      if (busy.rows.length) return null;

      await tx.query(
        `UPDATE ai_rewritten_posts SET status = 'superseded', scheduled_at = NULL
         WHERE collected_post_id = $1 AND status <> 'superseded'`,
        [collectedPostId]
      );
      return first(await tx.query(
        `INSERT INTO ai_rewritten_posts
           (collected_post_id, version_no, headline, caption, hashtags, tone, category, sentiment, topics, ai_model, created_by)
         SELECT $1, COALESCE(max(version_no), 0) + 1, $2, $3, $4::text[], $5, $6, $7, $8::text[], $9, $10
         FROM ai_rewritten_posts WHERE collected_post_id = $1
         RETURNING id`,
        [
          collectedPostId, content.headline, content.caption, content.hashtags, content.tone, content.category,
          content.sentiment, content.topics, content.aiModel, content.createdBy,
        ]
      ));
    });
  },

  // Any edit cancels an earlier approval, because the reviewer approved the old text.
  async updateContent(id, { revision, headline, caption, hashtags, includeAttribution, editedBy }) {
    return first(await db.query(
      `UPDATE ai_rewritten_posts
       SET headline = $3, caption = $4, hashtags = $5::text[], include_attribution = $6, edited_by = $7,
           revision = revision + 1, status = 'pending_review', scheduled_at = NULL
       WHERE id = $1 AND revision = $2 AND status IN ('pending_review', 'approved', 'rejected', 'failed')
       RETURNING id`,
      [id, revision, headline, caption, hashtags, includeAttribution, editedBy]
    ));
  },

  // Only moves the post when it is still in the state (and revision) the caller saw.
  async changeStatus(id, { from, to, revision = null }, tx = db) {
    return first(await tx.query(
      `UPDATE ai_rewritten_posts SET status = $3
       WHERE id = $1 AND status = ANY($2::text[]) AND ($4::int IS NULL OR revision = $4)
       RETURNING id, revision`,
      [id, from, to, revision]
    ));
  },

  async schedule(id, { scheduledAt, destinationId }) {
    return first(await db.query(
      `UPDATE ai_rewritten_posts SET scheduled_at = $2, destination_id = COALESCE($3, destination_id)
       WHERE id = $1 AND status = 'approved' RETURNING id`,
      [id, scheduledAt, destinationId]
    ));
  },
};

module.exports = Rewrite;
