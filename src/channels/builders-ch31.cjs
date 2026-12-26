// Ch31 (Message Bookmarks 单条消息收藏与跨会话跳转) on-demand independent channel compiler
'use strict';

const path = require('path');
const { serializeJsonForEval } = require('../utils/fs-safe.cjs');
const { DEFAULT_CONFIG, reconcileConfigAliases } = require('../config/schema.cjs');
const { readCompiledChannelAssets, unwrapConfigAndOpts, buildBootConfigSlice } = require('./channel-assets.cjs');
const { minifySingleSource } = require('../compiler/js-string-pool.cjs');
const { CHANNEL_MAIN_FRAME_HOST_GUARD } = require('./host-guard.cjs');
const { tagChannelExpressionHash } = require('./channel-spec.cjs');

const DEFAULT_ROOT_DIR = path.resolve(__dirname, '..', '..');
const STANDALONE_MEM_CACHE = new Map();
const MAX_STANDALONE_CACHE_ENTRIES = 32;

const CH31_FILES = Object.freeze([
  'vendor/message-bookmarks/bookmarks-styles.js',
  'vendor/message-bookmarks/bookmarks-anchor.js',
  'vendor/message-bookmarks/bookmarks-ui.js',
  'vendor/message-bookmarks/bookmarks-client.js',
]);

const CH31_CONFIG_KEYS = Object.freeze([
  'messageBookmarks',
  'language',
  'lang',
]);

const MESSAGE_BOOKMARKS_CLEANUP_SNIPPET = `
      const host = typeof window !== 'undefined' ? window : globalThis;
      try { (host.__agPrismMessageBookmarksPending || globalThis.__agPrismMessageBookmarksPending)?.(); } catch {}
      try { (host.__agPrismMessageBookmarks || globalThis.__agPrismMessageBookmarks)?.destroy?.(); } catch {}
      for (const suffix of ['', 'Factory', 'Styles', 'Anchor', 'Ui', 'Pending']) {
        const key = '__agPrismMessageBookmarks' + suffix;
        try { delete host[key]; } catch {}
        try { delete globalThis[key]; } catch {}
      }
      try { delete host.__agPrismBookmarksResolve; } catch {}
      try { delete globalThis.__agPrismBookmarksResolve; } catch {}`;

const MESSAGE_BOOKMARKS_REMOVE_EXPRESSION = `(() => {${MESSAGE_BOOKMARKS_CLEANUP_SNIPPET}
  return { ok: true, status: 'off' };
})()`;

function shouldEnableMessageBookmarks(cfg) {
  if (!cfg || typeof cfg !== 'object') return true;
  return cfg.messageBookmarks !== 'off' && cfg.messageBookmarks !== false;
}

let cachedMinWrap = '';

function getMinifiedCh31Wrapper() {
  if (cachedMinWrap) return cachedMinWrap;
  const tpl = `(() => {
  try {
${CHANNEL_MAIN_FRAME_HOST_GUARD}
    const rootWin = typeof window !== 'undefined' ? window : globalThis;
    const isChannelOn = (c) => Boolean(!c || (c.messageBookmarks !== 'off' && c.messageBookmarks !== false));
    const cleanupChannel = () => {${MESSAGE_BOOKMARKS_CLEANUP_SNIPPET}};
    const getLiveCfg = () => {
      try {
        const api = rootWin.__agPrism || rootWin.__agClaudeStyle || globalThis.__agPrism || globalThis.__agClaudeStyle;
        const st = api?.getState?.();
        return st && st.cfg && typeof st.cfg === 'object' ? st.cfg : null;
      } catch { return null; }
    };
    const bootCfg = __BC__;
    const targetHash = __TH__;
    const mountOrReuse = () => {
      if (needDomMarkerOnReady && !hasDomMarker() && (isPlainHttpLocalhost || !/\\bantigravity\\b/i.test(String(document.title || '')))) {
        return { ok: false, status: 'skipped-non-host' };
      }
      const liveCfg = getLiveCfg();
      const effectiveCfg = liveCfg ? Object.assign({}, bootCfg, liveCfg) : bootCfg;
      if (liveCfg && !isChannelOn(effectiveCfg)) {
        cleanupChannel();
        return { ok: true, status: 'off', skippedByLiveCfg: true };
      }
      const resolvedLang = effectiveCfg.language || effectiveCfg.lang || 'auto';
      const syncOpts = Object.assign({}, effectiveCfg, { enabled: true, lang: resolvedLang, language: resolvedLang });
      const existing = rootWin.__agPrismMessageBookmarks || globalThis.__agPrismMessageBookmarks;
      if (existing && !existing.getDebugState?.()?.destroyed && existing.getStatus?.()?.status !== 'destroyed' && existing.__prismCodeHash === targetHash) {
        try { existing.sync?.(syncOpts); } catch { return { ok: false, status: 'reuse-sync-failed', codeHash: targetHash }; }
        return { ok: true, reused: true, codeHash: targetHash };
      }
      cleanupChannel();
      __RAW_BODY__;
      let mounted = rootWin.__agPrismMessageBookmarks || globalThis.__agPrismMessageBookmarks;
      const factory = rootWin.__agPrismMessageBookmarksFactory || globalThis.__agPrismMessageBookmarksFactory;
      const createFn = typeof factory === 'function' ? factory : factory?.createMessageBookmarksController;
      if (!mounted && typeof createFn === 'function') {
        try { mounted = createFn({ win: rootWin, doc: document, config: syncOpts }); } catch { mounted = null; }
      }
      if (!mounted || typeof mounted !== 'object') {
        cleanupChannel();
        return { ok: false, status: 'mount-failed', codeHash: targetHash };
      }
      mounted.__prismCodeHash = targetHash;
      try { rootWin.__agPrismMessageBookmarks = mounted; } catch {}
      try { globalThis.__agPrismMessageBookmarks = mounted; } catch {}
      try { mounted.sync?.(syncOpts); } catch {
        cleanupChannel();
        return { ok: false, status: 'sync-failed', codeHash: targetHash };
      }
      return { ok: true, status: 'mounted', codeHash: targetHash };
    };
    if ((needDomMarkerOnReady || !document.documentElement) && typeof document.addEventListener === 'function') {
      let cancelled = false;
      const cancelPending = () => {
        cancelled = true;
        try { document.removeEventListener?.('DOMContentLoaded', onReady); } catch {}
        try { if (rootWin.__agPrismMessageBookmarksPending === cancelPending) delete rootWin.__agPrismMessageBookmarksPending; } catch {}
        try { if (globalThis.__agPrismMessageBookmarksPending === cancelPending) delete globalThis.__agPrismMessageBookmarksPending; } catch {}
      };
      const onReady = () => { if (cancelled) return; cancelPending(); try { mountOrReuse(); } catch {} };
      try { (rootWin.__agPrismMessageBookmarksPending || globalThis.__agPrismMessageBookmarksPending)?.(); } catch {}
      try { rootWin.__agPrismMessageBookmarksPending = cancelPending; } catch {}
      try { globalThis.__agPrismMessageBookmarksPending = cancelPending; } catch {}
      document.addEventListener('DOMContentLoaded', onReady, { once: true });
      return { ok: true, status: 'deferred', codeHash: targetHash };
    }
    return mountOrReuse();
  } catch (err) {
    return __ERR_BND__(err);
  }
})()`;
  cachedMinWrap = minifySingleSource(tpl, { allowMemberProps: false })
    .replace(/__ERR_BND__\(([^)]+)\)/, (_, v) => `{ ok: false, status: 'error', channel: 'messageBookmarks', error: String(${v} && ${v}.message || ${v}).slice(0, 300), stack: String(${v} && ${v}.stack || '').slice(0, 600) }`);
  return cachedMinWrap;
}

