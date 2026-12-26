// Ch33 Power Suite static channel specification
'use strict';

const { defineSpec, resolveChannelLocaleSig } = require('./channel-spec.cjs');
const { stdProbe } = require('./channel-specs-assets.cjs');

const isPowerOn = (cfg) => (
  (cfg?.longPasteToAttachment !== 'off' && cfg?.longPasteToAttachment !== false) ||
  (cfg?.gitBranchPill !== 'off' && cfg?.gitBranchPill !== false) ||
  (cfg?.historyFulltextSearch === 'on' || cfg?.historyFulltextSearch === true) ||
  (cfg?.mcpAutoCollapse !== 'off' && cfg?.mcpAutoCollapse !== false) ||
  (cfg?.gdriveConfigSync === 'on' || cfg?.gdriveConfigSync === true)
);

const POWER_SUITE_SPECS = Object.freeze([
  defineSpec({
    id: 'powerSuite', channelNumber: 33, order: 330, tier: 'addon', topLevelPack: true,
    label: 'Power Suite (Long Paste, Git Pill, Full-Text Search, GDrive Sync)',
    configKeys: ['longPasteToAttachment', 'gitBranchPill', 'historyFulltextSearch', 'mcpAutoCollapse', 'gdriveConfigSync', 'gdriveSyncExcludeSecrets', 'language'],
    files: [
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
    ],
    mountGlobal: '__agPrismPowerSuite', bindingConst: 'POWER_SUITE_BINDING',
    respectSkippedByLiveCfg: true, tracksSkippedNonHost: true, budgetBytes: 120 * 1024,
    probeLines: stdProbe('hasPowerSuite', 'powerSuiteCodeHash', '__agPrismPowerSuite', "!$g.getDebugState?.()?.destroyed && $g.getStatus?.()?.status !== 'destroyed'"),
    fieldOverrides: { skippedField: 'powerSuiteSkipped', bindingAddedField: 'powerSuiteBindingAdded', cdpShouldFn: 'shouldEnablePowerSuite', cdpBuildFn: 'buildPowerSuiteChannel', cdpRemoveConst: 'POWER_SUITE_REMOVE_EXPRESSION' },
    defaultShouldEnable: isPowerOn,
    cfgSig: (cfg) => {
      if (!isPowerOn(cfg)) return 'off';
      const flags = [
        cfg?.longPasteToAttachment === 'off' ? 0 : 1,
        cfg?.gitBranchPill === 'off' ? 0 : 1,
        cfg?.historyFulltextSearch === 'on' ? 1 : 0,
        cfg?.mcpAutoCollapse === 'off' ? 0 : 1,
        cfg?.gdriveConfigSync === 'on' ? 1 : 0,
        cfg?.gdriveSyncExcludeSecrets === 'off' ? 0 : 1,
      ].join('');
      return `on:${flags}:${resolveChannelLocaleSig(cfg) || 'auto'}`;
    },
  }),
]);

module.exports = { POWER_SUITE_SPECS };
