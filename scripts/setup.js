// One-time setup: installs packages, creates the .env files and prepares the database.
// Written in Node (not bash) so that it also works on Windows.
const { execSync } = require('node:child_process');
const crypto = require('node:crypto');
const fs = require('node:fs');
const path = require('node:path');

const root = path.join(__dirname, '..');
const run = (command, folder = '.') =>
  execSync(command, { cwd: path.join(root, folder), stdio: 'inherit' });

function createEnvFile(folder, fill = (text) => text) {
  const target = path.join(root, folder, '.env');
  if (fs.existsSync(target)) {
    console.log(`${folder}/.env already exists, leaving it as it is`);
    return;
  }
  const example = fs.readFileSync(path.join(root, folder, '.env.example'), 'utf8');
  fs.writeFileSync(target, fill(example));
  console.log(`Created ${folder}/.env`);
}

const randomHex = () => crypto.randomBytes(32).toString('hex');

createEnvFile('backend', (text) =>
  text
    .replace(/^JWT_SECRET=.*$/m, `JWT_SECRET=${randomHex()}`)
    .replace(/^ENCRYPTION_KEY=.*$/m, `ENCRYPTION_KEY=${randomHex()}`)
    .replace(/^JOB_SECRET=.*$/m, `JOB_SECRET=${randomHex()}`)
);
createEnvFile('frontend');

run('npm install');
run('npm install', 'backend');
run('npm install', 'frontend');
run('npm run db:setup', 'backend');

console.log('\nSetup finished. Start the app with:  npm run dev');
console.log('Then open http://localhost:5173 and sign in with the ADMIN_EMAIL and ADMIN_PASSWORD from backend/.env\n');
