// Ch32 Power Suite RPC handler (Git worktree/branch pill via LS workspace lookup, full-text history search, Google Drive sync)
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { createRequire } from 'node:module';
import { sanitizeSecretText } from '../../sidecars/daemon/redact.mjs';
import { POWER_SUITE_MAX_PAYLOAD, POWER_SUITE_ALLOWED_ACTIONS } from './constants.mjs';
import { formatJsonArgForEval, serializeJsonForEval } from './fs-atomic.mjs';
import { evalRendererRpcOnEntry } from './telemetry-scope.mjs';
import { inspectWorkspaceGit, listWorkspaceBranches, switchWorkspaceBranch, createWorkspaceWorktree, removeWorkspaceWorktree } from './git-context.mjs';
import { searchHistoryTranscripts } from './history-search.mjs';
import { getGdriveSyncStatus, pushToGdriveSync, pullFromGdriveSync } from './gdrive-sync.mjs';

const require = createRequire(import.meta.url);
const { writeFileAtomicNoSymlinkSync } = require('../utils/fs-safe.cjs');

const isPlainObject = (v) => Boolean(v && typeof v === 'object' && !Array.isArray(v));
const wsLookupCache = { ts: 0, map: new Map() };

function uriToLocalPath(raw) {
  const s = String(raw || '').trim();
  if (!s) return '';
  if (s.startsWith('file://')) {
    try { return fileURLToPath(s); } catch { return decodeURIComponent(s.replace(/^file:\/\//i, '')); }
  }
  return s.startsWith('/') ? s : '';
}

function saveMarkdownToDownloads(markdown, rawTitle) {
  const content = String(markdown || '');
  if (!content.trim()) return { ok: false, error: 'empty_markdown' };
  const dir = path.join(os.homedir(), 'Downloads');
  fs.mkdirSync(dir, { recursive: true });
  const cleanTitle = String(rawTitle || 'conversation')
    .replace(/\s*[-|–—]\s*Antigravity\s*$/i, '')
    .replace(/[\\/:*?"<>|\r\n]+/g, '-')
    .replace(/\s+/g, ' ')
    .trim()
    .slice(0, 48) || 'conversation';
  const d = new Date();
  const p = (n) => String(n).padStart(2, '0');
  const stamp = `${d.getFullYear()}${p(d.getMonth() + 1)}${p(d.getDate())}-${p(d.getHours())}${p(d.getMinutes())}${p(d.getSeconds())}`;
  const filename = `${cleanTitle}-${stamp}.md`;
  const filePath = path.join(dir, filename);
  writeFileAtomicNoSymlinkSync(filePath, content, { mode: 0o644 });
  return { ok: true, filename, filePath };
}

async function resolveConversationWorkspaces(entry, conversationId, force = false) {
  const cid = String(conversationId || '').trim();
  if (!cid) return [];
  if (!force && wsLookupCache.map.has(cid) && Date.now() - wsLookupCache.ts < 15000) {
    return wsLookupCache.map.get(cid) || [];
  }
  try {
    const raw = await evalRendererRpcOnEntry(entry, 'GetAllCascadeTrajectories', { includeVisibleMainIds: true, maxEntries: 512 }, 3000, { useSend: true });
    const summaries = raw?.data?.trajectorySummaries || raw?.trajectorySummaries;
    if (summaries && typeof summaries === 'object') {
      const nextMap = new Map();
      const pairs = Array.isArray(summaries) ? summaries.map((s) => [s?.cascadeId || s?.id || '', s]) : Object.entries(summaries);
      for (const [id, sum] of pairs) {
        if (!id || !sum || typeof sum !== 'object') continue;
        const found = [];
        const seen = new Set();
        const addPath = (u) => {
          const local = uriToLocalPath(u);
          if (local && !seen.has(local)) { seen.add(local); found.push(local); }
        };
        const wsLists = [
          Array.isArray(sum.workspaces) ? sum.workspaces : [],
          Array.isArray(sum.trajectoryMetadata?.workspaces) ? sum.trajectoryMetadata.workspaces : [],
        ];
        for (const list of wsLists) {
          for (const w of list) {
            addPath(w?.workspaceFolderAbsoluteUri || w?.gitRootAbsoluteUri || w?.uri || w?.path || '');
          }
        }
        addPath(sum.workspaceUri || sum.workspacePath || '');
        if (found.length) nextMap.set(String(id), found);
      }
      wsLookupCache.ts = Date.now();
      wsLookupCache.map = nextMap;
      return nextMap.get(cid) || [];
    }
  } catch {}
  return wsLookupCache.map.get(cid) || [];
}

export async function handlePowerSuiteBinding(
  rpc,
  entry,
  payload,
  executionContextId,
  { isTrustedHostContext, sendFireAndForgetEval } = {}
) {
  if (typeof isTrustedHostContext !== 'function' || typeof sendFireAndForgetEval !== 'function') return;

  const initialCtx = typeof executionContextId === 'number' ? entry?.contextFrames?.get?.(executionContextId) : undefined;
  const expectedDocGen = typeof entry?.sidebarDocument === 'number' ? entry.sidebarDocument : null;
  const checkCtx = () =>
    isTrustedHostContext(entry, executionContextId, expectedDocGen, {
      stopped: Boolean(rpc?.channelOrchestrator?.services?._powerSuiteStopped),
      expectedContext: initialCtx,
    });
  if (!checkCtx()) return;

  if (typeof payload !== 'string' || payload.length > POWER_SUITE_MAX_PAYLOAD || Buffer.byteLength(payload, 'utf8') > POWER_SUITE_MAX_PAYLOAD) {
    return;
  }

  let parsed;
  try { parsed = JSON.parse(payload); } catch { return; }
  if (!isPlainObject(parsed)) return;

  const reqId = Number.isSafeInteger(parsed.id) && parsed.id >= 0 ? parsed.id : null;
  const action = typeof parsed.action === 'string' ? parsed.action.trim() : '';

  const sendResolve = async (res, raw = false) => {
    if (reqId === null) return;
    const safeId = Number(reqId) | 0;
    const rExpr = raw ? serializeJsonForEval(res) : formatJsonArgForEval(res);
    const expr = `(() => { const r = ${rExpr}; if (typeof window.__agPrismPowerSuiteResolve === 'function') window.__agPrismPowerSuiteResolve(${safeId}, r); })()`;
    await sendFireAndForgetEval(entry.session, expr, executionContextId);
  };

  if (!POWER_SUITE_ALLOWED_ACTIONS.has(action)) {
    const errRes = { ok: false, error: `Unknown powerSuite action: ${action || 'empty'}` };
    if (checkCtx()) await sendResolve(errRes, true);
    return errRes;
  }

  const data = isPlainObject(parsed.payload) ? parsed.payload : {};
  const cdp = typeof rpc?.getCdp === 'function' ? rpc.getCdp() : null;
  const cfg = typeof cdp?.readConfig === 'function' ? cdp.readConfig() : {};

  let result;
  try {
    if (action === 'git-inspect') {
      const paths = [];
      let inherited = false;
      if (typeof data.workspacePath === 'string' && data.workspacePath.trim()) {
        paths.push(data.workspacePath.trim());
      } else if (data.conversationId) {
        paths.push(...(await resolveConversationWorkspaces(entry, data.conversationId, Boolean(data.force))));
        if (!paths.length && Array.isArray(data.peerConversationIds)) {
          const peers = data.peerConversationIds.map((x) => String(x || '').trim()).filter((x) => x && x !== String(data.conversationId).trim()).slice(0, 12);
          for (const pid of peers) {
            const found = await resolveConversationWorkspaces(entry, pid, false);
            for (const p of found) if (!paths.includes(p)) paths.push(p);
          }
          if (paths.length) inherited = true;
        }
      }
      const inspected = await Promise.all(paths.map((p) => inspectWorkspaceGit(p, { force: Boolean(data.force) })));
      const seenRoots = new Set();
      const repos = [];
      for (const item of inspected) {
        if (item?.isGit && item.root && !seenRoots.has(item.root)) {
          seenRoots.add(item.root);
          repos.push(inherited ? { ...item, inherited: true } : item);
        }
      }
      result = repos.length ? { ok: true, isGit: true, ...repos[0], inherited, repos } : { ok: true, isGit: false, repos: [] };
    } else if (action === 'git-branches') {
      result = await listWorkspaceBranches(data.workspacePath || '');
    } else if (action === 'git-switch') {
      result = await switchWorkspaceBranch(data.workspacePath || '', data.branch || '');
    } else if (action === 'git-worktree-add') {
      result = await createWorkspaceWorktree(data.workspacePath || '', data.branch || '', { createBranch: data.createBranch !== false });
    } else if (action === 'git-worktree-remove') {
      result = await removeWorkspaceWorktree(data.workspacePath || '', data.targetPath || '');
    } else if (action === 'history-search') {
      result = searchHistoryTranscripts({ query: data.query || '', scope: data.scope || 'all', limit: data.limit });
    } else if (action === 'gdrive-status') {
      result = getGdriveSyncStatus();
    } else if (action === 'gdrive-push') {
      const excludeSecrets = data.excludeSecrets !== undefined ? Boolean(data.excludeSecrets) : (cfg?.gdriveSyncExcludeSecrets === 'on');
      result = pushToGdriveSync({ excludeSecrets });
    } else if (action === 'gdrive-pull') {
      result = pullFromGdriveSync();
    } else if (action === 'save-md-download') {
      result = saveMarkdownToDownloads(data.markdown, data.title);
    }
  } catch (err) {
    result = { ok: false, error: sanitizeSecretText(err?.message || err) };
  }

  if (checkCtx()) await sendResolve(result);
  return result;
}