function createMessageBookmarksBuilders({ rootDir = DEFAULT_ROOT_DIR, readConfig = null, bundleCache = null } = {}) {
  const resolveCfg = (rawConfig) => {
    if (rawConfig && typeof rawConfig === 'object') return reconcileConfigAliases(rawConfig);
    if (typeof readConfig === 'function') return reconcileConfigAliases(readConfig());
    return reconcileConfigAliases(DEFAULT_CONFIG);
  };

  function shouldEnableMessageBookmarksBound(config = null) {
    return shouldEnableMessageBookmarks(resolveCfg(config));
  }

  function buildMessageBookmarksChannelBound(config = null, opts = null) {
    const { resolvedCfg, resolvedOpts } = unwrapConfigAndOpts(config, opts, CH31_CONFIG_KEYS);
    const cfg = resolveCfg(resolvedCfg);
    if (!shouldEnableMessageBookmarks(cfg)) return '';

    const { minRuntime, codeHash } = readCompiledChannelAssets({
      standalone: STANDALONE_MEM_CACHE,
      limit: MAX_STANDALONE_CACHE_ENTRIES,
      channelName: 'messageBookmarks',
      relFiles: CH31_FILES,
      baseRootDir: rootDir,
      bundleCache,
      opts: resolvedOpts,
    });
    if (!minRuntime || !codeHash) return '';

    const lang = cfg.language || cfg.lang || 'auto';
    const bootCfg = buildBootConfigSlice(cfg, 'messageBookmarks', {
      messageBookmarks: cfg.messageBookmarks,
      language: lang,
      lang,
    });
    const slots = {
      __BC__: serializeJsonForEval(bootCfg),
      __TH__: serializeJsonForEval(codeHash),
      __RAW_BODY__: minRuntime,
    };
    return tagChannelExpressionHash(
      getMinifiedCh31Wrapper().replace(/__BC__|__TH__|__RAW_BODY__/g, (tok) => slots[tok]),
      codeHash
    );
  }

  function clearMessageBookmarksMemCacheBound() {
    STANDALONE_MEM_CACHE.clear();
    try { bundleCache?.setChannelMemCache?.('messageBookmarks', null); } catch {}
  }

  return {
    shouldEnableMessageBookmarks: shouldEnableMessageBookmarksBound,
    buildMessageBookmarksChannel: buildMessageBookmarksChannelBound,
    clearMessageBookmarksMemCache: clearMessageBookmarksMemCacheBound,
    MESSAGE_BOOKMARKS_REMOVE_EXPRESSION,
  };
}

const defaultBuilders = createMessageBookmarksBuilders();

module.exports = {
  MESSAGE_BOOKMARKS_REMOVE_EXPRESSION,
  buildMessageBookmarksChannel: (c, o) => defaultBuilders.buildMessageBookmarksChannel(c, o),
  clearMessageBookmarksMemCache: () => defaultBuilders.clearMessageBookmarksMemCache(),
  shouldEnableMessageBookmarks,
  createMessageBookmarksBuilders,
};
