// Ch32 Power Suite styles (100% pure ASCII CSS, zero :has(), Borealis & Classic adaptive)
(function (root) {
  'use strict';
  const G = root || (typeof globalThis !== 'undefined' ? globalThis : typeof window !== 'undefined' ? window : null);
  if (!G) return;

  const STYLE_ID = 'ag-prism-power-suite-css';
  const CSS = [
    '#ag-prism-power-root{position:fixed;inset:0;pointer-events:none;z-index:2147482890;font-family:var(--b-fn,var(--font-sans,-apple-system,BlinkMacSystemFont,sans-serif));font-variant-numeric:tabular-nums;}',
    '.ag-prism-ps-git-bar{display:flex;flex-wrap:wrap;align-items:center;gap:6px;margin:0 0 6px 2px;max-width:100%;}',
    '.ag-prism-ps-git-pill{appearance:none;display:inline-flex;align-items:center;gap:6px;height:24px;padding:0 9px;border-radius:99px;border:1px solid var(--b-bd1,var(--border,rgba(128,128,128,.18)));background:var(--b-sf,var(--card,#faf8f5));color:var(--b-i2,var(--secondary-foreground,#555));font-family:var(--b-fn,inherit);font-size:11.5px;font-weight:560;cursor:pointer;max-width:100%;transition:background-color .14s ease,color .14s ease,border-color .14s ease;}',
    '.ag-prism-ps-git-pill:hover{background:var(--b-hv,rgba(128,128,128,.1));color:var(--b-i1,var(--foreground,#111));border-color:rgba(221,119,73,.42);}',
    '.ag-prism-ps-git-repo{opacity:.72;max-width:120px;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;}',
    '.ag-prism-ps-git-branch{max-width:180px;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;color:var(--b-i1,var(--foreground,#111));font-weight:620;}',
    '.ag-prism-ps-git-dot{width:6px;height:6px;border-radius:99px;background:#D97706;flex:none;}',
    '.ag-prism-ps-git-wt{font-size:10px;padding:0 5px;border-radius:99px;background:var(--ceid,rgba(128,128,128,.14));color:var(--b-i2,#666);}',
    '.ag-prism-ps-pop{position:fixed;z-index:2147482935;width:290px;max-width:calc(100vw - 24px);max-height:340px;display:flex;flex-direction:column;border-radius:15px;background:var(--b-sf,var(--card,#faf8f5));color:var(--b-i1,var(--foreground,#111));border:1px solid var(--b-bd1,var(--border,rgba(128,128,128,.18)));box-shadow:var(--cmsh,var(--b-e3,0 18px 42px -12px rgba(0,0,0,.26)));overflow:hidden;pointer-events:auto;}',
    '.ag-prism-ps-pop-head{padding:10px 12px 8px;border-bottom:1px solid var(--b-bd1,rgba(128,128,128,.12));display:flex;flex-direction:column;gap:6px;}',
    '.ag-prism-ps-pop-title{font-size:12px;font-weight:650;display:flex;align-items:center;justify-content:space-between;gap:6px;}',
    '.ag-prism-ps-pop-path{font-size:10.5px;color:var(--b-i3,#888);overflow:hidden;text-overflow:ellipsis;white-space:nowrap;}',
    '.ag-prism-ps-input{width:100%;height:30px;padding:0 9px;box-sizing:border-box;border-radius:9px;border:1px solid var(--b-bd1,rgba(128,128,128,.2));background:var(--b-wl,rgba(128,128,128,.06));color:var(--b-i1,var(--foreground,#111));font-family:inherit;font-size:12px;outline:none;}',
    '.ag-prism-ps-input:focus{border-color:#DD7749;box-shadow:0 0 0 2px rgba(221,119,73,.18);}',
    '.ag-prism-ps-br-list{flex:1 1 auto;overflow-y:auto;padding:6px;display:flex;flex-direction:column;gap:2px;}',
    '.ag-prism-ps-br-item{appearance:none;width:100%;padding:6px 9px;border:0;border-radius:9px;background:transparent;color:var(--b-i1,var(--foreground,#111));font-family:inherit;font-size:12px;display:flex;align-items:center;justify-content:space-between;gap:8px;cursor:pointer;text-align:left;transition:background-color .12s;}',
    '.ag-prism-ps-br-item:hover{background:var(--b-hv,rgba(128,128,128,.1));}',
    '.ag-prism-ps-br-item[data-current="1"]{background:var(--sa,rgba(221,119,73,.14));font-weight:620;}',
    '.ag-prism-ps-br-item[data-locked="1"]{opacity:.55;cursor:not-allowed;}',
    '.ag-prism-ps-br-tag{font-size:10px;color:var(--b-i3,#888);flex:none;}',
    '.ag-prism-ps-nav-btn{appearance:none;width:100%;height:34px;min-height:34px;padding:0 10px;border:0;border-radius:10px;background:transparent;color:var(--s2,var(--b-i2,var(--secondary-foreground,#555)));font-family:var(--b-fn,var(--font-sans,inherit));font-size:13px;font-weight:500;display:flex;align-items:center;justify-content:space-between;gap:10px;cursor:pointer;text-align:left;transition:background-color .15s ease,color .15s ease;}',
    '.ag-prism-ps-nav-btn:hover{background:var(--sv,var(--b-hv,rgba(128,128,128,.09)));color:var(--s1,var(--b-i1,var(--foreground,#111)));}',
    '.ag-prism-ps-nav-btn[data-open="1"]{background:var(--sa,var(--b-hi,rgba(128,128,128,.12)));color:var(--sai,var(--b-i1,var(--foreground,#111)));font-weight:600;}',
    '.ag-prism-ps-nav-lead{display:inline-flex;align-items:center;gap:10px;min-width:0;overflow:hidden;}',
    '.ag-prism-ps-nav-kbd{font-size:10.5px;color:var(--b-i3,#888);opacity:.8;}',
    'html[data-ag-br-rail="1"] .ag-prism-ps-nav-btn,html[data-ag-cs-sidebar-collapsed="1"] .ag-prism-ps-nav-btn{width:36px!important;height:36px!important;padding:0!important;margin:0 auto 2px!important;justify-content:center!important;border-radius:12px!important;}',
    'html[data-ag-br-rail="1"] .ag-prism-ps-nav-lead>span,html[data-ag-br-rail="1"] .ag-prism-ps-nav-kbd,html[data-ag-cs-sidebar-collapsed="1"] .ag-prism-ps-nav-lead>span,html[data-ag-cs-sidebar-collapsed="1"] .ag-prism-ps-nav-kbd{display:none!important;}',
    '.ag-prism-ps-backdrop{position:fixed;inset:0;background:rgba(15,12,9,.16);opacity:0;pointer-events:none;transition:opacity .15s ease;}',
    '.ag-prism-ps-backdrop[data-open="1"]{opacity:1;pointer-events:auto;}',
    '.ag-prism-ps-modal{position:fixed;top:64px;left:50%;width:min(580px,calc(100vw - 32px));max-height:min(560px,calc(100vh - 110px));display:flex;flex-direction:column;border-radius:18px;background:var(--b-sf,var(--card,#faf8f5));color:var(--b-i1,var(--foreground,#1c1814));border:1px solid var(--b-bd1,var(--border,rgba(128,128,128,.18)));box-shadow:var(--cmsh,var(--b-e3,0 24px 56px -14px rgba(0,0,0,.28)));overflow:hidden;opacity:0;pointer-events:none;transform:translate3d(-50%,-8px,0) scale(.98);transition:opacity .15s ease,transform .22s var(--b-sp,cubic-bezier(.22,1,.36,1));}',
    '.ag-prism-ps-modal[data-open="1"]{opacity:1;pointer-events:auto;transform:translate3d(-50%,0,0) scale(1);}',
    '.ag-prism-ps-mhead{padding:12px 14px 10px;border-bottom:1px solid var(--b-bd1,rgba(128,128,128,.12));display:flex;flex-direction:column;gap:8px;}',
    '.ag-prism-ps-mhead-row{display:flex;align-items:center;gap:8px;}',
    '.ag-prism-ps-tabs{display:flex;align-items:center;justify-content:space-between;gap:6px;}',
    '.ag-prism-ps-tab-grp{display:inline-flex;align-items:center;gap:4px;}',
    '.ag-prism-ps-tab{appearance:none;height:24px;padding:0 9px;border:0;border-radius:99px;background:var(--ceid,rgba(128,128,128,.12));color:var(--b-i2,#555);font-family:inherit;font-size:11.5px;font-weight:560;cursor:pointer;transition:background-color .14s,color .14s;}',
    '.ag-prism-ps-tab[data-active="1"]{background:linear-gradient(158deg,#F0A476 0%,#DC7648 62%,#C85F36 100%);color:#FFFDF9;}',
    '.ag-prism-ps-meta{font-size:11px;color:var(--b-i3,#888);}',
    '.ag-prism-ps-results{flex:1 1 auto;min-height:120px;overflow-y:auto;padding:10px 12px;display:flex;flex-direction:column;gap:6px;}',
    '.ag-prism-ps-hit{display:flex;flex-direction:column;gap:4px;padding:9px 11px;border-radius:12px;background:var(--b-wl,rgba(128,128,128,.05));border:1px solid var(--b-bd1,rgba(128,128,128,.12));cursor:pointer;transition:background-color .14s,transform .14s;}',
    '.ag-prism-ps-hit:hover{background:var(--b-hv,rgba(128,128,128,.1));transform:translateY(-1px);}',
    '.ag-prism-ps-hit-top{display:flex;align-items:center;justify-content:space-between;gap:8px;}',
    '.ag-prism-ps-hit-title{font-size:12.5px;font-weight:620;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;flex:1;}',
    '.ag-prism-ps-badge{font-size:10px;font-weight:600;padding:1px 6px;border-radius:99px;background:var(--ceid,rgba(128,128,128,.14));color:var(--b-i2,#555);flex:none;}',
    '.ag-prism-ps-hit-snip{font-size:11.5px;line-height:1.45;color:var(--b-i2,#555);word-break:break-word;font-family:var(--b-fn,inherit);}',
    '.ag-prism-ps-hit-snip[data-mono="1"]{font-family:var(--b-mn,ui-monospace,monospace);font-size:11px;}',
    '.ag-prism-ps-foot{padding:8px 14px;border-top:1px solid var(--b-bd1,rgba(128,128,128,.12));display:flex;align-items:center;justify-content:space-between;gap:8px;font-size:11px;color:var(--b-i3,#888);}',
    '.ag-prism-ps-sync-acts{display:inline-flex;align-items:center;gap:6px;}',
    '.ag-prism-ps-mini-btn{appearance:none;height:24px;padding:0 9px;border:0;border-radius:8px;background:var(--ceid,rgba(128,128,128,.14));color:var(--b-i1,#333);font-family:inherit;font-size:11px;font-weight:580;cursor:pointer;}',
    '.ag-prism-ps-mini-btn:hover{background:var(--b-hv,rgba(128,128,128,.22));}',
    '.ag-prism-ps-toast{position:fixed;right:20px;bottom:24px;z-index:2147482945;display:inline-flex;align-items:center;gap:10px;padding:8px 13px;border-radius:12px;background:var(--b-sf,var(--card,#1e1b18));color:var(--b-i1,var(--foreground,#fff));border:1px solid var(--b-bd1,rgba(128,128,128,.18));box-shadow:var(--b-e2,0 12px 28px -8px rgba(0,0,0,.28));font-size:12.5px;font-weight:540;pointer-events:auto;opacity:0;transform:translateY(8px);transition:opacity .16s ease,transform .2s var(--b-sp,ease);}',
    '.ag-prism-ps-toast[data-visible="1"]{opacity:1;transform:none;}',
    '.ag-prism-ps-toast-btn{appearance:none;border:0;border-radius:7px;padding:3px 8px;background:linear-gradient(158deg,#F0A476 0%,#DC7648 100%);color:#FFFDF9;font-family:inherit;font-size:11.5px;font-weight:600;cursor:pointer;}',
  ].join('');

  const api = { STYLE_ID, CSS };
  G.__agPrismPowerSuiteStyles = api;
  if (typeof module === 'object' && module.exports) module.exports = api;
})(typeof globalThis !== 'undefined' ? globalThis : typeof window !== 'undefined' ? window : null);
