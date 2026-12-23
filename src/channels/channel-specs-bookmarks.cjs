// Ch31 Message Bookmarks static channel specification
'use strict';

const { defineSpec, resolveChannelLocaleSig } = require('./channel-spec.cjs');
const { stdProbe } = require('./channel-specs-assets.cjs');

const BOOKMARKS_SPECS = Object.freeze([
  defineSpec({
    id: 'messageBookmarks', channelNumber: 31, order: 310, tier: 'addon', topLevelPack: true,
    label: 'Message Bookmarks & Selection Capture', configKeys: ['messageBookmarks', 'language'],
    files: [
      'vendor/message-bookmarks/bookmarks-styles.js',
      'vendor/message-bookmarks/bookmarks-anchor.js',
      'vendor/message-bookmarks/bookmarks-ui.js',
      'vendor/message-bookmarks/bookmarks-client.js',
    ],
    mountGlobal: '__agPrismMessageBookmarks', bindingConst: 'BOOKMARKS_BINDING',
    respectSkippedByLiveCfg: true, tracksSkippedNonHost: true, budgetBytes: 64 * 1024,
    probeLines: stdProbe('hasMessageBookmarks', 'messageBookmarksCodeHash', '__agPrismMessageBookmarks', "!$g.getDebugState?.()?.destroyed && $g.getStatus?.()?.status !== 'destroyed'"),
    fieldOverrides: { skippedField: 'messageBookmarksSkipped', bindingAddedField: 'messageBookmarksBindingAdded', cdpShouldFn: 'shouldEnableMessageBookmarks', cdpBuildFn: 'buildMessageBookmarksChannel', cdpRemoveConst: 'MESSAGE_BOOKMARKS_REMOVE_EXPRESSION' },
    defaultShouldEnable: (cfg) => cfg?.messageBookmarks !== 'off' && cfg?.messageBookmarks !== false,
    cfgSig: (cfg) => (cfg?.messageBookmarks !== 'off' && cfg?.messageBookmarks !== false ? (resolveChannelLocaleSig(cfg) ? `on:${resolveChannelLocaleSig(cfg)}` : 'on') : 'off'),
  }),
]);

module.exports = { BOOKMARKS_SPECS };
