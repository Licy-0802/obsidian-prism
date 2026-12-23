// Ch32 Power Suite RPC handler (Git worktree/branch pill, history full-text search, Google Drive sync)
import { sanitizeSecretText } from '../../sidecars/daemon/redact.mjs';
import { POWER_SUITE_MAX_PAYLOAD, POWER_SUITE_ALLOWED_ACTIONS } from './constants.mjs';
import { formatJsonArgForEval, serializeJsonForEval } from './fs-atomic.mjs';
import { inspectWorkspaceGit, listWorkspaceBranches, switchWorkspaceBranch } from './git-context.mjs';
import { searchHistoryTranscripts } from './history-search.mjs';
import { getGdriveSyncStatus, pushToGdriveSync, pullFromGdriveSync } from './gdrive-sync.mjs';

const isPlainObject = (v) => Boolean(v && typeof v === 'object' && !Array.isArray(v));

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
      result = await inspectWorkspaceGit(data.workspacePath || '', { force: Boolean(data.force) });
    } else if (action === 'git-branches') {
      result = await listWorkspaceBranches(data.workspacePath || '');
    } else if (action === 'git-switch') {
      result = await switchWorkspaceBranch(data.workspacePath || '', data.branch || '');
    } else if (action === 'history-search') {
      result = searchHistoryTranscripts({ query: data.query || '', scope: data.scope || 'all', limit: data.limit });
    } else if (action === 'gdrive-status') {
      result = getGdriveSyncStatus();
    } else if (action === 'gdrive-push') {
      const excludeSecrets = data.excludeSecrets !== undefined ? Boolean(data.excludeSecrets) : (cfg?.gdriveSyncExcludeSecrets === 'on');
      result = pushToGdriveSync({ excludeSecrets });
    } else if (action === 'gdrive-pull') {
      result = pullFromGdriveSync();
    }
  } catch (err) {
    result = { ok: false, error: sanitizeSecretText(err?.message || err) };
  }

  if (checkCtx()) await sendResolve(result);
  return result;
}
