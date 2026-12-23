// Ch31 Message Bookmarks RPC handler (zero circular deps; context guards injected by rpc-dispatcher.mjs)
import { sanitizeSecretText } from '../../sidecars/daemon/redact.mjs';
import { BOOKMARKS_MAX_PAYLOAD, BOOKMARKS_ALLOWED_ACTIONS } from './constants.mjs';
import { formatJsonArgForEval, serializeJsonForEval } from './fs-atomic.mjs';

const isPlainObject = (v) => Boolean(v && typeof v === 'object' && !Array.isArray(v));

export async function handleBookmarksBinding(
  rpc,
  entry,
  payload,
  executionContextId,
  { isTrustedHostContext, resolveTrustedBroadcastContextId, sendFireAndForgetEval } = {}
) {
  if (typeof isTrustedHostContext !== 'function' || typeof sendFireAndForgetEval !== 'function') {
    return;
  }

  const initialCtx = typeof executionContextId === 'number' ? entry?.contextFrames?.get?.(executionContextId) : undefined;
  const expectedDocGen = typeof entry?.sidebarDocument === 'number' ? entry.sidebarDocument : null;
  const checkCtx = () =>
    isTrustedHostContext(entry, executionContextId, expectedDocGen, {
      stopped: Boolean(rpc?.channelOrchestrator?.services?._messageBookmarksStopped),
      expectedContext: initialCtx,
    });
  if (!checkCtx()) return;

  if (
    typeof payload !== 'string' ||
    payload.length > BOOKMARKS_MAX_PAYLOAD ||
    Buffer.byteLength(payload, 'utf8') > BOOKMARKS_MAX_PAYLOAD
  ) {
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
    const expr = `(() => { const r = ${rExpr}; if (typeof window.__agPrismBookmarksResolve === 'function') window.__agPrismBookmarksResolve(${safeId}, r); })()`;
    await sendFireAndForgetEval(entry.session, expr, executionContextId);
  };

  const cdp = typeof rpc?.getCdp === 'function' ? rpc.getCdp() : null;
  const readableCfg = typeof cdp?.readConfig === 'function' ? cdp.readConfig() : null;
  const enabled = typeof cdp?.shouldEnableMessageBookmarks === 'function'
    ? cdp.shouldEnableMessageBookmarks(readableCfg)
    : Boolean(!readableCfg || (readableCfg.messageBookmarks !== 'off' && readableCfg.messageBookmarks !== false));
  if (!enabled) {
    const disabledRes = { ok: false, error: 'message_bookmarks_disabled' };
    if (checkCtx()) await sendResolve(disabledRes, true);
    return disabledRes;
  }

  if (!BOOKMARKS_ALLOWED_ACTIONS.has(action)) {
    const errRes = { ok: false, error: `Unknown bookmarks action: ${action || 'empty'}` };
    if (checkCtx()) await sendResolve(errRes, true);
    return errRes;
  }

  const data = isPlainObject(parsed.payload) ? parsed.payload : {};
  let result;
  let mutated = false;

  try {
    const store = typeof rpc?.channelOrchestrator?.getBookmarksStore === 'function'
      ? rpc.channelOrchestrator.getBookmarksStore()
      : rpc?.channelOrchestrator?.ensureBookmarksStore?.();
    if (!store) {
      result = { ok: false, error: 'bookmarks_store_unavailable' };
    } else if (action === 'list') {
      result = { ok: true, bookmarks: store.list(data) };
    } else if (action === 'upsert') {
      const out = store.upsert(data);
      result = { ok: true, bookmark: out.bookmark, bookmarks: out.bookmarks };
      mutated = true;
    } else if (action === 'update') {
      const out = store.update(data.id, data);
      result = { ok: true, bookmark: out.bookmark, bookmarks: out.bookmarks };
      mutated = true;
    } else if (action === 'remove') {
      const out = store.remove(data.id);
      result = { ok: true, removed: out.removed, bookmarks: out.bookmarks };
      mutated = out.removed;
    } else if (action === 'export-md') {
      result = { ok: true, markdown: store.exportMarkdown(data) };
    } else if (action === 'export-json') {
      result = { ok: true, data: store.exportJson(data) };
    }
  } catch (err) {
    result = { ok: false, error: sanitizeSecretText(err?.message || err) };
  }

  if (checkCtx()) await sendResolve(result);

  if (mutated && result?.ok && Array.isArray(result.bookmarks) && typeof resolveTrustedBroadcastContextId === 'function') {
    const syncExpr = `(() => { try { (window.__agPrismMessageBookmarks || globalThis.__agPrismMessageBookmarks)?.applyHostBookmarks?.(${serializeJsonForEval(result.bookmarks)}); } catch {} })()`;
    const tasks = [];
    for (const other of rpc.sessionRegistry?.sessions?.values?.() || []) {
      if (!other || other === entry) continue;
      const target = resolveTrustedBroadcastContextId(other);
      if (target.ok) tasks.push(sendFireAndForgetEval(other.session, syncExpr, target.contextId, 2000));
    }
    if (tasks.length > 0) await Promise.allSettled(tasks);
  }

  return result;
}
