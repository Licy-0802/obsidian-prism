// Ch32 Composer Git Worktree & Branch Pill (resolves active conversation's real bound workspace via LS; hides on new-chat/unbounded chats)
(function (root) {
  'use strict';
  const G = root || (typeof globalThis !== 'undefined' ? globalThis : typeof window !== 'undefined' ? window : null);
  if (!G) return;

  const SVG_NS = 'http://www.w3.org/2000/svg';
  const GIT_BRANCH_PATH = 'M6 3v12M18 9a3 3 0 1 0 0-6 3 3 0 0 0 0 6zM6 21a3 3 0 1 0 0-6 3 3 0 0 0 0 6zM18 9a9 9 0 0 1-9 9';

  function createBranchSvg(doc) {
    const svg = doc.createElementNS(SVG_NS, 'svg');
    svg.setAttribute('width', '12');
    svg.setAttribute('height', '12');
    svg.setAttribute('viewBox', '0 0 24 24');
    svg.setAttribute('fill', 'none');
    svg.setAttribute('stroke', 'currentColor');
    svg.setAttribute('stroke-width', '2');
    svg.setAttribute('stroke-linecap', 'round');
    svg.setAttribute('stroke-linejoin', 'round');
    const p = doc.createElementNS(SVG_NS, 'path');
    p.setAttribute('d', GIT_BRANCH_PATH);
    svg.appendChild(p);
    return svg;
  }

  function readActiveConversationId(win, doc) {
    try {
      const cid = String(G.__agPrismHostLsBridge?.readCascadeId?.() || '').trim();
      if (cid) return cid;
    } catch {}
    const m = /^\/c\/([a-zA-Z0-9][a-zA-Z0-9_.:-]{0,127})/.exec(String(win?.location?.pathname || ''));
    if (m) return m[1];
    const sel = doc?.querySelector?.('[data-testid="conversation-row-sidebar"][data-selected="true"],.ag-prism-part-conv-row[data-selected="true"]');
    return String(sel?.getAttribute?.('data-cascade-id') || '').trim();
  }

  function hasNativeNewChatGitBar(doc) {
    try {
      // On Antigravity home / new-chat screen, native workspace + branch picker is already visible
      if (doc.querySelector('[data-testid="home-screen"], .agy-home')) return true;
      if (!doc.querySelector('[data-testid="user-input-step"], [data-testid="agent-response"]')) return true;
    } catch {}
    return false;
  }

  function createGitPillModule({ win, doc, rootEl, rpc, showToast }) {
    let enabled = true;
    let lastInfo = null;
    let lastCid = '';
    let popEl = null;
    let popCleanup = null;
    let pollTimer = null;

    const barEl = doc.createElement('div');
    barEl.className = 'ag-prism-ps-git-bar';
    barEl.setAttribute('data-ag-ps-owned', '1');

    const pillBtn = doc.createElement('button');
    pillBtn.type = 'button';
    pillBtn.className = 'ag-prism-ps-git-pill';
    pillBtn.setAttribute('data-testid', 'ag-prism-git-branch-pill');
    const repoSpan = doc.createElement('span');
    repoSpan.className = 'ag-prism-ps-git-repo';
    const branchSpan = doc.createElement('span');
    branchSpan.className = 'ag-prism-ps-git-branch';
    const wtSpan = doc.createElement('span');
    wtSpan.className = 'ag-prism-ps-git-wt';
    wtSpan.textContent = 'WT';
    wtSpan.style.display = 'none';
    const dotSpan = doc.createElement('span');
    dotSpan.className = 'ag-prism-ps-git-dot';
    dotSpan.style.display = 'none';
    pillBtn.append(createBranchSvg(doc), repoSpan, branchSpan, wtSpan, dotSpan);
    barEl.appendChild(pillBtn);

    function closePopover() {
      if (popCleanup) { try { popCleanup(); } catch {} popCleanup = null; }
      if (popEl) { popEl.remove(); popEl = null; }
    }

    function mountBar() {
      if (!enabled || !lastInfo?.isGit || hasNativeNewChatGitBar(doc)) { barEl.remove(); return; }
      const composer = doc.querySelector('[data-testid="agent-input-box"],.surface-composer-card,.agy-composer-card');
      if (!composer || !composer.parentElement) return;
      if (barEl.nextElementSibling !== composer) {
        composer.insertAdjacentElement('beforebegin', barEl);
      }
    }

    function renderPill(info) {
      lastInfo = info;
      if (!info?.isGit || hasNativeNewChatGitBar(doc)) { barEl.remove(); return; }
      repoSpan.textContent = info.repoName || '';
      branchSpan.textContent = info.branch || 'HEAD';
      wtSpan.style.display = info.isWorktree ? 'inline-flex' : 'none';
      dotSpan.style.display = info.dirty ? 'inline-block' : 'none';
      pillBtn.title = `${info.root}\nBranch: ${info.branch}${info.dirty ? ` (${info.dirtyCount} modified)` : ''}`;
      mountBar();
    }

    async function refresh(force = false) {
      if (!enabled) return;
      if (hasNativeNewChatGitBar(doc)) { lastInfo = null; barEl.remove(); return; }
      const cid = readActiveConversationId(win, doc);
      if (!cid) { lastInfo = null; barEl.remove(); return; }
      const changed = cid !== lastCid;
      lastCid = cid;
      try {
        const res = await rpc.call('git-inspect', { conversationId: cid, force: force || changed });
        if (enabled && cid === lastCid && res?.ok) renderPill(res);
      } catch {}
    }

    async function openSwitcher() {
      if (!lastInfo?.root) return;
      closePopover();
      const res = await rpc.call('git-branches', { workspacePath: lastInfo.root }).catch(() => null);
      if (!res?.ok) { showToast?.('\u65e0\u6cd5\u8bfb\u53d6 Git \u5206\u652f\u5217\u8868'); return; }
      renderPill(res);

      const pop = doc.createElement('div');
      pop.className = 'ag-prism-ps-pop';
      pop.setAttribute('data-ag-ps-owned', '1');

      const head = doc.createElement('div');
      head.className = 'ag-prism-ps-pop-head';
      const tRow = doc.createElement('div');
      tRow.className = 'ag-prism-ps-pop-title';
      const tLbl = doc.createElement('span');
      tLbl.textContent = '\u5207\u6362\u672c\u5730\u5206\u652f';
      const stLbl = doc.createElement('span');
      stLbl.className = 'ag-prism-ps-br-tag';
      stLbl.textContent = res.dirty ? `${res.dirtyCount} \u5904\u672a\u63d0\u4ea4` : '\u5de5\u4f5c\u533a\u5e72\u51c0';
      tRow.append(tLbl, stLbl);

      const pLbl = doc.createElement('div');
      pLbl.className = 'ag-prism-ps-pop-path';
      pLbl.textContent = res.root;

      const filter = doc.createElement('input');
      filter.className = 'ag-prism-ps-input';
      filter.placeholder = '\u641c\u7d22\u5206\u652f\u540d\u2026';
      filter.addEventListener('keydown', (e) => { e.stopPropagation(); if (e.key === 'Escape') closePopover(); });
      head.append(tRow, pLbl, filter);

      const list = doc.createElement('div');
      list.className = 'ag-prism-ps-br-list';

      const renderBranches = (q) => {
        list.textContent = '';
        const kw = String(q || '').trim().toLowerCase();
        for (const br of res.branches || []) {
          if (kw && !br.name.toLowerCase().includes(kw)) continue;
          const item = doc.createElement('button');
          item.type = 'button';
          item.className = 'ag-prism-ps-br-item';
          if (br.current) item.setAttribute('data-current', '1');
          if (br.occupiedBy) item.setAttribute('data-locked', '1');
          const nameSpan = doc.createElement('span');
          nameSpan.textContent = br.name;
          const tagSpan = doc.createElement('span');
          tagSpan.className = 'ag-prism-ps-br-tag';
          tagSpan.textContent = br.current ? '\u5f53\u524d' : (br.occupiedBy ? 'Worktree \u5360\u7528' : '');
          item.append(nameSpan, tagSpan);
          item.addEventListener('click', async () => {
            if (br.current) { closePopover(); return; }
            if (br.occupiedBy) { showToast?.('\u8be5\u5206\u652f\u5df2\u5728\u5176\u4ed6 Worktree \u68c0\u51fa'); return; }
            const sw = await rpc.call('git-switch', { workspacePath: res.root, branch: br.name }).catch(() => null);
            if (sw?.ok) {
              renderPill(sw);
              closePopover();
              showToast?.(`\u5df2\u5207\u6362\u5230\u5206\u652f ${br.name}`);
            } else if (sw?.error === 'working_tree_dirty') {
              showToast?.('\u5de5\u4f5c\u533a\u6709\u672a\u63d0\u4ea4\u6539\u52a8\uff0c\u5df2\u4fdd\u62a4\u62d2\u7edd\u5207\u6362');
            } else {
              showToast?.(`\u5207\u6362\u5931\u8d25: ${sw?.error || 'unknown'}`);
            }
          });
          list.appendChild(item);
        }
      };

      filter.addEventListener('input', () => renderBranches(filter.value));
      renderBranches('');
      pop.append(head, list);
      rootEl.appendChild(pop);
      popEl = pop;

      const r = pillBtn.getBoundingClientRect();
      const left = Math.min(Math.max(12, Math.round(r.left)), (win.innerWidth || 1200) - 304);
      const bottom = Math.max(12, Math.round((win.innerHeight || 800) - r.top + 8));
      pop.style.left = left + 'px';
      pop.style.bottom = bottom + 'px';

      const onDown = (e) => { if (popEl && !popEl.contains(e.target) && e.target !== pillBtn) closePopover(); };
      const tId = setTimeout(() => doc.addEventListener('pointerdown', onDown, true), 0);
      popCleanup = () => { clearTimeout(tId); doc.removeEventListener('pointerdown', onDown, true); };
      setTimeout(() => { try { filter.focus(); } catch {} }, 16);
    }

    pillBtn.addEventListener('click', (e) => { e.preventDefault(); e.stopPropagation(); openSwitcher(); });
    pollTimer = setInterval(() => refresh(false), 4000);
    setTimeout(() => refresh(true), 400);

    return {
      setEnabled(v) {
        enabled = Boolean(v);
        if (!enabled) { closePopover(); barEl.remove(); }
        else refresh(true);
      },
      mountBar,
      refresh,
      destroy() {
        enabled = false;
        if (pollTimer) { clearInterval(pollTimer); pollTimer = null; }
        closePopover();
        barEl.remove();
      },
    };
  }

  const api = { createGitPillModule };
  G.__agPrismPowerSuiteGitPill = api;
  if (typeof module === 'object' && module.exports) module.exports = api;
})(typeof globalThis !== 'undefined' ? globalThis : typeof window !== 'undefined' ? window : null);
