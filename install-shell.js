#!/usr/bin/env node
// Install shell for book-catalog-shell
const { execSync } = require('child_process');
const path = require('path');

const cwd = path.resolve(__dirname);
console.log(`[install-shell] cwd=${cwd}`);

try {
  // Check Node version
  const nodeVer = execSync('node --version', { cwd, encoding: 'utf8' }).trim();
  console.log(`[install-shell] Node: ${nodeVer}`);

  // Check npm version
  const npmVer = execSync('npm --version', { cwd, encoding: 'utf8' }).trim();
  console.log(`[install-shell] npm: ${npmVer}`);

  // Check if package.json exists
  const fs = require('fs');
  const pkgPath = path.join(cwd, 'package.json');
  if (!fs.existsSync(pkgPath)) {
    console.log('[install-shell] ERROR: package.json not found');
    process.exit(1);
  }
  console.log('[install-shell] package.json found');

  // Install dependencies
  console.log('[install-shell] Running npm install...');
  execSync('npm install', { cwd, stdio: 'inherit' });
  console.log('[install-shell] npm install complete');

  // Check installed deps
  const installed = execSync('npm ls --depth=0', { cwd, encoding: 'utf8' });
  console.log('[install-shell] Installed packages:');
  console.log(installed);

  console.log('[install-shell] Done');
} catch (err) {
  console.error('[install-shell] Error:', err.message);
  process.exit(1);
}
