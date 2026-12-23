const db = require('../config/database');

const first = (result) => result.rows[0] || null;

// Adds the source page name and the newest AI version to each post.
const SELECT_POST = `
  SELECT p.*, s.name AS source_name, u.name AS submitted_by_name,
         r.id AS rewrite_id, r.status AS rewrite_status, r.version_no AS rewrite_version, r.category
  FROM collected_posts p
  LEFT JOIN source_pages s ON s.id = p.source_page_id
  LEFT JOIN users u ON u.id = p.submitted_by
  LEFT JOIN LATERAL (
    SELECT id, status, version_no, category FROM ai_rewritten_posts
    WHERE collected_post_id = p.id ORDER BY version_no DESC LIMIT 1
  ) r ON true`;

const CollectedPost = {
  async findPage({ search = '', sourceId = null, state = null, limit, offset }) {
    const where = `
      WHERE (p.content ILIKE $1 OR p.author_name ILIKE $1)
        AND ($2::uuid IS NULL OR p.source_page_id = $2)
        AND ($3::text IS NULL OR ($3 = 'new' AND r.id IS NULL) OR ($3 = 'rewritten' AND r.id IS NOT NULL))`;
    const filters = [`%${search}%`, sourceId, state];
    const rows = await db.query(
      `${SELECT_POST} ${where} ORDER BY p.created_at DESC, p.id LIMIT $4 OFFSET $5`,
      [...filters, limit, offset]
    );
    const total = await db.query(`SELECT count(*)::int AS total FROM (${SELECT_POST} ${where}) matches`, filters);
    return { rows: rows.rows, total: total.rows[0].total };
  },

  async findById(id) {
    return first(await db.query(`${SELECT_POST} WHERE p.id = $1`, [id]));
  },

  async findDuplicate({ urlKey, contentHash }) {
    return first(await db.query(
      `SELECT id, url_key, content_hash FROM collected_posts WHERE url_key = $1 OR content_hash = $2 LIMIT 1`,
      [urlKey, contentHash]
    ));
  },

  // Returns null when the post is already stored. The unique constraints decide, so two
  // people adding the same post at the same moment cannot both succeed.
  async createIfNew(post) {
    return first(await db.query(
      `INSERT INTO collected_posts
         (source_page_id, collection_run_id, source_url, url_key, author_name, content, content_hash,
          posted_at, origin, permission_confirmed, permission_note, submitted_by)
       VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, $12)
       ON CONFLICT DO NOTHING RETURNING *`,
      [
        post.sourcePageId ?? null, post.collectionRunId ?? null, post.sourceUrl, post.urlKey, post.authorName,
        post.content, post.contentHash, post.postedAt ?? null, post.origin,
        post.permissionConfirmed ?? false, post.permissionNote ?? '', post.submittedBy ?? null,
      ]
    ));
  },
};

module.exports = CollectedPost;
