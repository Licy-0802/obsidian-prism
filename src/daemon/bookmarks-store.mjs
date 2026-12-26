// Ch31 Message Bookmarks local persistent store (~/.gemini/config/obsidian-prism-bookmarks.json)
// Anchor deduplication, filtering, sorting, and export adapted from agy-bookmarks (MIT, Copyright (c) 2026 LNPANDY).
import { createHash, randomUUID } from 'node:crypto';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { createRequire } from 'node:module';

const require = createRequire(import.meta.url);
const fsSafe = require('../utils/fs-safe.cjs');

export const BOOKMARKS_STORE_FILENAME = 'obsidian-prism-bookmarks.json';
export const BOOKMARKS_SCHEMA_VERSION = 1;
export const BOOKMARKS_MAX_ITEMS = 500;
export const BOOKMARKS_MAX_FILE_BYTES = 2 * 1024 * 1024;
export const VALID_BOOKMARK_COLORS = Object.freeze(['amber', 'blue', 'green', 'purple', 'rose']);
export const VALID_BOOKMARK_KINDS = Object.freeze(['message', 'selection']);
const VALID_ROLES = new Set(['user', 'assistant']);
const VALID_KIND_SET = new Set(VALID_BOOKMARK_KINDS);
const CONVERSATION_ID_RE = /^[a-zA-Z0-9][a-zA-Z0-9_.:-]{0,127}$/;

export function resolveBookmarksStorePath() {
  return path.join(os.homedir(), '.gemini', 'config', BOOKMARKS_STORE_FILENAME);
}

export function normalizeFingerprint(text) {
  if (typeof text !== 'string') return '';
  return text.replace(/\s+/g, ' ').trim().slice(0, 120);
}

function normOptInt(v) {
  if (v === null || v === undefined || v === '') return null;
  const n = Number(v);
  return Number.isInteger(n) && n >= 0 ? n : null;
}

function sanitizeColor(c, fb = 'amber') {
  return typeof c === 'string' && VALID_BOOKMARK_COLORS.includes(c) ? c : fb;
}

function clipTrim(v, max) {
  return typeof v === 'string' ? v.trim().slice(0, max) : '';
}

function clipRaw(v, max) {
  return typeof v === 'string' ? v.replace(/\u0000/g, '').slice(0, max) : '';
}

function normTs(v, fb) {
  if (typeof v === 'string' && v.trim() && !Number.isNaN(Date.parse(v))) return new Date(v).toISOString();
  if (typeof v === 'number' && Number.isFinite(v)) return new Date(v).toISOString();
  return fb;
}

function toMs(v) {
  if (typeof v === 'number' && Number.isFinite(v)) return v;
  const ms = Date.parse(v || '');
  return Number.isFinite(ms) ? ms : 0;
}

export function computeAnchorKey({
  conversationId = '',
  role = '',
  kind = 'message',
  quoteText = '',
  stepIndex = null,
  domIndex = null,
  fingerprint = '',
} = {}) {
  const safeKind = VALID_KIND_SET.has(kind) ? kind : 'message';
  const fp = normalizeFingerprint(fingerprint);
  const hash = createHash('sha256').update(fp).digest('hex').slice(0, 10);
  const stepPart = normOptInt(stepIndex);

  if (safeKind === 'selection') {
    const selNorm = normalizeFingerprint(quoteText || fp);
    const selHash = createHash('sha256').update(selNorm).digest('hex').slice(0, 10);
    const scope = stepPart !== null ? `step:${stepPart}` : `dom:${normOptInt(domIndex) ?? ''}`;
    return `${String(conversationId)}|${String(role)}|sel:${scope}|${selHash}`;
  }
  if (stepPart !== null) return `${String(conversationId)}|${String(role)}|step:${stepPart}|${hash}`;
  if (fp) return `${String(conversationId)}|${String(role)}|fp:${hash}`;
  return `${String(conversationId)}|${String(role)}|dom:${normOptInt(domIndex) ?? ''}`;
}

