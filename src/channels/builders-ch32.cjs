// Ch32 Power Suite channel compiler (long-paste to attachment, Git branch pill, full-text history search, Google Drive sync)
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

const CH32_FILES = Object.freeze([
  'vendor/power-suite/power-styles.js',
  'vendor/power-suite/long-paste.js',
  'vendor/power-suite/git-pill.js',
  'vendor/power-suite/history-search-ui.js',
  'vendor/power-suite/mcp-collapse.js',
  'vendor/power-suite/slash-filter.js',
  'vendor/power-suite/orb-states.js',
  'vendor/power-suite/orb-engine.js',
  'vendor/power-suite/orb-sensors.js',
  'vendor/power-suite/composer.js',
  'vendor/power-suite/power-client.js',
]);

const CH32_CONFIG_KEYS = Object.freeze([
  'longPasteToAttachment',
  'gitBranchPill',
  'historyFulltextSearch',
  'mcpAutoCollapse',
  'gdriveConfigSync',
  'gdriveSyncExcludeSecrets',
  'language',
  'lang',
]);

const POWER_SUITE_CLEANUP_SNIPPET = `
      const host = typeof window !== 'undefined' ? window : globalThis;
      try { (host.__agPrismPowerSuitePending || globalThis.__agPrismPowerSuitePending)?.(); } catch {}
      try { (host.__agPrismPowerSuite || globalThis.__agPrismPowerSuite)?.destroy?.(); } catch {}
      for (const suffix of ['', 'Factory', 'Styles', 'LongPaste', 'GitPill', 'HistorySearch', 'McpCollapse', 'SlashFilter', 'OrbStates', 'OrbEngine', 'OrbSensors', 'Composer', 'Pending']) {
        const key = '__agPrismPowerSuite' + suffix;
        try { delete host[key]; } catch {}
        try { delete globalThis[key]; } catch {}
      }
      try { delete host.__agPrismPowerSuiteResolve; } catch {}
      try { delete globalThis.__agPrismPowerSuiteResolve; } catch {}`;

const POWER_SUITE_REMOVE_EXPRESSION = `(() => {${POWER_SUITE_CLEANUP_SNIPPET}
  return { ok: true, status: 'off' };
})()`;

function shouldEnablePowerSuite(cfg) {
  if (!cfg || typeof cfg !== 'object') return true;
  return (
    (cfg.longPasteToAttachment !== 'off' && cfg.longPasteToAttachment !== false) ||
    (cfg.gitBranchPill !== 'off' && cfg.gitBranchPill !== false) ||
    (cfg.historyFulltextSearch === 'on' || cfg.historyFulltextSearch === true) ||
    (cfg.mcpAutoCollapse !== 'off' && cfg.mcpAutoCollapse !== false) ||
    (cfg.gdriveConfigSync === 'on' || cfg.gdriveConfigSync === true)
  );
}

let cachedMinWrap = '';

function getMinifiedCh32Wrapper() {
  if (cachedMinWrap) return cachedMinWrap;
  const tpl = `(() => {
  try {
${CHANNEL_MAIN_FRAME_HOST_GUARD}
    const rootWin = typeof window !== 'undefined' ? window : globalThis;
    const isChannelOn = (c) => Boolean(!c || (c.longPasteToAttachment !== 'off' && c.longPasteToAttachment !== false) || (c.gitBranchPill !== 'off' && c.gitBranchPill !== false) || c.historyFulltextSearch === 'on' || c.historyFulltextSearch === true || (c.mcpAutoCollapse !== 'off' && c.mcpAutoCollapse !== false) || c.gdriveConfigSync === 'on' || c.gdriveConfigSync === true);
    const cleanupChannel = () => {${POWER_SUITE_CLEANUP_SNIPPET}};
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
      const syncOpts = Object.assign({}, effectiveCfg, { lang: resolvedLang, language: resolvedLang });
      const existing = rootWin.__agPrismPowerSuite || globalThis.__agPrismPowerSuite;
      if (existing && !existing.getDebugState?.()?.destroyed && existing.getStatus?.()?.status !== 'destroyed' && existing.__prismCodeHash === targetHash) {
        try { existing.sync?.(syncOpts); } catch { return { ok: false, status: 'reuse-sync-failed', codeHash: targetHash }; }
        return { ok: true, reused: true, codeHash: targetHash };
      }
      cleanupChannel();
      __RAW_BODY__;
      let mounted = rootWin.__agPrismPowerSuite || globalThis.__agPrismPowerSuite;
      const factory = rootWin.__agPrismPowerSuiteFactory || globalThis.__agPrismPowerSuiteFactory;
      const createFn = typeof factory === 'function' ? factory : factory?.createPowerSuiteController;
      if (!mounted && typeof createFn === 'function') {
        try { mounted = createFn({ win: rootWin, doc: document, config: syncOpts }); } catch { mounted = null; }
      }
      if (!mounted || typeof mounted !== 'object') {
        cleanupChannel();
        return { ok: false, status: 'mount-failed', codeHash: targetHash };
      }
      mounted.__prismCodeHash = targetHash;
      try { rootWin.__agPrismPowerSuite = mounted; } catch {}
      try { globalThis.__agPrismPowerSuite = mounted; } catch {}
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
        try { if (rootWin.__agPrismPowerSuitePending === cancelPending) delete rootWin.__agPrismPowerSuitePending; } catch {}
        try { if (globalThis.__agPrismPowerSuitePending === cancelPending) delete globalThis.__agPrismPowerSuitePending; } catch {}
      };
      const onReady = () => { if (cancelled) return; cancelPending(); try { mountOrReuse(); } catch {} };
      try { (rootWin.__agPrismPowerSuitePending || globalThis.__agPrismPowerSuitePending)?.(); } catch {}
      try { rootWin.__agPrismPowerSuitePending = cancelPending; } catch {}
      try { globalThis.__agPrismPowerSuitePending = cancelPending; } catch {}
      document.addEventListener('DOMContentLoaded', onReady, { once: true });
      return { ok: true, status: 'deferred', codeHash: targetHash };
    }
    return mountOrReuse();
  } catch (err) {
    return __ERR_BND__(err);
  }
})()`;
  cachedMinWrap = minifySingleSource(tpl, { allowMemberProps: false })
    .replace(/__ERR_BND__\(([^)]+)\)/, (_, v) => `{ ok: false, status: 'error', channel: 'powerSuite', error: String(${v} && ${v}.message || ${v}).slice(0, 300), stack: String(${v} && ${v}.stack || '').slice(0, 600) }`);
  return cachedMinWrap;
}

