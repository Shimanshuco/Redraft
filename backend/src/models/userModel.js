const db = require('../config/database');

const first = (result) => result.rows[0] || null;

const User = {
  async findById(id) {
    return first(await db.query('SELECT * FROM users WHERE id = $1', [id]));
  },

  async findByEmail(email) {
    return first(await db.query('SELECT * FROM users WHERE email = $1', [email]));
  },

  async findAll() {
    return (await db.query('SELECT * FROM users ORDER BY created_at')).rows;
  },

  async create({ name, email, role, passwordHash = null, authUserId = null }) {
    return first(await db.query(
      `INSERT INTO users (name, email, role, password_hash, auth_user_id)
       VALUES ($1, $2, $3, $4, $5) RETURNING *`,
      [name, email, role, passwordHash, authUserId]
    ));
  },

  async update(id, { name, role, isActive }) {
    return first(await db.query(
      `UPDATE users SET name = COALESCE($2, name), role = COALESCE($3, role),
              is_active = COALESCE($4, is_active)
       WHERE id = $1 RETURNING *`,
      [id, name ?? null, role ?? null, isActive ?? null]
    ));
  },
};

module.exports = User;
