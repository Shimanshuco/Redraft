const db = require('../config/database');

const first = (result) => result.rows[0] || null;

const SourcePage = {
  async findAll({ search = '' } = {}) {
    const result = await db.query(
      `SELECT s.*, (SELECT count(*)::int FROM collected_posts p WHERE p.source_page_id = s.id) AS post_count
       FROM source_pages s
       WHERE s.name ILIKE $1 OR s.page_url ILIKE $1
       ORDER BY s.is_active DESC, s.created_at DESC`,
      [`%${search}%`]
    );
    return result.rows;
  },

  async findActive() {
    return (await db.query('SELECT * FROM source_pages WHERE is_active ORDER BY created_at')).rows;
  },

  async findById(id) {
    return first(await db.query('SELECT * FROM source_pages WHERE id = $1', [id]));
  },

  async count() {
    return first(await db.query('SELECT count(*)::int AS total FROM source_pages')).total;
  },

  async create({ name, pageUrl, collectionMethod, linkedinUrn = null, notes = '', createdBy }) {
    return first(await db.query(
      `INSERT INTO source_pages (name, page_url, collection_method, linkedin_urn, notes, created_by)
       VALUES ($1, $2, $3, $4, $5, $6) RETURNING *`,
      [name, pageUrl, collectionMethod, linkedinUrn, notes, createdBy]
    ));
  },

  async update(id, { name, pageUrl, collectionMethod, linkedinUrn = null, notes = '' }) {
    return first(await db.query(
      `UPDATE source_pages SET name = $2, page_url = $3, collection_method = $4, linkedin_urn = $5, notes = $6
       WHERE id = $1 RETURNING *`,
      [id, name, pageUrl, collectionMethod, linkedinUrn, notes]
    ));
  },

  async setActive(id, isActive) {
    return first(await db.query('UPDATE source_pages SET is_active = $2 WHERE id = $1 RETURNING *', [id, isActive]));
  },

  async markCollected(id) {
    await db.query('UPDATE source_pages SET last_collected_at = now() WHERE id = $1', [id]);
  },
};

module.exports = SourcePage;
