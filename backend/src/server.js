const env = require('./config/env');
const db = require('./config/database');
const app = require('./app');
const { startScheduler } = require('./jobs/scheduler');

async function start() {
  try {
    await db.query('SELECT 1 FROM users LIMIT 1');
  } catch (error) {
    console.error(`The database is not ready (${error.message}). Run: npm run db:setup`);
    process.exit(1);
  }

  const server = app.listen(env.PORT, () => {
    console.log(`API is running on http://localhost:${env.PORT}`);
    console.log(`  Database : ${env.DATABASE_URL ? 'PostgreSQL' : 'local (backend/.data)'}`);
    console.log(`  Sign in  : ${env.useSupabaseAuth ? 'Supabase Auth' : 'local passwords'}`);
    console.log(`  AI       : ${env.hasOpenAI ? env.OPENAI_MODEL : 'demo writer (no OpenAI key)'}`);
    console.log(`  LinkedIn : ${env.hasLinkedIn ? 'connected app' : 'test destination only'}`);
  });
  if (env.ENABLE_SCHEDULER) startScheduler();

  const stop = () => server.close(() => db.close().then(() => process.exit(0)));
  process.on('SIGINT', stop);
  process.on('SIGTERM', stop);
}

start();
