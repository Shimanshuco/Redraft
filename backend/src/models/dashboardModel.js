const db = require('../config/database');

const Dashboard = {
  async getCounts() {
    return (await db.query(`
      SELECT
        (SELECT count(*)::int FROM source_pages) AS sources,
        (SELECT count(*)::int FROM source_pages WHERE is_active) AS active_sources,
        (SELECT count(*)::int FROM collected_posts) AS collected,
        (SELECT count(*)::int FROM collected_posts p
           WHERE NOT EXISTS (SELECT 1 FROM ai_rewritten_posts r WHERE r.collected_post_id = p.id)) AS not_rewritten,
        (SELECT count(*)::int FROM ai_rewritten_posts WHERE status = 'pending_review') AS pending,
        (SELECT count(*)::int FROM ai_rewritten_posts WHERE status = 'approved') AS approved,
        (SELECT count(*)::int FROM ai_rewritten_posts WHERE status = 'approved' AND scheduled_at IS NOT NULL) AS scheduled,
        (SELECT count(*)::int FROM ai_rewritten_posts WHERE status = 'published') AS published,
        (SELECT count(*)::int FROM ai_rewritten_posts WHERE status = 'failed') AS failed`)).rows[0];
  },

  async getRecentActivity() {
    return (await db.query(`
      SELECT * FROM (
        SELECT 'collected' AS type, p.author_name AS title, u.name AS person, p.created_at AS happened_at, NULL::uuid AS rewrite_id
        FROM collected_posts p LEFT JOIN users u ON u.id = p.submitted_by
        UNION ALL
        SELECT a.decision, r.headline, u.name, a.decided_at, r.id
        FROM approval_records a JOIN ai_rewritten_posts r ON r.id = a.rewritten_post_id JOIN users u ON u.id = a.reviewer_id
        UNION ALL
        SELECT CASE l.status WHEN 'success' THEN 'published' ELSE 'publish_failed' END, r.headline, u.name, l.started_at, r.id
        FROM publishing_logs l JOIN ai_rewritten_posts r ON r.id = l.rewritten_post_id LEFT JOIN users u ON u.id = l.published_by
        WHERE l.status <> 'started'
      ) activity ORDER BY happened_at DESC LIMIT 8`)).rows;
  },
};

module.exports = Dashboard;
