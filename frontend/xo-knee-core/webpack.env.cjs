/**
 * webpack.env.cjs — inject XO_* client env vars into the bundle.
 *
 * This project builds with WEBPACK (not Vite), so `import.meta.env` is not
 * populated by any tool automatically. This helper reads XO_* variables from
 * the shell env and a local .env file and exposes them to client code as
 * `import.meta.env.XO_*` via webpack DefinePlugin.
 *
 * Only variables prefixed with XO_ are exposed to the browser (so we never leak
 * unrelated shell env). No extra dependency: a tiny .env parser is inline.
 */
const fs = require('fs');
const path = require('path');
const webpack = require('webpack');

const PREFIX = 'XO_';

/** Minimal .env parser: KEY=VALUE lines, ignores blanks/comments, trims quotes. */
function parseEnvFile(file) {
  const out = {};
  if (!fs.existsSync(file)) return out;
  for (const rawLine of fs.readFileSync(file, 'utf8').split('\n')) {
    const line = rawLine.trim();
    if (!line || line.startsWith('#')) continue;
    const eq = line.indexOf('=');
    if (eq === -1) continue;
    const key = line.slice(0, eq).trim();
    let val = line.slice(eq + 1).trim();
    if ((val.startsWith('"') && val.endsWith('"')) || (val.startsWith("'") && val.endsWith("'"))) {
      val = val.slice(1, -1);
    }
    out[key] = val;
  }
  return out;
}

/**
 * Build the DefinePlugin that defines `import.meta.env` with the collected
 * XO_ vars plus MODE. Shell env wins over .env file.
 */
function envDefinePlugin(mode) {
  const fromFiles = {
    ...parseEnvFile(path.resolve(__dirname, '.env')),
    ...parseEnvFile(path.resolve(__dirname, '.env.local')),
  };
  const merged = { ...fromFiles, ...process.env };

  // Plain string values; the single JSON.stringify below quotes them once.
  const clientEnv = { MODE: mode || process.env.NODE_ENV || 'development' };
  for (const [key, value] of Object.entries(merged)) {
    if (key.startsWith(PREFIX)) {
      clientEnv[key] = value;
    }
  }

  return new webpack.DefinePlugin({
    'import.meta.env': JSON.stringify(clientEnv),
  });
}

module.exports = { envDefinePlugin };
