// Ch17 S1 Project Partitions Hierarchy Anchor & Direct Pointer DnD (vendor/project-partitions/partitions-dnd.js)
(function (root) {
'use strict';
const G = root || (typeof globalThis !== 'undefined' ? globalThis : typeof window !== 'undefined' ? window : null);
if (!G) return;
const STYLE_ID = 'ag-prism-partitions-dnd-css';
const SVG_NS = 'http://www.w3.org/2000/svg';
const DROP_A = 'data-sidebar-section-drop-id', SHIFT_A = 'data-ag-pp-shift-item', OWNED_A = 'data-ag-owned', ROOT = '.ag-prism-partitions-root', REC = '.ag-pp-recent-root', SEC = '.ag-prism-part-section', PROJ = '.ag-prism-part-project', PROW = '.ag-prism-part-proj-row', SB = '[data-testid="conversation-list-sidebar"]';
const MAIN_SEL = `[${DROP_A}="main-section-header"],[${DROP_A}="all"]`, PIN_SEL = `[${DROP_A}="pinned"],[data-testid="pinned-section-header"]`;
const ga = (e, k) => e?.getAttribute?.(k), sa = (e, k, v) => e?.setAttribute?.(k, v), ra = (e, k) => e?.removeAttribute?.(k), qs = (e, s) => e?.querySelector?.(s) || null, qsa = (e, s) => e?.querySelectorAll?.(s) || [];
const DRAG_THRESHOLD_PX = 5;
const EDGE_ZONE_PX = 40;
const AUTO_ASSIGN_TTL_MS = 60000;
const NO_TR = 'translate:no,data-no-translate:true,data-ag-localization-skip:true,data-agy-no-translate:true,data-antigravity-zh-skip:1,data-ag-no-i18n:1,data-agi18n-ignore:true,data-ag-owned:1'.split(',').map((s) => s.split(':'));
const SUPPORTED_LOCALES = Object.freeze(['zh-CN', 'zh-TW', 'en', 'ja', 'ko', 'es', 'fr', 'de', 'tr', 'vi', 'pt-BR']);
const I18N = Object.freeze({
'zh-CN': { expandAll: '展开分区内全部项目', collapseAll: '收起分区内全部项目', addProj: '在此分区新建项目', dropOut: '拖出分区（归入未分组）', autoAssigned: '新项目已自动归入「{name}」', draggingPart: '调整分区排序', draggingProj: '拖动项目' },
'zh-TW': { expandAll: '展開分區內全部專案', collapseAll: '收合分區內全部專案', addProj: '在此分區新增專案', dropOut: '拖出分區（歸入未分組）', autoAssigned: '新專案已自動歸入「{name}」', draggingPart: '調整分區排序', draggingProj: '拖曳專案' },
en: { expandAll: 'Expand all projects in partition', collapseAll: 'Collapse all projects in partition', addProj: 'New project in this partition', dropOut: 'Remove from partition', autoAssigned: 'New project auto-assigned to "{name}"', draggingPart: 'Reorder partition', draggingProj: 'Move project' },
ja: { expandAll: 'パーティション内をすべて展開', collapseAll: 'パーティション内をすべて折りたたむ', addProj: 'このパーティションに新規プロジェクト', dropOut: 'パーティションから外す', autoAssigned: '新規プロジェクトを「{name}」へ自動分類しました', draggingPart: 'パーティション並べ替え', draggingProj: 'プロジェクトを移動' },
ko: { expandAll: '파티션 내 모든 프로젝트 펼치기', collapseAll: '파티션 내 모든 프로젝트 접기', addProj: '이 파티션에 새 프로젝트 추가', dropOut: '파티션에서 빼기', autoAssigned: '새 프로젝트가 "{name}"에 자동 분류되었습니다', draggingPart: '파티션 순서 변경', draggingProj: '프로젝트 이동' },
es: { expandAll: 'Expandir todos los proyectos', collapseAll: 'Contraer todos los proyectos', addProj: 'Nuevo proyecto en esta particion', dropOut: 'Sacar de la particion', autoAssigned: 'Proyecto nuevo asignado a "{name}"', draggingPart: 'Reordenar particion', draggingProj: 'Mover proyecto' },
fr: { expandAll: 'Tout deplier dans la partition', collapseAll: 'Tout replier dans la partition', addProj: 'Nouveau projet dans cette partition', dropOut: 'Retirer de la partition', autoAssigned: 'Nouveau projet classe dans "{name}"', draggingPart: 'Reordonner la partition', draggingProj: 'Deplacer le projet' },
de: { expandAll: 'Alle Projekte aufklappen', collapseAll: 'Alle Projekte einklappen', addProj: 'Neues Projekt in dieser Partition', dropOut: 'Aus Partition entfernen', autoAssigned: 'Neues Projekt zu "{name}" zugeordnet', draggingPart: 'Partition sortieren', draggingProj: 'Projekt verschieben' },
tr: { expandAll: 'Bolumdeki tum projeleri ac', collapseAll: 'Bolumdeki tum projeleri kapat', addProj: 'Bu bolumde yeni proje', dropOut: 'Bolumden cikar', autoAssigned: 'Yeni proje "{name}" bolumune atandi', draggingPart: 'Bolum sirasini degistir', draggingProj: 'Projeyi tasi' },
vi: { expandAll: 'Mo rong tat ca du an', collapseAll: 'Thu gon tat ca du an', addProj: 'Du an moi trong phan vung nay', dropOut: 'Bo khoi phan vung', autoAssigned: 'Du an moi da tu gan vao "{name}"', draggingPart: 'Sap xep phan vung', draggingProj: 'Di chuyen du an' },
'pt-BR': { expandAll: 'Expandir todos os projetos', collapseAll: 'Recolher todos os projetos', addProj: 'Novo projeto nesta particao', dropOut: 'Remover da particao', autoAssigned: 'Novo projeto atribuido a "{name}"', draggingPart: 'Reordenar particao', draggingProj: 'Mover projeto' },
});
const DND_CSS=['html[data-ag-cs-style]{','& .ag-prism-part-sec-head,& .ag-prism-part-proj-row{touch-action:none;}','& .ag-pp-drag-src{opacity:.42!important;transition:opacity .12s ease;}','& .ag-pp-drop-target{background:var(--ag-prism-accent-soft)!important;box-shadow:inset 0 0 0 1px var(--ag-prism-accent-border);border-radius:var(--ag-cs-r-md,6px);}','& .ag-pp-drop-line{position:fixed;z-index:10001;height:2px;border-radius:2px;background:var(--ag-prism-accent);box-shadow:0 0 8px var(--ag-prism-accent-border);pointer-events:none;}','& .ag-pp-drag-ghost{position:fixed;z-index:10002;max-width:220px;padding:5px 10px;border-radius:10px;background:var(--ag-prism-bg-popover);border:1px solid var(--ag-prism-border-default);box-shadow:inset 0 1px 0 var(--ag-prism-glass-sheen),var(--ag-prism-shadow-popover);color:var(--ag-prism-text-primary);font:500 12px/1.3 var(--font-sans,system-ui,sans-serif);overflow:hidden;text-overflow:ellipsis;white-space:nowrap;pointer-events:none;transform:translate3d(12px,-50%,0);}','& .ag-pp-sec-expall,& .ag-pp-sec-addproj{appearance:none;width:20px;height:20px;padding:0;border:0;border-radius:6px;background:transparent;color:var(--muted-foreground,var(--ag-prism-text-muted));display:inline-flex;align-items:center;justify-content:center;cursor:pointer;transition:background-color .12s ease,color .12s ease;&:hover{background:var(--sidebar-secondary,var(--ag-prism-bg-hover,rgba(255,255,255,.08)));color:var(--foreground,var(--ag-prism-text-primary));}}','& [data-ag-pp-virtual-host="1"]{padding-bottom:var(--ag-pp-pad-y,var(--ag-pp-shift-y,0px));min-height:var(--ag-pp-min-h,0px);box-sizing:content-box;}','& [data-ag-pp-shift-item="1"]{margin-top:var(--ag-pp-shift-y,0px)!important;}','& .ag-prism-partitions-root[data-ag-part-anchor="virtual-after-projects"]{position:absolute;left:0;right:0;top:var(--ag-pp-anchor-y,60px);z-index:15;}','& [data-ag-pp-t]{font-size:0!important;&::after{content:attr(data-ag-pp-t);font-size:12px;}}','}'].join('\n');
const isFn=v=>typeof v==='function',sf=f=>{try{return f();}catch{}},cl=(e,c,a)=>e?.classList?.[a?'add':'remove']?.(c);
const markOwned=el=>{if(isFn(el?.setAttribute))for(let i=0;i<NO_TR.length;i++)el.setAttribute(NO_TR[i][0],NO_TR[i][1]);return el;};
const mk=(d,t,c)=>{const n=markOwned(d.createElement(t));if(c)n.className=c;return n;};
function normalizeLang(raw, win) {
let s = String(raw || '').trim().toLowerCase().replace(/_/g, '-');
if (!s || s === 'auto') s = String(win?.navigator?.language || 'en').toLowerCase().replace(/_/g, '-');
if (s === 'yue' || s.startsWith('yue-')) return 'zh-CN';
if (s.startsWith('zh')) return /tw|hk|mo|hant/.test(s) ? 'zh-TW' : 'zh-CN';
for (const k of ['ja', 'ko', 'es', 'fr', 'de', 'tr', 'vi']) if (s.startsWith(k)) return k;
return s.startsWith('pt') ? 'pt-BR' : 'en';
}
function t(lang, key, vars) {
const loc = I18N[lang] ? lang : normalizeLang(lang);
const tbl = I18N[loc] || I18N.en;
let out = tbl[key] || I18N.en[key] || key;
if (vars) for (const k of Object.keys(vars)) out = out.split('{' + k + '}').join(String(vars[k]));
return out;
}
function mkSvg(doc, paths, sz = 13) {
if (!isFn(doc?.createElementNS)) return doc.createElement('span');
const svg = doc.createElementNS(SVG_NS, 'svg');
for (const [k, v] of [['width', sz], ['height', sz], ['viewBox', '0 0 24 24'], ['fill', 'none'], ['stroke', 'currentColor'], ['stroke-width', '1.7'], ['stroke-linecap', 'round'], ['stroke-linejoin', 'round'], ['aria-hidden', 'true']]) {
svg.setAttribute(k, String(v));
}
for (const d of paths) { const p = doc.createElementNS(SVG_NS, 'path'); p.setAttribute('d', d); svg.appendChild(p); }
return svg;
}
function parseTranslateY(el) {
const raw = String(el?.style?.transform || el?.getAttribute?.('style') || '');
const m = raw.match(/translateY\(\s*(-?\d+(?:\.\d+)?)px\s*\)/i);
return m ? Number(m[1]) : null;
}
const isMainDrop = (d) => d === 'main-section-header' || d === 'all';
const hasMainHdr = (c) => Boolean(c && (isMainDrop(ga(c, DROP_A)) || qs(c, MAIN_SEL + ',[data-testid="section-header"][data-section-id="main-section-header"]')));
function findVirtualCanvas(listEl) {
for (const ch of listEl?.children || []) {
if (!ch || ga(ch, OWNED_A) === '1' || ch.classList?.contains?.('ag-prism-partitions-root')) continue;
if (qs(ch, MAIN_SEL + ',' + PIN_SEL)) return ch;
}
return null;
}
const isHiddenBox = (el) => el?.offsetHeight === 0 && isFn(el?.getBoundingClientRect) && !(Number(el.getBoundingClientRect()?.height) > 0);
function measureVirtualAnchorY(canvas) {
if (!canvas?.children) return 60;
if (isHiddenBox(canvas)) return canvas._agPpAnchorY || 60;
const items = canvas.children, rawH = (el) => Number(el.offsetHeight) || Number(el.getBoundingClientRect?.().height) || 0;
let projBottom = null, pinnedBottom = null;
for (let i = 0; i < items.length; i++) {
const ch = items[i];
if (!ch || ga(ch, OWNED_A) === '1' || ch.classList?.contains?.('ag-prism-partitions-root')) continue;
let drop = ga(ch, DROP_A) || '', ty = null;
if (!drop) { ty = parseTranslateY(ch); if (ty !== null && ty > 1200) continue; drop = ga(qs(ch, `[${DROP_A}]`), DROP_A) || ''; }
if (isMainDrop(drop)) {
const py = ty !== null ? ty : parseTranslateY(ch), h = rawH(ch);
if ((py === null || h <= 0) && canvas._agPpAnchorY > 0) return canvas._agPpAnchorY;
projBottom = Math.round((py ?? (pinnedBottom ?? 37)) + (h > 0 ? h : 23));
break;
}
if (drop === 'pinned' || (!drop && qs(ch, '[data-testid="pinned-section-header"]'))) {
const h = rawH(ch); if (h > 0) pinnedBottom = Math.round(((ty !== null ? ty : parseTranslateY(ch)) ?? 0) + h);
}
}
return (canvas._agPpAnchorY = projBottom !== null ? projBottom : (pinnedBottom !== null ? pinnedBottom : (canvas._agPpAnchorY || 60)));
}
const MH_SEL = '[data-testid="section-header"][data-section-id="main-section-header"]';
const findProjectsHeader = (listEl, doc) => qs(listEl, MH_SEL) || qs(doc, MH_SEL);
function isNativeProjectsCollapsed(listEl, doc) {
const hdr = findProjectsHeader(listEl, doc); if (!hdr) return false;
if (ga(hdr, 'data-collapsed') === 'true') return true;
const btn = qs(hdr, 'button[aria-expanded]'); return Boolean(btn && ga(btn, 'aria-expanded') === 'false');
}
const rootHeightCache = new WeakMap();
function applyProjectsCollapseState(rootEl, collapsed) {
if (!rootEl) return false;
const c = Boolean(collapsed), nd = c ? 'none' : (rootEl.style?.display === 'none' ? '' : rootEl.style?.display);
if (rootEl.hidden !== c) rootEl.hidden = c;
if (rootEl.style && rootEl.style.display !== nd) rootEl.style.display = nd;
if (c) { if (ga(rootEl, 'data-ag-projects-collapsed') !== '1') sa(rootEl, 'data-ag-projects-collapsed', '1'); } else if (rootEl.hasAttribute?.('data-ag-projects-collapsed')) ra(rootEl, 'data-ag-projects-collapsed');
return c;
}
const readCssVar = (sty, key) => (sty ? (isFn(sty.getPropertyValue) ? sty.getPropertyValue(key) : sty[key]) : '');
const readH = (e) => Math.ceil(Number(e?.offsetHeight) || Number(e?.getBoundingClientRect?.().height) || 0);
const setVar = (s, k, v) => { if (readCssVar(s, k) !== v) s?.setProperty?.(k, v); };
function syncVirtualCanvasShift(canvas, rootEl, anchorY) {
if (!canvas || !rootEl || isHiddenBox(canvas)) return;
const doc = rootEl.ownerDocument, collapsed = ga(rootEl, 'data-ag-projects-collapsed') === '1' || isNativeProjectsCollapsed(canvas.parentElement, doc);
const y = Number.isFinite(anchorY) ? anchorY : measureVirtualAnchorY(canvas), items = canvas.children || [];
for (let i = 0; i < items.length; i++) {
const ch = items[i]; if (!ch || ch === rootEl || ga(ch, OWNED_A) === '1') continue;
const ty = collapsed ? null : parseTranslateY(ch), drop = ty !== null && ty >= y - 1 ? (ga(ch, DROP_A) || ga(qs(ch, `[${DROP_A}]`), DROP_A) || '') : null;
if (drop !== null && drop !== 'pinned' && !isMainDrop(drop)) { if (ga(ch, SHIFT_A) !== '1') sa(ch, SHIFT_A, '1'); } else ra(ch, SHIFT_A);
}
const zh = /^zh/i.test(ga(doc?.documentElement, 'data-ag-cs-lang') || doc?.documentElement?.lang || 'zh');
sa(qs(findProjectsHeader(canvas.parentElement, doc), 'h2 button span.truncate'), 'data-ag-pp-t', zh ? '\u9879\u76ee' : 'Projects');
const recEl = qs(canvas, REC), cachedH = collapsed ? 0 : (rootHeightCache.get(rootEl) || 0), wasHid = rootEl.hidden || rootEl.style?.display === 'none';
if (wasHid && !collapsed) applyProjectsCollapseState(rootEl, false);
const boxH = collapsed ? 0 : (cachedH > 0 ? cachedH : readH(rootEl)), recH = recEl ? (rootHeightCache.get(recEl) || readH(recEl)) : 0;
if (!wasHid || collapsed) applyProjectsCollapseState(rootEl, collapsed);
const pSh = !collapsed && boxH > 0 ? boxH + 4 : 0, rTop = y + pSh, sh = collapsed ? 0 : pSh + (recH > 0 ? recH + 4 : 0), yPx = y + 'px', st = canvas.style;
setVar(rootEl.style, '--ag-pp-anchor-y', yPx); if (rootEl.style && rootEl.style.top !== yPx) rootEl.style.top = yPx;
if (recEl) { const rPx = rTop + 'px'; setVar(recEl.style, '--ag-pp-recent-y', rPx); if (recEl.style && recEl.style.top !== rPx) recEl.style.top = rPx; }
if (ga(canvas, 'data-ag-pp-virtual-host') !== '1') sa(canvas, 'data-ag-pp-virtual-host', '1');
setVar(st, '--ag-pp-shift-y', sh + 'px');
if (recH > 0) { setVar(st, '--ag-pp-pad-y', (sh + recH + 8) + 'px'); setVar(st, '--ag-pp-min-h', (rTop + recH + 8) + 'px'); } else { st?.removeProperty?.('--ag-pp-pad-y'); st?.removeProperty?.('--ag-pp-min-h'); }
}
function clearVirtualCanvasShift(canvas) {
if (!canvas) return; ra(canvas, 'data-ag-pp-virtual-host');
['--ag-pp-shift-y', '--ag-pp-pad-y', '--ag-pp-min-h'].forEach((k) => canvas.style?.removeProperty?.(k));
ra(qs(findProjectsHeader(canvas.parentElement, canvas.ownerDocument), 'h2 button span.truncate'), 'data-ag-pp-t');
for (const c of canvas.children || []) ra(c, SHIFT_A);
}
// Anchor below Pinned / Projects when explicitly positioned, or peer before-canvas when Projects is sticky (2.40.0).
function resolvePartitionsMountAnchor(listEl) {
if (!listEl?.children) return { parent: listEl, before: listEl?.firstChild || null, anchorKind: 'top-fallback' };
const kids = [...listEl.children];
let afterNode = null, anchorKind = 'top-fallback';
for (let i = 0; i < kids.length; i++) {
const ch = kids[i];
if (!ch || ch.getAttribute?.('data-ag-owned') === '1' || ch.classList?.contains?.('ag-prism-partitions-root')) continue;
const tid = String(ch.getAttribute?.('data-testid') || ''), dropId = String(ch.getAttribute?.('data-sidebar-section-drop-id') || '');
if (isMainDrop(dropId) || tid === 'projects-section-header') { afterNode = ch; anchorKind = 'after-projects-header'; break; }
const isPinnedBlock = tid === 'pinned-section-header' || tid === 'pinned-section' || ch.getAttribute?.('data-pinned-section') === 'true' ||
Boolean(ch.querySelector?.('[data-testid="pinned-section-header"]') && !hasMainHdr(ch));
if (isPinnedBlock) { afterNode = ch; anchorKind = 'below-pinned'; continue; }
if (anchorKind === 'below-pinned') {
if (ch.getAttribute?.('data-pinned') === 'true' || Boolean(ch.querySelector?.('[data-pinned="true"]')) || tid === 'pinned-conversation-row') { afterNode = ch; continue; }
break;
}
}
if (afterNode) { const idx = kids.indexOf(afterNode); return { parent: listEl, before: idx >= 0 && idx + 1 < kids.length ? kids[idx + 1] : null, anchorKind }; }
const vCanvas = findVirtualCanvas(listEl);
if (vCanvas) {
const mHdr = [...(vCanvas.children || [])].find((c) => hasMainHdr(c));
if (mHdr && parseTranslateY(mHdr) !== null) {
let nx = mHdr.nextSibling;
while (nx && nx.classList?.contains?.('ag-prism-partitions-root')) nx = nx.nextSibling;
return { parent: vCanvas, before: nx || null, anchorKind: 'virtual-after-projects', canvas: vCanvas, anchorY: measureVirtualAnchorY(vCanvas) };
}
}
const firstNative = kids.find((ch) => ch && ch.getAttribute?.('data-ag-owned') !== '1' && !ch.classList?.contains?.('ag-prism-partitions-root')) || null;
return { parent: listEl, before: firstNative, anchorKind: 'before-canvas' };
}
function mountPartitionsRoot(listEl, rootEl) {
if (!listEl || !rootEl) return 'none';
const info = resolvePartitionsMountAnchor(listEl), { parent, before, anchorKind } = info;
applyProjectsCollapseState(rootEl, anchorKind === 'virtual-after-projects' ? isNativeProjectsCollapsed(listEl, rootEl.ownerDocument) : false);
rootEl.setAttribute?.('data-ag-part-anchor', anchorKind);
if (!(rootEl.parentNode === parent && rootEl.nextSibling === before)) {
if (before && before !== rootEl && before.parentNode === parent && isFn(parent.insertBefore)) parent.insertBefore(rootEl, before);
else if (!before || before !== rootEl) parent.appendChild(rootEl);
}
if (anchorKind === 'virtual-after-projects' && info.canvas) syncVirtualCanvasShift(info.canvas, rootEl, info.anchorY);
else { clearVirtualCanvasShift(findVirtualCanvas(listEl)); rootEl.style?.removeProperty?.('--ag-pp-anchor-y'); if (rootEl.style) rootEl.style.top = ''; }
return anchorKind;
}
function applyReorderPartition(state, srcId, dstId, before) {
const parts = state?.partitions;
if (!Array.isArray(parts)) return false;
const from = parts.findIndex((p) => p.id === srcId), to0 = parts.findIndex((p) => p.id === dstId);
if (from < 0 || to0 < 0 || from === to0) return false;
const [item] = parts.splice(from, 1);
const to = parts.findIndex((p) => p.id === dstId);
parts.splice(before ? to : to + 1, 0, item);
return true;
}
function applyReorderProject(state, projectOrder, allProjects, normKey, projectId, targetPartId, targetProjectId, before) {
const pid = normKey(projectId), tpid = normKey(targetProjectId);
if (!pid || !targetPartId || !state?.partitions?.some?.((p) => p.id === targetPartId)) return false;
state.projectToPartition[pid] = targetPartId;
const ord = Array.isArray(projectOrder[targetPartId]) ? projectOrder[targetPartId].filter((x) => x !== pid) : [];
for (const p of allProjects || []) {
const id = normKey(p.id);
if (id && id !== pid && state.projectToPartition[id] === targetPartId && !ord.includes(id)) ord.push(id);
}
const ti = tpid ? ord.indexOf(tpid) : -1;
if (ti >= 0) ord.splice(before ? ti : ti + 1, 0, pid); else ord.push(pid);
projectOrder[targetPartId] = ord;
return true;
}
function applyTogglePartitionProjectsAll(state, allProjects, normKey, partId) {
const ids = (allProjects || []).map((p) => normKey(p.id)).filter((id) => id && state?.projectToPartition?.[id] === partId);
if (!ids.length) return false;
const allOpen = ids.every((id) => Boolean(state.expandedProjects[id]));
for (const id of ids) { if (allOpen) delete state.expandedProjects[id]; else state.expandedProjects[id] = true; }
return true;
}
function sortProjectsByOrder(projectsByPart, projectOrder) {
for (const [partId, list] of projectsByPart.entries()) {
const ord = projectOrder[partId];
if (Array.isArray(ord) && ord.length > 1) list.sort((a, b) => (ord.indexOf(a.id) + 1 || 9999) - (ord.indexOf(b.id) + 1 || 9999));
}
}
function createPartitionsDndController(opts = {}) {
const win = opts.win || (typeof window !== 'undefined' ? window : G);
const doc = opts.doc || win?.document || (typeof document !== 'undefined' ? document : null);
const getLang = isFn(opts.getLang) ? opts.getLang : () => 'en';
const getState = isFn(opts.getState) ? opts.getState : () => ({ partitions: [], projectToPartition: {}, expandedProjects: {} });
const onAssign = isFn(opts.onAssign) ? opts.onAssign : () => {};
const onReorderPart = isFn(opts.onReorderPart) ? opts.onReorderPart : () => {};
const onReorderProj = isFn(opts.onReorderProj) ? opts.onReorderProj : () => {};
const onTogglePartAll = isFn(opts.onTogglePartAll) ? opts.onTogglePartAll : () => {};
const onToast = isFn(opts.onToast) ? opts.onToast : () => {};
let dead = false, styleEl = null, drag = null, ghostEl = null, lineEl = null, dropHighlightEl = null;
let scrollRaf = 0, scrollListEl = null, scrollSpeed = 0, moveRaf = 0, pendingMove = null, pendingAutoAssign = null;
let vCanvasEl = null, vRootEl = null, vRecEl = null, vListEl = null, vCanvasMo = null, vRootRo = null, vProjEl = null, vProjMo = null, vShiftRaf = 0;
const unsubs = [];
const onCollapseSync = isFn(opts.onCollapseSync) ? opts.onCollapseSync : null;
const tr = (k, v) => t(getLang(), k, v);
function ensureStyle() {
if (dead || !doc?.createElement) return null;
let st = isFn(doc.getElementById) ? doc.getElementById(STYLE_ID) : null;
if (!st) { st = mk(doc, 'style'); st.id = STYLE_ID; st.textContent = DND_CSS; (doc.head || doc.documentElement || doc.body)?.appendChild?.(st); }
else if (st.textContent !== DND_CSS) st.textContent = DND_CSS;
return (styleEl = st);
}
function stopAutoScroll() { scrollSpeed = 0; scrollListEl = null; if (scrollRaf) { sf(() => win?.cancelAnimationFrame?.(scrollRaf)); scrollRaf = 0; } }
function stepAutoScroll() {
scrollRaf = 0; if (dead || !drag?.active || !scrollListEl || !scrollSpeed) return;
sf(() => { scrollListEl.scrollTop = (scrollListEl.scrollTop || 0) + scrollSpeed; });
if (isFn(win?.requestAnimationFrame)) scrollRaf = win.requestAnimationFrame(stepAutoScroll);
}
function readEdgeAutoScroll(y) {
const l = qs(doc, SB); if (!l?.getBoundingClientRect) return null;
const r = l.getBoundingClientRect();
if (y >= r.top && y < r.top + EDGE_ZONE_PX) return { listEl: l, speed: -Math.max(3, Math.round(((r.top + EDGE_ZONE_PX - y) / EDGE_ZONE_PX) * 10)) };
return y <= r.bottom && y > r.bottom - EDGE_ZONE_PX ? { listEl: l, speed: Math.max(3, Math.round(((y - (r.bottom - EDGE_ZONE_PX)) / EDGE_ZONE_PX) * 10)) } : null;
}
function applyEdgeAutoScroll(e) { if (!e) { stopAutoScroll(); return; } scrollListEl = e.listEl; scrollSpeed = e.speed; if (!scrollRaf && isFn(win?.requestAnimationFrame)) scrollRaf = win.requestAnimationFrame(stepAutoScroll); }
function cancelMoveRaf() { if (moveRaf) { sf(() => win?.cancelAnimationFrame?.(moveRaf)); moveRaf = 0; } pendingMove = null; }
function clearVisuals() {
cancelMoveRaf(); stopAutoScroll(); cl(drag?.srcEl, 'ag-pp-drag-src');
cl(dropHighlightEl, 'ag-pp-drop-target'); dropHighlightEl = null;
sf(() => ghostEl?.remove?.()); sf(() => lineEl?.remove?.()); ghostEl = null; lineEl = null;
}
function cancelDrag() { clearVisuals(); drag = null; }
function hideDropLine() { sf(() => lineEl?.remove?.()); lineEl = null; }
function showDropLine(left, top, width) {
if (!doc?.body) return;
if (!lineEl) { lineEl = mk(doc, 'div', 'ag-pp-drop-line'); doc.body.appendChild(lineEl); }
if (lineEl.style) Object.assign(lineEl.style, { left: Math.round(left) + 'px', top: Math.round(top) + 'px', width: Math.max(40, Math.round(width)) + 'px' });
}
function setDropHighlight(el) { if (dropHighlightEl === el) return; cl(dropHighlightEl, 'ag-pp-drop-target'); dropHighlightEl = el || null; cl(dropHighlightEl, 'ag-pp-drop-target', 1); }
function hitTestTarget(clientX, clientY, targetNode) {
const els = isFn(doc?.elementsFromPoint) ? doc.elementsFromPoint(clientX, clientY) : null;
const elAt = (els && [...els].find((n) => n && !n.matches?.('[data-testid="pointer-drag-shield"],.ag-pp-drag-ghost,.ag-pp-drop-line'))) || (isFn(doc?.elementFromPoint) ? doc.elementFromPoint(clientX, clientY) : null) || targetNode;
if (!elAt || !drag) return null;
const rc = (n, d) => n.getBoundingClientRect?.() || d;
if (drag.kind === 'partition') {
const sec = elAt.closest?.(SEC), pid = ga(sec, 'data-part-id');
if (!sec || !pid || pid === drag.id) return null;
const r = rc(sec, { left: 10, top: 0, width: 220, height: 32 });
return { kind: 'partition-order', targetPartId: pid, before: clientY < r.top + r.height / 2, rect: r, el: sec };
}
const pb = elAt.closest?.(PROJ + '[data-project-id],' + PROW + '[data-project-id]');
if (pb) {
const tp = ga(pb, 'data-project-id'), tpt = ga(pb.closest?.(SEC), 'data-part-id');
if (tp && tpt && tp !== drag.id) { const r = rc(pb, { left: 12, top: 0, width: 210, height: 28 }); return { kind: 'project-order', targetPartId: tpt, targetProjectId: tp, before: clientY < r.top + r.height / 2, rect: r, el: pb }; }
}
const sec = elAt.closest?.(SEC), sp = ga(sec, 'data-part-id');
if (sp) return { kind: 'project-into-part', targetPartId: sp, el: sec };
const inSb = elAt.closest?.(SB);
return inSb && !elAt.closest?.(ROOT) && drag.fromPartId ? { kind: 'project-remove', targetPartId: null, el: inSb } : null;
}
function resolveDragCandidate(target) {
if (!target || target.closest?.('button[data-ag-owned="1"],.ag-prism-part-sec-actions,.ag-prism-part-proj-actions,.ag-pp-sec-expall,.ag-pp-sec-addproj,input,textarea,[data-testid="conversation-row-sidebar"],.ag-pp-cw')) return null;
const sh = target.closest?.('.ag-prism-part-sec-head');
if (sh) { const sec = sh.closest?.(SEC), id = ga(sec, 'data-part-id'); if (id) return { kind: 'partition', id, fromPartId: id, label: qs(sh, '.ag-prism-part-sec-title')?.textContent?.trim() || tr('draggingPart'), srcEl: sec }; }
const pr = target.closest?.(PROW), pb = pr?.closest?.(PROJ + '[data-project-id]') || (ga(pr, 'data-project-id') ? pr : null), pid = ga(pb, 'data-project-id');
if (pid) return { kind: 'project', id: pid, fromPartId: ga(pb.closest?.(SEC), 'data-part-id') || null, label: qs(pb, '.ag-prism-part-proj-name')?.textContent?.trim() || pr.textContent?.trim()?.slice(0, 36) || tr('draggingProj'), srcEl: pb };
const dr = target.closest?.(`[${DROP_A}]`);
if (dr && !dr.closest?.(ROOT)) {
const dp = ga(dr, DROP_A) || '', ph = qs(dr, '[data-testid="project-header"]');
if (dp && dp !== 'main-section-header' && dp !== 'standalone' && ph) return { kind: 'project', id: dp, fromPartId: null, label: ga(ph, 'data-project-label') || ph.textContent?.trim()?.slice(0, 36) || tr('draggingProj'), srcEl: dr };
}
return null;
}
function onPointerDown(ev) {
if (dead || !ev || (ev.button !== undefined && ev.button !== 0)) return;
const cand = resolveDragCandidate(ev.target);
if (cand) drag = { ...cand, startX: Number(ev.clientX) || 0, startY: Number(ev.clientY) || 0, active: false, drop: null };
}
function flushPendingMove() {
moveRaf = 0; const mv = pendingMove; pendingMove = null;
if (dead || !drag || !drag.active || !mv) return;
const { cx, cy, target } = mv, edge = readEdgeAutoScroll(cy), hit = hitTestTarget(cx, cy, target);
if (!ghostEl) {
ensureStyle(); cl(drag.srcEl, 'ag-pp-drag-src', 1);
if (doc?.body) { ghostEl = mk(doc, 'div', 'ag-pp-drag-ghost'); sa(ghostEl, 'data-ag-cs-prism-box', '1'); sa(ghostEl, 'data-ag-cs-prism-reflect', 'bottom'); ghostEl.textContent = drag.label; doc.body.appendChild(ghostEl); }
}
if (ghostEl?.style) { ghostEl.style.left = Math.round(cx) + 'px'; ghostEl.style.top = Math.round(cy) + 'px'; }
applyEdgeAutoScroll(edge); drag.drop = hit;
if (!hit) { hideDropLine(); setDropHighlight(null); if (ghostEl) ghostEl.textContent = drag.label; }
else if (hit.kind === 'partition-order' || hit.kind === 'project-order') { setDropHighlight(null); if (ghostEl) ghostEl.textContent = drag.label; showDropLine(hit.rect.left + 6, hit.before ? hit.rect.top : hit.rect.bottom, Math.max(80, hit.rect.width - 12)); }
else if (hit.kind === 'project-into-part') { hideDropLine(); setDropHighlight(hit.el); if (ghostEl) ghostEl.textContent = drag.label; }
else if (hit.kind === 'project-remove') { hideDropLine(); setDropHighlight(null); if (ghostEl) ghostEl.textContent = `${drag.label} · ${tr('dropOut')}`; }
}
function onPointerMove(ev) {
if (dead || !drag || !ev) return;
const cx = Number(ev.clientX) || 0, cy = Number(ev.clientY) || 0;
if (!drag.active) { if (Math.hypot(cx - drag.startX, cy - drag.startY) <= DRAG_THRESHOLD_PX) return; drag.active = true; }
ev.preventDefault?.();
pendingMove = { cx, cy, target: ev.target };
if (!isFn(win?.requestAnimationFrame)) { flushPendingMove(); return; }
if (!moveRaf) moveRaf = win.requestAnimationFrame(flushPendingMove);
}
function onPointerUp(ev) {
if (!drag) return;
const mv = (drag.active && Number.isFinite(ev?.clientX) && Number.isFinite(ev?.clientY)) ? { cx: ev.clientX, cy: ev.clientY, target: ev.target || pendingMove?.target } : pendingMove;
if (mv) { cancelMoveRaf(); pendingMove = mv; flushPendingMove(); }
const d = drag, drop = d.drop;
clearVisuals(); drag = null;
if (!d.active || !drop) return;
if (!d.fromPartId && (drop.kind === 'project-into-part' || drop.kind === 'project-order') && doc?.querySelector?.('[data-testid="pointer-drag-shield"]')) { const Ev = win?.PointerEvent || win?.Event; if (isFn(Ev)) try { win.dispatchEvent(new Ev('pointercancel')); } catch {} }
if (drop.kind === 'partition-order') onReorderPart(d.id, drop.targetPartId, drop.before);
else if (drop.kind === 'project-order') onReorderProj(d.id, drop.targetPartId, drop.targetProjectId, drop.before);
else if (drop.kind === 'project-into-part') { if (d.fromPartId !== drop.targetPartId) onAssign(d.id, drop.targetPartId); }
else if (drop.kind === 'project-remove') onAssign(d.id, null);
}
function onKeyDown(ev) { if (drag && ev?.key === 'Escape') { ev.preventDefault?.(); cancelDrag(); } }
function armNewProjectForPartition(partId) { pendingAutoAssign = partId ? { partId: String(partId), ts: Date.now() } : null; }
function consumeAutoAssign(newProjectIds) {
if (!pendingAutoAssign || !Array.isArray(newProjectIds) || !newProjectIds.length) return false;
if (Date.now() - pendingAutoAssign.ts > AUTO_ASSIGN_TTL_MS) { pendingAutoAssign = null; return false; }
const targetPartId = pendingAutoAssign.partId, part = getState()?.partitions?.find?.((p) => p.id === targetPartId);
pendingAutoAssign = null;
if (!part) return false;
onAssign(newProjectIds[0], targetPartId);
onToast(tr('autoAssigned', { name: part.name }));
return true;
}
let list, rootNode;
function flushVirtualShift() {
vShiftRaf = 0;
if (dead || !list || list.isConnected === false || !rootNode || rootNode.isConnected === false) return;
const a = resolvePartitionsMountAnchor(list);
if (a.anchorKind !== ga(rootNode, 'data-ag-part-anchor') || a.parent !== rootNode.parentNode) {
mountPartitionsRoot(list, rootNode);
const rec = vRecEl || qs(list, REC);
if (rec && rec.parentNode !== rootNode.parentNode) syncRecent(list, rootNode, rec, false);
syncAfterRender(list, rootNode);
onCollapseSync?.(list, rootNode);
} else if (vCanvasEl) syncVirtualCanvasShift(vCanvasEl, rootNode);
}
function scheduleVirtualShift() { if (dead) return; if (!isFn(win?.requestAnimationFrame)) { flushVirtualShift(); return; } if (!vShiftRaf) vShiftRaf = win.requestAnimationFrame(flushVirtualShift); }
const putAfter = (p, a, n) => { const x = a.nextSibling; if (n.parentNode !== p || x !== n) { if (x && isFn(p.insertBefore)) p.insertBefore(n, x); else p.appendChild(n); } };
function detachVirtualObservers() {
if (vShiftRaf) { sf(() => win?.cancelAnimationFrame?.(vShiftRaf)); vShiftRaf = 0; }
sf(() => vCanvasMo?.disconnect?.()); sf(() => vRootRo?.disconnect?.()); vCanvasMo = null; vRootRo = null;
if (vCanvasEl) { clearVirtualCanvasShift(vCanvasEl); vCanvasEl = null; }
if (vRootEl) { rootHeightCache.delete(vRootEl); vRootEl = null; }
if (vRecEl) { rootHeightCache.delete(vRecEl); vRecEl = null; }
}
function detachProjectsHeaderObserver() { if (vProjMo) { sf(() => vProjMo.disconnect()); vProjMo = null; } vProjEl = null; vListEl = null; }
function bindProjectsHeaderObserver(listEl, rootEl) {
const hdr = findProjectsHeader(listEl, doc), collapsed = applyProjectsCollapseState(rootEl, isNativeProjectsCollapsed(listEl, doc));
if (!hdr) { detachProjectsHeaderObserver(); return collapsed; }
vListEl = listEl; if (vProjEl === hdr && vProjMo) return collapsed;
detachProjectsHeaderObserver(); vProjEl = hdr; vListEl = listEl;
const MO = win?.MutationObserver || G.MutationObserver;
if (isFn(MO)) {
vProjMo = new MO(() => {
if (dead) return;
const r = vRootEl || vListEl?.querySelector?.('.ag-prism-partitions-root') || doc?.querySelector?.('.ag-prism-partitions-root');
if (!r) return;
applyProjectsCollapseState(r, isNativeProjectsCollapsed(vListEl, doc));
if (vCanvasEl && r.isConnected !== false) syncVirtualCanvasShift(vCanvasEl, r);
if (onCollapseSync) sf(() => onCollapseSync(vListEl, r));
});
sf(() => vProjMo.observe(hdr, { attributes: true, subtree: true, attributeFilter: ['data-collapsed', 'aria-expanded'] }));
}
return collapsed;
}
function bindVirtualObservers(canvas, rootEl) {
if (!canvas || !rootEl) { detachVirtualObservers(); return; }
if (vCanvasEl === canvas && vRootEl === rootEl) { syncVirtualCanvasShift(canvas, rootEl); return; }
detachVirtualObservers(); vCanvasEl = canvas; vRootEl = rootEl; syncVirtualCanvasShift(canvas, rootEl);
const MO = win?.MutationObserver || G.MutationObserver, RO = win?.ResizeObserver || G.ResizeObserver;
if (isFn(MO)) {
vCanvasMo = new MO((ms) => {
if (dead || (Array.isArray(ms) && ms.length && !ms.some((m) => (m.type === 'childList' && m.target === canvas) || (m.type === 'attributes' && (m.target === canvas || (m.target?.parentNode === canvas && m.target !== vRootEl && ga(m.target, OWNED_A) !== '1')))))) return;
scheduleVirtualShift();
});
sf(() => vCanvasMo.observe(canvas, { childList: true, attributes: true, subtree: true, attributeFilter: ['style'] }));
}
if (isFn(RO)) {
let prevH = rootHeightCache.get(rootEl) || 0;
vRootRo = new RO((es) => {
if (dead || !vCanvasEl || vRootEl?.isConnected === false) return;
let h = 0;
for (const e of Array.isArray(es) ? es : []) {
const t = e?.target || vRootEl, b = e?.borderBoxSize ? (Array.isArray(e.borderBoxSize) ? e.borderBoxSize[0] : e.borderBoxSize) : null, eh = Number(b?.blockSize) || Number(e?.contentRect?.height) || 0;
if (eh > 0 && t) { rootHeightCache.set(t, Math.ceil(eh)); if (t === vRootEl) h = eh; }
}
syncVirtualCanvasShift(vCanvasEl, vRootEl); if (prevH === 0 && h > 0) scheduleVirtualShift(); if (h > 0) prevH = h;
});
sf(() => vRootRo.observe(rootEl));
}
}
function syncRecent(listEl, rootEl, recEl, reb) {
if (dead || !listEl || !rootEl) return;
if (!recEl) {
const old = listEl.querySelector?.('.ag-pp-recent-root');
if (old) { rootHeightCache.delete(old); old.remove?.(); }
if (vRecEl) { rootHeightCache.delete(vRecEl); vRecEl = null; }
if (vCanvasEl && rootEl.isConnected !== false) syncVirtualCanvasShift(vCanvasEl, rootEl);
return;
}
if (reb) rootHeightCache.delete(recEl);
const anchor = ga(rootEl, 'data-ag-part-anchor');
if (anchor === 'virtual-after-projects' && rootEl.parentNode) {
recEl.setAttribute?.('data-ag-recent-anchor', 'virtual-after-projects'); putAfter(rootEl.parentNode, rootEl, recEl);
if (vRootRo && vRecEl !== recEl) { sf(() => vRootRo.observe(recEl)); vRecEl = recEl; }
syncVirtualCanvasShift(rootEl.parentNode, rootEl);
} else {
recEl.setAttribute?.('data-ag-recent-anchor', 'flow'); recEl.style?.removeProperty?.('--ag-pp-recent-y'); if (recEl.style) recEl.style.top = '';
if (anchor === 'before-canvas') { if (recEl.parentNode !== listEl || listEl.lastChild !== recEl) listEl.appendChild(recEl); }
else putAfter(rootEl.parentNode || listEl, rootEl, recEl);
}
}
const putActBtn = (acts, cls, attr, id, onClick) => {
let b = qs(acts, '.' + cls);
if (!b) { b = mk(doc, 'button', cls); b.type = 'button'; sa(b, attr, id); b.addEventListener('click', (e) => { e.preventDefault?.(); e.stopPropagation?.(); onClick(); }); if (acts.firstChild && isFn(acts.insertBefore)) acts.insertBefore(b, acts.firstChild); else acts.appendChild(b); }
return b;
};
function syncAfterRender(listEl, rootEl) {
if (dead || !rootEl?.querySelectorAll) return; ensureStyle(); list = listEl; rootNode = rootEl;
const isV = ga(rootEl, 'data-ag-part-anchor') === 'virtual-after-projects', vCanvas = isV ? findVirtualCanvas(listEl) : null;
isV ? bindProjectsHeaderObserver(listEl, rootEl) : detachProjectsHeaderObserver();
if (vCanvas) bindVirtualObservers(vCanvas, rootEl);
else {
detachVirtualObservers();
const MO = win?.MutationObserver || G.MutationObserver;
if (listEl && isFn(MO)) {
vCanvasMo = new MO(ms => {
if (ms.some(m => m.target === listEl || m.target?.parentNode === listEl && m.target !== rootEl)) scheduleVirtualShift();
});
vCanvasMo.observe(listEl, { childList:true, subtree:true });
}
}
const expMap = getState()?.expandedProjects || {}, secs = qsa(rootEl, SEC);
for (let i = 0; i < secs.length; i++) {
const sec = secs[i], pid = ga(sec, 'data-part-id'), acts = qs(sec, '.ag-prism-part-sec-actions');
if (!pid || !acts) continue;
const ab = putActBtn(acts, 'ag-pp-sec-addproj', 'data-ag-pp-addproj', pid, () => { armNewProjectForPartition(pid); qs(doc, '[data-testid="sidebar-add-project-button"]')?.click?.(); });
if (!ab.firstChild) ab.appendChild(mkSvg(doc, ['M12 5v14', 'M5 12h14'], 12));
const at = tr('addProj'); sa(ab, 'title', at); sa(ab, 'aria-label', at);
const prs = qsa(sec, PROJ + '[data-project-id],' + PROW + '[data-project-id]');
if (!prs.length) { qs(acts, '.ag-pp-sec-expall')?.remove?.(); continue; }
let allExp = true; for (let j = 0; j < prs.length; j++) { const k = ga(prs[j], 'data-project-id'); if (k && !expMap[k]) { allExp = false; break; } }
const tip = tr(allExp ? 'collapseAll' : 'expandAll'), eb = putActBtn(acts, 'ag-pp-sec-expall', 'data-ag-pp-expall', pid, () => onTogglePartAll(pid));
sa(eb, 'title', tip); sa(eb, 'aria-label', tip); sa(eb, 'data-expanded-all', allExp ? '1' : '0');
while (eb.firstChild) eb.removeChild(eb.firstChild);
eb.appendChild(mkSvg(doc, allExp ? ['M7 10l5-5 5 5', 'M7 19l5-5 5 5'] : ['M7 5l5 5 5-5', 'M7 14l5 5 5-5'], 12));
}
}
const bind = (tObj, ev, fn, cap) => { if (!isFn(tObj?.addEventListener)) return; tObj.addEventListener(ev, fn, cap); unsubs.push(() => { try { tObj.removeEventListener?.(ev, fn, cap); } catch {} }); };
bind(doc, 'pointerdown', onPointerDown, true); bind(win, 'pointermove', onPointerMove, false); bind(win, 'pointerup', onPointerUp, true);
bind(win, 'pointercancel', cancelDrag, false); bind(win, 'blur', cancelDrag, false); bind(doc, 'keydown', onKeyDown, true);
function destroy() {
if (dead) return; dead = true; list = rootNode = null; cancelDrag(); pendingAutoAssign = null; detachVirtualObservers(); detachProjectsHeaderObserver();
while (unsubs.length) sf(unsubs.pop());
sf(() => doc?.querySelectorAll?.('.ag-pp-sec-expall,.ag-pp-sec-addproj')?.forEach?.((n) => n.remove()));
sf(() => (isFn(doc?.getElementById) ? doc.getElementById(STYLE_ID) : styleEl)?.remove?.()); styleEl = null;
}
return { syncAfterRender, syncRecent, armNewProjectForPartition, consumeAutoAssign, cancelDrag, destroy, getPendingAutoAssign: () => (pendingAutoAssign ? { ...pendingAutoAssign } : null) };
}
function attach(w, d, gl, s, gp, nk, cm, as, ts, oc) {
const ord = Object.create(null); let ready = false;
const reorderPartition = (a, b, bef) => { if (applyReorderPartition(s(), a, b, bef)) cm(true); };
const reorderProject = (p, dp, tp, bef) => { if (applyReorderProject(s(), ord, gp(), nk, p, dp, tp, bef)) cm(true); };
const togglePartitionProjectsAll = (pid) => { if (applyTogglePartitionProjectsAll(s(), gp(), nk, pid)) cm(true); };
const ctl = createPartitionsDndController({ win: w, doc: d, getLang: gl, getState: s, onAssign: as, onReorderPart: reorderPartition, onReorderProj: reorderProject, onTogglePartAll: togglePartitionProjectsAll, onToast: ts, onCollapseSync: oc });
return {
a: (added) => { const r = ready && added.length > 0 && ctl.consumeAutoAssign(added); ready = true; return Boolean(r); },
s: (m) => sortProjectsByOrder(m, ord),
c: (listEl, rootEl) => applyProjectsCollapseState(rootEl, isNativeProjectsCollapsed(listEl, d)),
m: (listEl, rootEl) => { mountPartitionsRoot(listEl, rootEl); ctl.syncAfterRender(listEl, rootEl); },
r: (listEl, rootEl, recEl, reb) => ctl.syncRecent(listEl, rootEl, recEl, reb),
e: ctl.destroy,
api: { reorderPartition, reorderProject, togglePartitionProjectsAll, armNewProjectForPartition: ctl.armNewProjectForPartition },
};
}
const api = { STYLE_ID, DND_CSS, SUPPORTED_LOCALES, I18N, normalizeLang, t, isNativeProjectsCollapsed, applyProjectsCollapseState, resolvePartitionsMountAnchor, mountPartitionsRoot, applyReorderPartition, applyReorderProject, applyTogglePartitionProjectsAll, sortProjectsByOrder, createPartitionsDndController, attach };
G.__agPrismPartitionsDnd = api;
if (typeof window !== 'undefined' && window && window !== G) window.__agPrismPartitionsDnd = api;
if (typeof module === 'object' && module.exports) module.exports = api;
})(typeof globalThis !== 'undefined' ? globalThis : typeof window !== 'undefined' ? window : this);