function createPowerSuiteBuilders({ rootDir = DEFAULT_ROOT_DIR, readConfig = null, bundleCache = null } = {}) {
  const resolveCfg = (rawConfig) => {
    if (rawConfig && typeof rawConfig === 'object') return reconcileConfigAliases(rawConfig);
    if (typeof readConfig === 'function') return reconcileConfigAliases(readConfig());
    return reconcileConfigAliases(DEFAULT_CONFIG);
  };

  function shouldEnablePowerSuiteBound(config = null) {
    return shouldEnablePowerSuite(resolveCfg(config));
  }

  function buildPowerSuiteChannelBound(config = null, opts = null) {
    const { resolvedCfg, resolvedOpts } = unwrapConfigAndOpts(config, opts, CH32_CONFIG_KEYS);
    const cfg = resolveCfg(resolvedCfg);
    if (!shouldEnablePowerSuite(cfg)) return '';

    const { minRuntime, codeHash } = readCompiledChannelAssets({
      standalone: STANDALONE_MEM_CACHE,
      limit: MAX_STANDALONE_CACHE_ENTRIES,
      channelName: 'powerSuite',
      relFiles: CH32_FILES,
      baseRootDir: rootDir,
      bundleCache,
      opts: resolvedOpts,
    });
    if (!minRuntime || !codeHash) return '';

    const lang = cfg.language || cfg.lang || 'auto';
    const bootCfg = buildBootConfigSlice(cfg, 'powerSuite', {
      longPasteToAttachment: cfg.longPasteToAttachment,
      gitBranchPill: cfg.gitBranchPill,
      historyFulltextSearch: cfg.historyFulltextSearch,
      mcpAutoCollapse: cfg.mcpAutoCollapse,
      gdriveConfigSync: cfg.gdriveConfigSync,
      gdriveSyncExcludeSecrets: cfg.gdriveSyncExcludeSecrets,
      language: lang,
      lang,
    });
    const slots = {
      __BC__: serializeJsonForEval(bootCfg),
      __TH__: serializeJsonForEval(codeHash),
      __RAW_BODY__: minRuntime,
    };
    return tagChannelExpressionHash(
      getMinifiedCh32Wrapper().replace(/__BC__|__TH__|__RAW_BODY__/g, (tok) => slots[tok]),
      codeHash
    );
  }

  function clearPowerSuiteMemCacheBound() {
    STANDALONE_MEM_CACHE.clear();
    try { bundleCache?.setChannelMemCache?.('powerSuite', null); } catch {}
  }

  return {
    shouldEnablePowerSuite: shouldEnablePowerSuiteBound,
    buildPowerSuiteChannel: buildPowerSuiteChannelBound,
    clearPowerSuiteMemCache: clearPowerSuiteMemCacheBound,
    POWER_SUITE_REMOVE_EXPRESSION,
  };
}

const defaultBuilders = createPowerSuiteBuilders();

module.exports = {
  POWER_SUITE_REMOVE_EXPRESSION,
  buildPowerSuiteChannel: (c, o) => defaultBuilders.buildPowerSuiteChannel(c, o),
  clearPowerSuiteMemCache: () => defaultBuilders.clearPowerSuiteMemCache(),
  shouldEnablePowerSuite,
  createPowerSuiteBuilders,
};
