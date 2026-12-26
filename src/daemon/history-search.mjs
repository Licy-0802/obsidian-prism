// Ch32 Local Full-Text History Search over Antigravity transcript.jsonl files
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';

const MAX_CONVS = 160;
const MAX_RESULTS = 40;
const MAX_LINE_BYTES = 128 * 1024;
const indexCache = new Map();

export function resolveAppDataDir(customDir) {
  if (typeof customDir === 'string' && customDir.trim()) return path.resolve(customDir.trim());
  return process.env.ANTIGRAVITY_APP_DATA_DIR || path.join(os.homedir(), '.gemini', 'antigravity');
}

function extractBlocksFromRecord(rec, stepIndex) {
  const blocks = [];
  if (!rec || typeof rec !== 'object') return blocks;
  const roleRaw = String(rec.role || rec.type || rec.author || '').toLowerCase();
  const role = roleRaw.includes('user') ? 'user' : 'assistant';

  const pushText = (raw, kind) => {
    const s = String(raw || '').trim();
    if (!s) return;
    if (kind === 'text') {
      const codeRe = /```[^\n]*\n([\s\S]*?)```/g;
      let m;
      while ((m = codeRe.exec(s)) !== null) {
        if (m[1]?.trim()) blocks.push({ kind: 'code', role, stepIndex, text: m[1].trim().slice(0, 4000) });
      }
      blocks.push({ kind: 'text', role, stepIndex, text: s.slice(0, 6000) });
    } else {
      blocks.push({ kind, role, stepIndex, text: s.slice(0, 4000) });
    }
  };

  if (typeof rec.text === 'string') pushText(rec.text, 'text');
  if (typeof rec.content === 'string') pushText(rec.content, 'text');
  if (Array.isArray(rec.parts)) {
    for (const p of rec.parts) {
      if (typeof p === 'string') pushText(p, 'text');
      else if (p && typeof p.text === 'string') pushText(p.text, 'text');
    }
  }
  if (typeof rec.userInput === 'string') pushText(rec.userInput, 'text');
  if (typeof rec.response === 'string') pushText(rec.response, 'text');

  // Tool calls / shell commands
  const toolCalls = Array.isArray(rec.toolCalls) ? rec.toolCalls : (Array.isArray(rec.calls) ? rec.calls : []);
  for (const tc of toolCalls) {
    const cmd = tc?.args?.CommandLine || tc?.arguments?.CommandLine || tc?.args?.command || tc?.command;
    if (typeof cmd === 'string' && cmd.trim()) pushText(cmd, 'command');
  }
  const directCmd = rec.CommandLine || rec.commandLine || rec.command || rec.args?.CommandLine;
  if (typeof directCmd === 'string' && directCmd.trim()) pushText(directCmd, 'command');

  return blocks;
}

function loadConversationIndex(convId, filePath) {
  let st;
  try { st = fs.statSync(filePath); } catch { return null; }
  const cached = indexCache.get(filePath);
  if (cached && cached.mtimeMs === st.mtimeMs && cached.size === st.size) return cached;

  let raw = '';
  try { raw = fs.readFileSync(filePath, 'utf8'); } catch { return null; }
  const blocks = [];
  let title = '';
  let stepIdx = 0;
  for (const line of raw.split('\n')) {
    if (!line || line.length > MAX_LINE_BYTES) continue;
    let rec;
    try { rec = JSON.parse(line); } catch { continue; }
    const idx = Number.isInteger(rec.stepIndex) ? rec.stepIndex : stepIdx;
    const found = extractBlocksFromRecord(rec, idx);
    for (const b of found) {
      if (!title && b.role === 'user' && b.kind === 'text') {
        title = b.text.replace(/\s+/g, ' ').slice(0, 64);
      }
      blocks.push(b);
    }
    stepIdx += 1;
  }
  const entry = { convId, title: title || convId, mtimeMs: st.mtimeMs, size: st.size, blocks };
  indexCache.set(filePath, entry);
  return entry;
}

function makeSnippet(text, matchIdx, qLen) {
  const flat = text.replace(/\s+/g, ' ');
  const start = Math.max(0, matchIdx - 48);
  const end = Math.min(flat.length, matchIdx + qLen + 110);
  return (start > 0 ? '...' : '') + flat.slice(start, end) + (end < flat.length ? '...' : '');
}

export function searchHistoryTranscripts({ query = '', scope = 'all', limit = MAX_RESULTS, appDataDir = '' } = {}) {
  const q = String(query || '').trim();
  if (q.length < 2) return { ok: true, query: q, results: [], scannedConversations: 0 };
  const qLower = q.toLowerCase();
  const validScope = ['all', 'text', 'code', 'command'].includes(scope) ? scope : 'all';
  const maxHits = Math.min(Math.max(1, Number(limit) || MAX_RESULTS), 80);

  const brainDir = path.join(resolveAppDataDir(appDataDir), 'brain');
  let dirs = [];
  try {
    dirs = fs.readdirSync(brainDir, { withFileTypes: true })
      .filter((d) => d.isDirectory() && /^[a-zA-Z0-9][a-zA-Z0-9_.:-]{0,127}$/.test(d.name))
      .map((d) => {
        const tp = path.join(brainDir, d.name, '.system_generated', 'logs', 'transcript.jsonl');
        try { const st = fs.statSync(tp); return { id: d.name, path: tp, mtimeMs: st.mtimeMs }; } catch { return null; }
      })
      .filter(Boolean)
      .sort((a, b) => b.mtimeMs - a.mtimeMs)
      .slice(0, MAX_CONVS);
  } catch {
    return { ok: true, query: q, results: [], scannedConversations: 0 };
  }

  const current = new Set(dirs.map(d => d.path));
  for (const key of indexCache.keys()) {
    if (!current.has(key)) indexCache.delete(key);
  }
  const results = [];
  for (const d of dirs) {
    const idx = loadConversationIndex(d.id, d.path);
    if (!idx) continue;
    let convHits = 0;
    for (const b of idx.blocks) {
      if (validScope !== 'all' && b.kind !== validScope) continue;
      const flat = b.text.replace(/\s+/g, ' ');
      const pos = flat.toLowerCase().indexOf(qLower);
      if (pos < 0) continue;
      results.push({
        conversationId: idx.convId,
        conversationTitle: idx.title,
        role: b.role,
        kind: b.kind,
        stepIndex: b.stepIndex,
        snippet: makeSnippet(flat, pos, q.length),
        fingerprint: flat.slice(0, 120),
        updatedAt: idx.mtimeMs,
      });
      convHits += 1;
      if (convHits >= 3 || results.length >= maxHits) break;
    }
    if (results.length >= maxHits) break;
  }

  return { ok: true, query: q, scope: validScope, results, scannedConversations: dirs.length };
}
