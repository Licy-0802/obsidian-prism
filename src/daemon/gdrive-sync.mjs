// Ch32 Google Drive Direct Config & Data Sync for Obsidian Prism
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { createRequire } from 'node:module';

const require = createRequire(import.meta.url);
const { writeFileAtomicNoSymlinkSync } = require('../utils/fs-safe.cjs');

const SECRET_KEY_RE = /(apiKey|secret|token|password|credential|authHeader)/i;

export function resolveSyncDir(customDir) {
  if (typeof customDir === 'string' && customDir.trim()) return path.resolve(customDir.trim());
  const candidates = [
    path.join(os.homedir(), '我的云端硬盘', 'Licy-Obsidian-Prism-Backup', 'sync'),
    path.join(os.homedir(), 'Google Drive', 'Licy-Obsidian-Prism-Backup', 'sync'),
  ];
  for (const c of candidates) {
    if (fs.existsSync(path.dirname(c))) return c;
  }
  return candidates[0];
}

function resolveLocalTargets(opts = {}) {
  const cfgDir = opts.configDir || path.join(os.homedir(), '.gemini', 'config');
  const pluginDir = opts.pluginDir || path.join(cfgDir, 'plugins', 'obsidian-prism');
  return [
    { key: 'config', file: path.join(pluginDir, 'config.json'), json: true },
    { key: 'partitions', file: path.join(pluginDir, 'project-partitions.json'), json: true },
    { key: 'bookmarks', file: path.join(cfgDir, 'obsidian-prism-bookmarks.json'), json: true },
    { key: 'customCss', file: path.join(pluginDir, 'custom.css'), json: false },
  ];
}

function stripSecrets(obj) {
  if (Array.isArray(obj)) return obj.map(stripSecrets);
  if (!obj || typeof obj !== 'object') return obj;
  const out = {};
  for (const [k, v] of Object.entries(obj)) {
    if (SECRET_KEY_RE.test(k)) continue;
    out[k] = stripSecrets(v);
  }
  return out;
}

export function getGdriveSyncStatus(opts = {}) {
  const syncDir = resolveSyncDir(opts.syncDir);
  const driveRootExists = fs.existsSync(path.dirname(path.dirname(syncDir)));
  const manifestPath = path.join(syncDir, 'sync-manifest.json');
  let manifest = null;
  if (fs.existsSync(manifestPath)) {
    try { manifest = JSON.parse(fs.readFileSync(manifestPath, 'utf8')); } catch {}
  }
  return {
    ok: true,
    syncDir,
    driveAvailable: driveRootExists || fs.existsSync(syncDir),
    hasSnapshot: Boolean(manifest),
    lastSyncAt: manifest?.updatedAt || null,
    lastHost: manifest?.host || '',
    excludeSecrets: Boolean(manifest?.excludeSecrets),
    files: manifest?.files || [],
  };
}

export function pushToGdriveSync(opts = {}) {
  const syncDir = resolveSyncDir(opts.syncDir);
  const excludeSecrets = Boolean(opts.excludeSecrets);
  fs.mkdirSync(syncDir, { recursive: true });
  const targets = resolveLocalTargets(opts);
  const synced = [];

  for (const t of targets) {
    if (!fs.existsSync(t.file)) continue;
    const raw = fs.readFileSync(t.file, 'utf8');
    let out = raw;
    if (t.json && excludeSecrets) {
      try { out = JSON.stringify(stripSecrets(JSON.parse(raw)), null, 2) + '\n'; } catch {}
    }
    const dest = path.join(syncDir, `${t.key}.${t.json ? 'json' : 'css'}`);
    writeFileAtomicNoSymlinkSync(dest, out, { mode: 0o600 });
    synced.push({ key: t.key, bytes: Buffer.byteLength(out, 'utf8') });
  }

  const manifest = {
    version: 1,
    updatedAt: new Date().toISOString(),
    host: os.hostname(),
    excludeSecrets,
    files: synced,
  };
  writeFileAtomicNoSymlinkSync(path.join(syncDir, 'sync-manifest.json'), JSON.stringify(manifest, null, 2) + '\n', { mode: 0o600 });
  return { ok: true, syncDir, ...manifest };
}

export function pullFromGdriveSync(opts = {}) {
  const syncDir = resolveSyncDir(opts.syncDir);
  const manifestPath = path.join(syncDir, 'sync-manifest.json');
  if (!fs.existsSync(manifestPath)) return { ok: false, error: 'sync_snapshot_not_found', syncDir };

  const targets = resolveLocalTargets(opts);
  const restored = [];
  const stamp = new Date().toISOString().replace(/[:.]/g, '-');

  for (const t of targets) {
    const src = path.join(syncDir, `${t.key}.${t.json ? 'json' : 'css'}`);
    if (!fs.existsSync(src)) continue;
    const content = fs.readFileSync(src, 'utf8');
    if (t.json) {
      try { JSON.parse(content); } catch { continue; }
    }
    if (fs.existsSync(t.file)) {
      try { fs.copyFileSync(t.file, `${t.file}.pre-sync-${stamp}.bak`); } catch {}
    }
    fs.mkdirSync(path.dirname(t.file), { recursive: true });
    writeFileAtomicNoSymlinkSync(t.file, content, { mode: 0o600 });
    restored.push({ key: t.key, bytes: Buffer.byteLength(content, 'utf8') });
  }
  return { ok: true, syncDir, restored };
}
