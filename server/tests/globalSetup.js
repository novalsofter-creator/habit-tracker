// Готовит отдельную тестовую SQLite-базу (server/prisma/test.db).
const { execSync } = require('child_process');
const fs = require('fs');
const path = require('path');

module.exports = async function globalSetup() {
  const dbPath = path.resolve(__dirname, '../prisma/test.db');
  if (fs.existsSync(dbPath)) fs.rmSync(dbPath);

  execSync('npx prisma db push --skip-generate', {
    cwd: path.resolve(__dirname, '..'),
    env: { ...process.env, DATABASE_URL: 'file:./test.db' },
    stdio: 'ignore',
  });
};
