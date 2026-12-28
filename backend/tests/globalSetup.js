import { execSync } from 'node:child_process';

// Creates the test database if needed and applies the real migrations.
export default function setup() {
  execSync('npx prisma migrate deploy', {
    env: { ...process.env, DATABASE_URL: process.env.TEST_DATABASE_URL },
    stdio: ['ignore', 'ignore', 'inherit'],
  });
}