function normalizeRecord(input, existing = null, nowIso = new Date().toISOString()) {
  if (!input || typeof input !== 'object' || Array.isArray(input)) {
    throw new Error('Bookmark input must be an object');
  }
  const conversationId = typeof input.conversationId === 'string' ? input.conversationId.trim() : '';
  if (!CONVERSATION_ID_RE.test(conversationId)) {
    throw new Error('Invalid conversationId');
  }
  const role = typeof input.role === 'string' ? input.role.trim() : '';
  if (!VALID_ROLES.has(role)) {
    throw new Error('Invalid role');
  }
  const kind = input.kind !== undefined
    ? (VALID_KIND_SET.has(input.kind) ? input.kind : 'message')
    : (existing?.kind && VALID_KIND_SET.has(existing.kind) ? existing.kind : 'message');

  const quoteText = input.quoteText !== undefined ? clipRaw(String(input.quoteText ?? ''), 600) : (existing?.quoteText || '');
  const excerpt = input.excerpt !== undefined ? clipRaw(String(input.excerpt ?? ''), 800) : (existing?.excerpt || '');
  const stepIndex = input.stepIndex !== undefined ? normOptInt(input.stepIndex) : (existing ? existing.stepIndex : null);
  const domIndex = input.domIndex !== undefined ? normOptInt(input.domIndex) : (existing ? existing.domIndex : null);
  const turnIndex = input.turnIndex !== undefined ? normOptInt(input.turnIndex) : (existing ? existing.turnIndex : null);
  const rawFp = input.fingerprint !== undefined ? input.fingerprint : (existing && input.excerpt === undefined ? existing.fingerprint : (quoteText || excerpt));
  const fingerprint = normalizeFingerprint(String(rawFp ?? ''));
  const anchorKey = computeAnchorKey({ conversationId, role, kind, quoteText, stepIndex, domIndex, fingerprint });

  const id = existing?.id || (typeof input.id === 'string' && input.id.trim() ? input.id.trim().slice(0, 128) : randomUUID());
  const title = input.title !== undefined ? clipTrim(String(input.title ?? ''), 120) : (existing?.title || '');
  const note = input.note !== undefined ? clipTrim(String(input.note ?? ''), 500) : (existing?.note || '');
  const color = input.color !== undefined ? sanitizeColor(input.color, 'amber') : sanitizeColor(existing?.color, 'amber');
  const conversationTitle = input.conversationTitle !== undefined ? clipTrim(String(input.conversationTitle ?? ''), 160) : (existing?.conversationTitle || '');
  const projectId = input.projectId !== undefined ? clipTrim(String(input.projectId ?? ''), 128) : (existing?.projectId || '');
  const projectName = input.projectName !== undefined ? clipTrim(String(input.projectName ?? ''), 120) : (existing?.projectName || '');
  const createdAt = existing ? existing.createdAt : normTs(input.createdAt, nowIso);
  const updatedAt = normTs(input.updatedAt, nowIso);

  return {
    id, anchorKey, conversationId, conversationTitle, projectId, projectName,
    kind, role, quoteText, stepIndex, domIndex, turnIndex,
    fingerprint, excerpt, title, note, color, createdAt, updatedAt,
  };
}

function cmpPos(a, b) {
  if (a.stepIndex !== null && b.stepIndex !== null && a.stepIndex !== b.stepIndex) return a.stepIndex - b.stepIndex;
  if (a.stepIndex !== null && b.stepIndex === null) return -1;
  if (a.stepIndex === null && b.stepIndex !== null) return 1;
  if (a.domIndex !== null && b.domIndex !== null && a.domIndex !== b.domIndex) return a.domIndex - b.domIndex;
  const dt = toMs(a.createdAt) - toMs(b.createdAt);
  return dt !== 0 ? dt : String(a.id).localeCompare(String(b.id));
}

function cmpUpdatedDesc(a, b) {
  const dt = toMs(b.updatedAt) - toMs(a.updatedAt);
  if (dt !== 0) return dt;
  const cd = toMs(b.createdAt) - toMs(a.createdAt);
  return cd !== 0 ? cd : String(a.id).localeCompare(String(b.id));
}

function cmpCreatedDesc(a, b) {
  const dt = toMs(b.createdAt) - toMs(a.createdAt);
  return dt !== 0 ? dt : String(a.id).localeCompare(String(b.id));
}

export class BookmarksStore {
  constructor(options = {}) {
    const custom = options.filePath || options.storePath;
    this.filePath = typeof custom === 'string' && custom.trim() ? path.resolve(custom.trim()) : resolveBookmarksStorePath();
    this._cache = null;
  }

