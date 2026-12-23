const db = require('../config/database');

const first = (result) => result.rows[0] || null;

const Destination = {
  async findAll() {
    return (await db.query(
      `SELECT d.*, u.name AS connected_by_name FROM destinations d LEFT JOIN users u ON u.id = d.connected_by
       ORDER BY d.type = 'test', d.created_at`
    )).rows;
  },

  async findById(id) {
    return first(await db.query('SELECT * FROM destinations WHERE id = $1', [id]));
  },

  async findByUrn(urn) {
    return first(await db.query('SELECT * FROM destinations WHERE linkedin_urn = $1', [urn]));
  },

  // Connecting the same account again only refreshes its token.
  async saveConnection({ name, type, urn, encryptedToken, expiresAt, connectedBy }) {
    return first(await db.query(
      `INSERT INTO destinations (name, type, linkedin_urn, access_token_encrypted, token_expires_at, connected_by)
       VALUES ($1, $2, $3, $4, $5, $6)
       ON CONFLICT (linkedin_urn) DO UPDATE
         SET name = EXCLUDED.name, access_token_encrypted = EXCLUDED.access_token_encrypted,
             token_expires_at = EXCLUDED.token_expires_at, connected_by = EXCLUDED.connected_by, is_active = true
       RETURNING *`,
      [name, type, urn, encryptedToken, expiresAt, connectedBy]
    ));
  },

  async setActive(id, isActive) {
    return first(await db.query('UPDATE destinations SET is_active = $2 WHERE id = $1 RETURNING *', [id, isActive]));
  },
};

module.exports = Destination;
