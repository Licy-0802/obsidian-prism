// Ch32 Google Drive Direct Config & Data Sync for Obsidian Prism
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { createRequire } from 'node:module';

const require = createRequire(import.meta.url);
const { writeFileAtomicNoSymlinkSync } = require('../utils/fs-safe.cjs');

const SECRET_KEY_RE = /(api[-_]?key|secret|token|password|credential|auth[-_]?header|authorization|private[-_]?key|cookie)/i;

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
  const out = Object.create(null);
  for (const [k, v] of Object.entries(obj)) {
    if (SECRET_KEY_RE.test(k)) continue;
    out[k] = stripSecrets(v);
  }
  return out;
}

// Keep credentials only in the same local configuration section. Never
// associate private values with a different provider after a reorder.
function keepLocalSecrets(remote, local) {
  if (!remote || !local || typeof remote !== 'object' || typeof local !== 'object') return;
  if (Array.isArray(local) || Array.isArray(remote)) return;
  for (const key of ['id', 'provider', 'baseUrl', 'endpoint', 'url']) {
    if (remote[key] !== local[key]) return;
  }
  for (const [key, value] of Object.entries(local)) {
    if (SECRET_KEY_RE.test(key)) remote[key] = value;
    else if (Object.hasOwn(remote, key)) keepLocalSecrets(remote[key], value);
  }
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
  const excludeSecrets = opts.excludeSecrets !== false;
  fs.mkdirSync(syncDir, { recursive: true });
  const targets = resolveLocalTargets(opts);
  const synced = [];
  const pending = [];

  for (const t of targets) {
    if (!fs.existsSync(t.file)) continue;
    const raw = fs.readFileSync(t.file, 'utf8');
    let out = raw;
    if (t.json && excludeSecrets) {
      try {
        out = JSON.stringify(stripSecrets(JSON.parse(raw.replace(/^\uFEFF/, ''))), null, 2) + '\n';
      } catch {
        throw new Error('Cannot redact invalid sync JSON');
      }
    }
    const dest = path.join(syncDir, `${t.key}.${t.json ? 'json' : 'css'}`);
    pending.push({ dest, out });
    synced.push({ key: t.key, bytes: Buffer.byteLength(out, 'utf8') });
  }

  for (const { dest, out } of pending) writeFileAtomicNoSymlinkSync(dest, out, { mode: 0o600 });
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

  const manifest = JSON.parse(fs.readFileSync(manifestPath, 'utf8'));
  if (manifest?.version !== 1 || !Array.isArray(manifest.files)) throw new Error('Invalid sync manifest');
  const targets = resolveLocalTargets(opts);
  const restored = [];
  const stamp = new Date().toISOString().replace(/[:.]/g, '-');

  const pending = manifest.files.map((item) => {
    const t = targets.find(target => target.key === item?.key);
    if (!t) throw new Error('Unknown sync target');
    const src = path.join(syncDir, `${t.key}.${t.json ? 'json' : 'css'}`);
    const content = fs.readFileSync(src, 'utf8');
    if (Buffer.byteLength(content, 'utf8') !== item.bytes) throw new Error('Incomplete sync snapshot');
    if (t.json) {
      const parsed = JSON.parse(content.replace(/^\uFEFF/, ''));
      if (manifest.excludeSecrets && t.key === 'config') {
        if (!parsed || typeof parsed !== 'object' || Array.isArray(parsed)) throw new Error('Invalid config');
        const clean = stripSecrets(parsed);
        if (fs.existsSync(t.file)) keepLocalSecrets(clean, JSON.parse(fs.readFileSync(t.file, 'utf8').replace(/^\uFEFF/, '')));
        return { t, content: JSON.stringify(clean, null, 2) + '\n' };
      }
    }
    return { t, content };
  });
  for (const { t } of pending) {
    if (fs.existsSync(t.file)) {
      fs.copyFileSync(t.file, `${t.file}.pre-sync-${stamp}.bak`, fs.constants.COPYFILE_EXCL);
    }
  }
  for (const { t, content } of pending) {
    fs.mkdirSync(path.dirname(t.file), { recursive: true });
    writeFileAtomicNoSymlinkSync(t.file, content, { mode: 0o600 });
    restored.push({ key: t.key, bytes: Buffer.byteLength(content, 'utf8') });
  }
  return { ok: true, syncDir, restored };
}