  _safeStat() {
    try {
      const st = fs.lstatSync(this.filePath);
      if (st.isSymbolicLink() || !st.isFile()) return { exists: false, unsafe: true, mtimeMs: -1, size: -1 };
      return { exists: true, unsafe: false, mtimeMs: st.mtimeMs, size: st.size };
    } catch (err) {
      if (err?.code === 'ENOENT') return { exists: false, unsafe: false, mtimeMs: -1, size: -1 };
      return { exists: false, unsafe: true, mtimeMs: -1, size: -1 };
    }
  }

  _readAll() {
    const st = this._safeStat();
    if (st.unsafe) throw new Error('Refusing unsafe bookmarks file path');
    if (!st.exists) { this._cache = null; return []; }
    if (st.size > BOOKMARKS_MAX_FILE_BYTES) throw new Error('Bookmarks file exceeds size limit');
    if (this._cache && this._cache.mtimeMs === st.mtimeMs && this._cache.size === st.size) {
      return this._cache.items.map((x) => ({ ...x }));
    }
    let parsed;
    try {
      parsed = JSON.parse(fs.readFileSync(this.filePath, 'utf8').replace(/^\uFEFF/, ''));
    } catch (err) {
      this._cache = null;
      throw new Error('Cannot read bookmarks safely', { cause: err });
    }
    if (!Array.isArray(parsed) && (!Array.isArray(parsed?.bookmarks) ||
        (parsed.schemaVersion != null && parsed.schemaVersion !== BOOKMARKS_SCHEMA_VERSION))) {
      throw new Error('Unsupported bookmarks format');
    }
    const rawList = Array.isArray(parsed) ? parsed : parsed.bookmarks;
    const valid = rawList.map((item) => normalizeRecord(item, null, item?.createdAt || new Date().toISOString()));
    this._cache = { mtimeMs: st.mtimeMs, size: st.size, items: valid.map((x) => ({ ...x })) };
    return valid;
  }

  _writeAll(items) {
    const trimmed = items.length > BOOKMARKS_MAX_ITEMS ? items.slice(0, BOOKMARKS_MAX_ITEMS) : items;
    const payload = JSON.stringify({
      schemaVersion: BOOKMARKS_SCHEMA_VERSION,
      updatedAt: new Date().toISOString(),
      bookmarks: trimmed,
    }, null, 2) + '\n';
    fsSafe.writeFileAtomicNoSymlinkSync(this.filePath, payload, {
      mkdir: true,
      mode: 0o600,
      maxBytes: BOOKMARKS_MAX_FILE_BYTES,
      checkExistingRegular: false,
    });
    const st = this._safeStat();
    this._cache = st.exists ? { mtimeMs: st.mtimeMs, size: st.size, items: trimmed.map((x) => ({ ...x })) } : null;
  }

  list({ conversationId, projectId, color, query, sort } = {}) {
    let items = this._readAll();
    if (typeof conversationId === 'string' && conversationId.trim()) {
      const cid = conversationId.trim();
      items = items.filter((b) => b.conversationId === cid);
    }
    if (typeof projectId === 'string' && projectId.trim() && projectId !== 'all') {
      const pid = projectId.trim();
      items = items.filter((b) => (b.projectId || '') === pid);
    }
    if (typeof color === 'string' && color.trim() && color !== 'all') {
      const c = color.trim();
      items = items.filter((b) => b.color === c);
    }
    if (typeof query === 'string' && query.trim()) {
      const q = query.trim().toLowerCase();
      items = items.filter((b) =>
        b.title.toLowerCase().includes(q) ||
        b.note.toLowerCase().includes(q) ||
        b.excerpt.toLowerCase().includes(q) ||
        b.quoteText.toLowerCase().includes(q) ||
        b.conversationTitle.toLowerCase().includes(q) ||
        b.projectName.toLowerCase().includes(q) ||
        b.conversationId.toLowerCase().includes(q)
      );
    }
    const mode = sort || (conversationId ? 'position' : 'updatedAt');
    if (mode === 'position') items.sort(cmpPos);
    else if (mode === 'createdAt') items.sort(cmpCreatedDesc);
    else items.sort(cmpUpdatedDesc);
    return items.map((x) => ({ ...x }));
  }

