#!/usr/bin/env node
// One-command local setup: `npm run setup`
//
// 1. Creates .env from .env-sample with a random database password
//    (an existing .env is kept; only missing database keys are added).
// 2. Starts PostgreSQL with Docker Compose (compose.yaml).
// 3. Runs the database migrations and seeders.
//
// Safe to run again: existing settings, data and seeds are left alone.

import { execFileSync, spawnSync } from 'node:child_process';
import { randomBytes } from 'node:crypto';
import { existsSync, readFileSync, writeFileSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const envPath = path.join(root, '.env');
const samplePath = path.join(root, '.env-sample');

const step = (msg) => console.log(`\n▶ ${msg}`);
const fail = (msg) => {
  console.error(`\n✖ ${msg}`);
  process.exit(1);
};

function run(cmd, args, opts = {}) {
  const res = spawnSync(cmd, args, { cwd: root, stdio: 'inherit', ...opts });
  if (res.error) fail(`Could not run ${cmd}: ${res.error.message}`);
  if (res.status !== 0) fail(`${cmd} ${args.join(' ')} failed (exit ${res.status})`);
}

// --- Node -------------------------------------------------------------------
const [major, minor] = process.versions.node.split('.').map(Number);
if (major < 22 || (major === 22 && minor < 12)) {
  fail(`Node.js 22.12 or newer is needed (found ${process.versions.node}).`);
}

// --- .env -------------------------------------------------------------------
function parseEnv(text) {
  const out = {};
  for (const line of text.split('\n')) {
    const m = line.match(/^\s*([A-Za-z_][A-Za-z0-9_]*)\s*=\s*(.*)$/);
    if (m) out[m[1]] = m[2].trim().replace(/^(['"])(.*)\1$/, '$2');
  }
  return out;
}

step('Checking .env');
if (!existsSync(envPath)) {
  const password = randomBytes(24).toString('base64url');
  const text = readFileSync(samplePath, 'utf8').replaceAll('CHANGE_ME', password);
  writeFileSync(envPath, text, { mode: 0o600 });
  console.log('  Created .env with a random database password.');
} else {
  const current = parseEnv(readFileSync(envPath, 'utf8'));
  const sample = parseEnv(readFileSync(samplePath, 'utf8'));
  const db = {
    DB_USER: current.DB_USER || sample.DB_USER,
    DB_PASSWORD: current.DB_PASSWORD || randomBytes(24).toString('base64url'),
    DB_NAME: current.DB_NAME || sample.DB_NAME,
    DB_PORT: current.DB_PORT || sample.DB_PORT,
  };
  const missing = Object.keys(db).filter((k) => !current[k]);
  if (!current.DBURL_dev) {
    db.DBURL_dev = `'postgres://${db.DB_USER}:${db.DB_PASSWORD}@localhost:${db.DB_PORT}/${db.DB_NAME}'`;
    missing.push('DBURL_dev');
  }
  if (missing.length > 0) {
    const lines = missing.map((k) => `${k}=${db[k]}`).join('\n');
    const text = readFileSync(envPath, 'utf8').replace(/\n*$/, '\n');
    writeFileSync(envPath, `${text}\n# Added by npm run setup\n${lines}\n`, { mode: 0o600 });
    console.log(`  Added to .env: ${missing.join(', ')}`);
  } else {
    console.log('  .env is complete; leaving it as it is.');
  }
}

const env = parseEnv(readFileSync(envPath, 'utf8'));
const expected = `@localhost:${env.DB_PORT}/${env.DB_NAME}`;
const usesCompose = (env.DBURL_dev || '').includes(expected);
if (!usesCompose) {
  console.log(
    `  Note: DBURL_dev does not point at the Docker database (localhost:${env.DB_PORT}/${env.DB_NAME}).\n` +
      '  Migrations will run against the database in DBURL_dev.',
  );
}

// --- Dependencies -----------------------------------------------------------
if (!existsSync(path.join(root, 'node_modules', '.bin', 'sequelize-cli'))) {
  step('Installing npm packages');
  run('npm', ['ci']);
}

// --- Database ---------------------------------------------------------------
if (usesCompose) {
  step('Starting PostgreSQL with Docker Compose');
  try {
    execFileSync('docker', ['info'], { stdio: 'ignore' });
  } catch {
    fail(
      'Docker is not running. Start Docker Desktop or OrbStack and run `npm run setup` again.\n' +
        '  To use a Postgres you already have instead, set DBURL_dev in .env to its URL.',
    );
  }
  run('docker', ['compose', 'up', '--detach', '--wait', 'db']);
}

step('Running migrations');
run('npx', ['sequelize-cli', 'db:migrate']);

step('Running seeders');
run('npx', ['sequelize-cli', 'db:seed:all']);

console.log(`
✔ Database ready.

  Start the API:      npm run server:dev
  Start the website:  npm run serve   → http://localhost:4200
`);