  upsert(input) {
    const items = this._readAll();
    const nowIso = new Date().toISOString();
    const candidate = normalizeRecord({ ...input, updatedAt: nowIso }, null, nowIso);
    let idx = typeof input?.id === 'string' && input.id.trim() ? items.findIndex((b) => b.id === input.id.trim()) : -1;
    if (idx === -1) idx = items.findIndex((b) => b.anchorKey === candidate.anchorKey);
    const existing = idx >= 0 ? items[idx] : null;
    const saved = normalizeRecord({ ...input, updatedAt: nowIso }, existing, nowIso);
    if (idx >= 0) items[idx] = saved;
    else items.unshift(saved);
    this._writeAll(items);
    return { bookmark: { ...saved }, bookmarks: this.list() };
  }

  update(id, patch = {}) {
    if (typeof id !== 'string' || !id.trim()) throw new Error('Bookmark id is required');
    const items = this._readAll();
    const idx = items.findIndex((b) => b.id === id.trim());
    if (idx === -1) throw new Error('Bookmark not found');
    const prev = items[idx];
    const next = {
      ...prev,
      title: patch.title !== undefined ? clipTrim(String(patch.title ?? ''), 120) : prev.title,
      note: patch.note !== undefined ? clipTrim(String(patch.note ?? ''), 500) : prev.note,
      color: patch.color !== undefined ? sanitizeColor(patch.color, 'amber') : prev.color,
      conversationTitle: patch.conversationTitle !== undefined ? clipTrim(String(patch.conversationTitle ?? ''), 160) : prev.conversationTitle,
      projectId: patch.projectId !== undefined ? clipTrim(String(patch.projectId ?? ''), 128) : prev.projectId,
      projectName: patch.projectName !== undefined ? clipTrim(String(patch.projectName ?? ''), 120) : prev.projectName,
      updatedAt: new Date().toISOString(),
    };
    items[idx] = next;
    this._writeAll(items);
    return { bookmark: { ...next }, bookmarks: this.list() };
  }

  remove(id) {
    if (typeof id !== 'string' || !id.trim()) return { removed: false, bookmarks: this.list() };
    const items = this._readAll();
    const next = items.filter((b) => b.id !== id.trim());
    if (next.length === items.length) return { removed: false, bookmarks: this.list() };
    this._writeAll(next);
    return { removed: true, bookmarks: this.list() };
  }

  exportJson(opts = {}) {
    return {
      schemaVersion: BOOKMARKS_SCHEMA_VERSION,
      exportedAt: new Date().toISOString(),
      bookmarks: this.list(opts),
    };
  }

  exportMarkdown(opts = {}) {
    const items = this.list({ ...opts, sort: opts.conversationId ? 'position' : 'updatedAt' });
    const lines = ['# Obsidian Prism Bookmarks', ''];
    if (!items.length) { lines.push('_No bookmarks saved._', ''); return lines.join('\n'); }
    const byProject = new Map();
    for (const item of items) {
      const pKey = item.projectName || 'General';
      if (!byProject.has(pKey)) byProject.set(pKey, new Map());
      const convMap = byProject.get(pKey);
      const cKey = item.conversationId;
      if (!convMap.has(cKey)) convMap.set(cKey, { title: item.conversationTitle || cKey, items: [] });
      convMap.get(cKey).items.push(item);
    }
    for (const [projName, convMap] of byProject.entries()) {
      lines.push(`## ${projName}`, '');
      for (const [cid, group] of convMap.entries()) {
        group.items.sort(cmpPos);
        const h = group.title && group.title !== cid ? `${group.title} (\`${cid}\`)` : `\`${cid}\``;
        lines.push(`### ${h}`, '');
        group.items.forEach((b, idx) => {
          const roleLbl = b.role === 'user' ? 'User' : 'Assistant';
          const kindLbl = b.kind === 'selection' ? ' (Selection)' : '';
          lines.push(`#### ${idx + 1}. [${b.color}] ${roleLbl}${kindLbl}${b.title ? ` — ${b.title}` : ''}`);
          if (b.note) lines.push(`- Note: ${b.note}`);
          lines.push(`- Saved: ${b.updatedAt}`, '');
          const body = b.quoteText || b.excerpt;
          if (body) {
            for (const ln of body.split(/\r?\n/)) lines.push(`> ${ln}`);
            lines.push('');
          }
        });
      }
    }
    return lines.join('\n');
  }
}
