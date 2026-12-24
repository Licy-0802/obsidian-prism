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
    const m = /^\/c\/([a-zA-Z0-9][a-zA-Z0-9_.:-]{0,127})/.exec(String(win?.location?.pathname || ''));
    if (m) return m[1];
    try {
      const cid = String(G.__agPrismHostLsBridge?.readCascadeId?.() || '').trim();
      if (cid) return cid;
    } catch {}
    const sel = doc?.querySelector?.('[data-testid="conversation-row-sidebar"][data-selected="true"],.ag-prism-part-conv-row[data-selected="true"]');
    return String(sel?.getAttribute?.('data-cascade-id') || '').trim();
  }

  function readProjectPeerConversationIds(win, doc, cid) {
    if (!cid) return [];
    const peers = new Set();
    let projId = '';
    try {
      const st = win?.__agPrismProjectPartitions?.getState?.();
      const map = st?.conversationToProject;
      if (map && typeof map === 'object') {
        if (map[cid]) projId = String(map[cid]);
        if (projId) {
          for (const [k, v] of Object.entries(map)) {
            if (k && k !== cid && String(v) === projId) peers.add(k);
          }
        }
      }
    } catch {}
    try {
      const row = doc?.querySelector?.(`.ag-prism-part-conv-row[data-cascade-id="${cid}"]`);
      const projEl = row?.closest?.('.ag-prism-part-project') || (projId ? doc?.querySelector?.(`.ag-prism-part-project[data-project-id="${projId}"]`) : null);
      if (projEl) {
        for (const el of projEl.querySelectorAll('.ag-prism-part-conv-row[data-cascade-id]')) {
          const id = String(el.getAttribute('data-cascade-id') || '').trim();
          if (id && id !== cid) peers.add(id);
        }
      }
    } catch {}
    return [...peers].slice(0, 12);
  }

  function hasNativeNewChatGitBar(doc) {
    try {
      // On Antigravity home / new-chat screen, native workspace + branch picker is already visible
      for (const el of doc.querySelectorAll('[data-testid="home-screen"], .agy-home, [data-testid="branch-pill-trigger"]')) {
        if (el.getBoundingClientRect?.().height > 0) return true;
      }
    } catch {}
    return false;
  }

  function createGitPillModule({ win, doc, rootEl, rpc, showToast }) {
    let enabled = true;
    let lastRepos = [];
    let lastCid = '';
    let popEl = null;
    let popCleanup = null;
    let pollTimer = null;

    const barEl = doc.createElement('div');
    barEl.className = 'ag-prism-ps-git-bar';
    barEl.setAttribute('data-ag-ps-owned', '1');

    function closePopover() {
      if (popCleanup) { try { popCleanup(); } catch {} popCleanup = null; }
      if (popEl) { popEl.remove(); popEl = null; }
    }

    function mountBar() {
      if (!enabled || hasNativeNewChatGitBar(doc)) { barEl.remove(); return; }
      const curCid = readActiveConversationId(win, doc);
      if (curCid && curCid !== lastCid) { refresh(true); return; }
      if (!lastRepos.length) { barEl.remove(); return; }
      const composer = doc.querySelector('[data-testid="agent-input-box"],.surface-composer-card,.agy-composer-card');
      if (!composer || !composer.parentElement) return;
      const anchor = (composer.parentElement.classList?.contains?.('contents') && composer.parentElement.parentElement) ? composer.parentElement : composer;
      if (barEl.nextElementSibling !== anchor) {
        anchor.insertAdjacentElement('beforebegin', barEl);
      }
    }

    function buildPill(info) {
      const pillBtn = doc.createElement('button');
      pillBtn.type = 'button';
      pillBtn.className = 'ag-prism-ps-git-pill';
      pillBtn.setAttribute('data-testid', 'ag-prism-git-branch-pill');
      pillBtn.setAttribute('data-repo-root', info.root || '');
      if (info.inherited) pillBtn.setAttribute('data-inherited', '1');
      const repoSpan = doc.createElement('span');
      repoSpan.className = 'ag-prism-ps-git-repo';
      repoSpan.textContent = info.repoName || '';
      const branchSpan = doc.createElement('span');
      branchSpan.className = 'ag-prism-ps-git-branch';
      branchSpan.textContent = info.branch || 'HEAD';
      pillBtn.append(createBranchSvg(doc), repoSpan, branchSpan);
      if (info.isWorktree) {
        const wtSpan = doc.createElement('span');
        wtSpan.className = 'ag-prism-ps-git-wt';
        wtSpan.textContent = 'WT';
        pillBtn.appendChild(wtSpan);
      }
      if (info.dirty) {
        const dotSpan = doc.createElement('span');
        dotSpan.className = 'ag-prism-ps-git-dot';
        pillBtn.appendChild(dotSpan);
      }
      const inhNote = info.inherited ? '\n(\u6765\u81ea\u9879\u76ee\u6587\u4ef6\u5939\uff1b\u5f53\u524d\u4f1a\u8bdd\u672a\u7ed1\u5b9a\u5de5\u4f5c\u533a\uff0c\u5207\u6362\u4f5c\u7528\u4e8e\u672c\u5730\u4ed3\u5e93)' : '';
      pillBtn.title = `${info.root}\nBranch: ${info.branch}${info.dirty ? ` (${info.dirtyCount} modified)` : ''}${inhNote}`;
      pillBtn.addEventListener('click', (e) => { e.preventDefault(); e.stopPropagation(); openSwitcher(info, pillBtn); });
      return pillBtn;
    }

    function renderRepos(repos) {
      lastRepos = Array.isArray(repos) ? repos.filter((r) => r?.isGit && r.root) : [];
      if (!lastRepos.length || hasNativeNewChatGitBar(doc)) { barEl.remove(); return; }
      barEl.textContent = '';
      for (const info of lastRepos) barEl.appendChild(buildPill(info));
      mountBar();
    }

    async function refresh(force = false) {
      if (!enabled) return;
      if (hasNativeNewChatGitBar(doc)) { lastRepos = []; barEl.remove(); return; }
      const cid = readActiveConversationId(win, doc);
      if (!cid) { lastRepos = []; barEl.remove(); return; }
      const changed = cid !== lastCid;
      lastCid = cid;
      try {
        const peerConversationIds = readProjectPeerConversationIds(win, doc, cid);
        const res = await rpc.call('git-inspect', { conversationId: cid, peerConversationIds, force: force || changed });
        if (enabled && cid === lastCid && res?.ok) {
          const list = Array.isArray(res.repos) ? res.repos : (res.isGit ? [res] : []);
          renderRepos(list);
        }
      } catch {}
    }

    async function copyPath(p) {
      try { await win?.navigator?.clipboard?.writeText?.(p); showToast?.(`\u5df2\u590d\u5236\u8def\u5f84: ${p}`); }
      catch { showToast?.(p); }
    }

    async function openSwitcher(repoInfo, anchorBtn) {
      if (!repoInfo?.root) return;
      closePopover();
      let res = await rpc.call('git-branches', { workspacePath: repoInfo.root }).catch(() => null);
      if (!res?.ok) { showToast?.('\u65e0\u6cd5\u8bfb\u53d6 Git \u5206\u652f\u5217\u8868'); return; }

      const pop = doc.createElement('div');
      pop.className = 'ag-prism-ps-pop';
      pop.setAttribute('data-ag-ps-owned', '1');

      const head = doc.createElement('div');
      head.className = 'ag-prism-ps-pop-head';
      const tRow = doc.createElement('div');
      tRow.className = 'ag-prism-ps-pop-title';
      const tLbl = doc.createElement('span');
      tLbl.textContent = `${res.repoName || ''} Git`;
      const stLbl = doc.createElement('span');
      stLbl.className = 'ag-prism-ps-br-tag';
      stLbl.textContent = res.dirty ? `${res.dirtyCount} \u5904\u672a\u63d0\u4ea4` : '\u5de5\u4f5c\u533a\u5e72\u51c0';
      tRow.append(tLbl, stLbl);

      const pLbl = doc.createElement('div');
      pLbl.className = 'ag-prism-ps-pop-path';
      pLbl.textContent = res.root;

      let activeTab = 'branches';
      const tabBar = doc.createElement('div');
      tabBar.className = 'ag-prism-ps-tab-grp';
      const brTabBtn = doc.createElement('button');
      brTabBtn.type = 'button';
      brTabBtn.className = 'ag-prism-ps-tab';
      brTabBtn.textContent = '\u5206\u652f';
      const wtTabBtn = doc.createElement('button');
      wtTabBtn.type = 'button';
      wtTabBtn.className = 'ag-prism-ps-tab';
      const updateTabLabels = () => {
        brTabBtn.setAttribute('data-active', activeTab === 'branches' ? '1' : '0');
        wtTabBtn.setAttribute('data-active', activeTab === 'worktrees' ? '1' : '0');
        wtTabBtn.textContent = `Worktree (${(res.worktrees || []).length})`;
      };
      tabBar.append(brTabBtn, wtTabBtn);

      const filter = doc.createElement('input');
      filter.className = 'ag-prism-ps-input';
      filter.placeholder = '\u641c\u7d22\u5206\u652f\u540d\u2026';
      filter.addEventListener('keydown', (e) => { e.stopPropagation(); if (e.key === 'Escape') closePopover(); });

      const wtCreateRow = doc.createElement('div');
      wtCreateRow.className = 'ag-prism-ps-wt-create';
      wtCreateRow.style.display = 'none';
      const wtInput = doc.createElement('input');
      wtInput.className = 'ag-prism-ps-input';
      wtInput.placeholder = '\u8f93\u5165\u5206\u652f\u540d\u65b0\u5efa Worktree\u2026';
      const wtAddBtn = doc.createElement('button');
      wtAddBtn.type = 'button';
      wtAddBtn.className = 'ag-prism-ps-mini-btn';
      wtAddBtn.textContent = '\u65b0\u5efa WT';
      wtCreateRow.append(wtInput, wtAddBtn);

      head.append(tRow, pLbl, tabBar, filter, wtCreateRow);

      const list = doc.createElement('div');
      list.className = 'ag-prism-ps-br-list';

      const reloadPopup = async () => {
        const next = await rpc.call('git-branches', { workspacePath: repoInfo.root }).catch(() => null);
        if (next?.ok) res = next;
        updateTabLabels();
        renderContent();
        refresh(true);
      };

      const doCreateWt = async (branchName) => {
        const bn = String(branchName || '').trim();
        if (!bn) { showToast?.('\u8bf7\u8f93\u5165\u5206\u652f\u540d'); return; }
        const r = await rpc.call('git-worktree-add', { workspacePath: res.root, branch: bn, createBranch: true }).catch(() => null);
        if (r?.ok) {
          wtInput.value = '';
          try { await win?.navigator?.clipboard?.writeText?.(r.path); } catch {}
          showToast?.(`\u5df2\u521b\u5efa Worktree (${r.branch})\uff0c\u8def\u5f84\u5df2\u590d\u5236`);
          activeTab = 'worktrees';
          await reloadPopup();
        } else if (r?.error === 'branch_checked_out_in_other_worktree') {
          showToast?.('\u8be5\u5206\u652f\u5df2\u5728\u5176\u4ed6 Worktree \u68c0\u51fa');
        } else if (r?.error === 'worktree_path_exists') {
          showToast?.(`\u76ee\u6807\u76ee\u5f55\u5df2\u5b58\u5728: ${r.worktreePath}`);
        } else {
          showToast?.(`\u521b\u5efa Worktree \u5931\u8d25: ${r?.error || 'unknown'}`);
        }
      };

      wtAddBtn.addEventListener('click', () => doCreateWt(wtInput.value));
      wtInput.addEventListener('keydown', (e) => {
        e.stopPropagation();
        if (e.key === 'Escape') closePopover();
        else if (e.key === 'Enter') { e.preventDefault(); doCreateWt(wtInput.value); }
      });

      const renderBranches = (q) => {
        list.textContent = '';
        const kw = String(q || '').trim().toLowerCase();
        for (const br of res.branches || []) {
          if (kw && !br.name.toLowerCase().includes(kw)) continue;
          const row = doc.createElement('div');
          row.className = 'ag-prism-ps-br-row';
          const item = doc.createElement('button');
          item.type = 'button';
          item.className = 'ag-prism-ps-br-item';
          if (br.current) item.setAttribute('data-current', '1');
          if (br.occupiedBy) item.setAttribute('data-locked', '1');
          const nameSpan = doc.createElement('span');
          nameSpan.textContent = br.name;
          const tagSpan = doc.createElement('span');
          tagSpan.className = 'ag-prism-ps-br-tag';
          tagSpan.textContent = br.current ? '\u5f53\u524d' : (br.occupiedBy ? 'WT \u5360\u7528' : '');
          item.append(nameSpan, tagSpan);
          item.addEventListener('click', async () => {
            if (br.current) { closePopover(); return; }
            if (br.occupiedBy) { showToast?.('\u8be5\u5206\u652f\u5df2\u5728\u5176\u4ed6 Worktree \u68c0\u51fa'); return; }
            const sw = await rpc.call('git-switch', { workspacePath: res.root, branch: br.name }).catch(() => null);
            if (sw?.ok) {
              closePopover();
              showToast?.(`\u5df2\u5c06 ${res.repoName} \u5207\u6362\u5230 ${br.name}`);
              refresh(true);
            } else if (sw?.error === 'working_tree_dirty') {
              showToast?.('\u5de5\u4f5c\u533a\u6709\u672a\u63d0\u4ea4\u6539\u52a8\uff0c\u5df2\u4fdd\u62a4\u62d2\u7edd\u5207\u6362');
            } else {
              showToast?.(`\u5207\u6362\u5931\u8d25: ${sw?.error || 'unknown'}`);
            }
          });
          row.appendChild(item);
          if (!br.current && !br.occupiedBy) {
            const wtBtn = doc.createElement('button');
            wtBtn.type = 'button';
            wtBtn.className = 'ag-prism-ps-wt-add';
            wtBtn.textContent = '+ WT';
            wtBtn.title = `\u4e3a ${br.name} \u521b\u5efa\u72ec\u7acb Worktree`;
            wtBtn.addEventListener('click', (e) => { e.stopPropagation(); doCreateWt(br.name); });
            row.appendChild(wtBtn);
          }
          list.appendChild(row);
        }
      };

      const renderWorktrees = () => {
        list.textContent = '';
        for (const wt of res.worktrees || []) {
          const card = doc.createElement('div');
          card.className = 'ag-prism-ps-wt-card';
          if (wt.isCurrent) card.setAttribute('data-current', '1');
          const top = doc.createElement('div');
          top.className = 'ag-prism-ps-wt-top';
          const title = doc.createElement('span');
          title.textContent = `${wt.branch}${wt.isMain ? ' (\u4e3b\u4ed3)' : ''}${wt.isCurrent ? ' \u00b7 \u5f53\u524d' : ''}`;
          const acts = doc.createElement('div');
          acts.className = 'ag-prism-ps-wt-acts';
          const cpBtn = doc.createElement('button');
          cpBtn.type = 'button';
          cpBtn.className = 'ag-prism-ps-mini-btn';
          cpBtn.textContent = '\u590d\u5236\u8def\u5f84';
          cpBtn.addEventListener('click', () => copyPath(wt.path));
          acts.appendChild(cpBtn);
          if (!wt.isMain && !wt.isCurrent) {
            const rmBtn = doc.createElement('button');
            rmBtn.type = 'button';
            rmBtn.className = 'ag-prism-ps-mini-btn ag-prism-ps-wt-del';
            rmBtn.textContent = '\u79fb\u9664';
            rmBtn.addEventListener('click', async () => {
              const rm = await rpc.call('git-worktree-remove', { workspacePath: res.root, targetPath: wt.path }).catch(() => null);
              if (rm?.ok) { showToast?.(`\u5df2\u79fb\u9664 Worktree: ${wt.name}`); await reloadPopup(); }
              else { showToast?.(`\u79fb\u9664\u5931\u8d25: ${rm?.error || 'unknown'}`); }
            });
            acts.appendChild(rmBtn);
          }
          top.append(title, acts);
          const pEl = doc.createElement('div');
          pEl.className = 'ag-prism-ps-pop-path';
          pEl.textContent = wt.path;
          pEl.title = wt.path;
          card.append(top, pEl);
          list.appendChild(card);
        }
      };

      const renderContent = () => {
        const isBr = activeTab === 'branches';
        filter.style.display = isBr ? '' : 'none';
        wtCreateRow.style.display = isBr ? 'none' : 'flex';
        if (isBr) renderBranches(filter.value);
        else renderWorktrees();
      };

      brTabBtn.addEventListener('click', () => { activeTab = 'branches'; updateTabLabels(); renderContent(); });
      wtTabBtn.addEventListener('click', () => { activeTab = 'worktrees'; updateTabLabels(); renderContent(); setTimeout(() => { try { wtInput.focus(); } catch {} }, 16); });
      filter.addEventListener('input', () => renderBranches(filter.value));
      updateTabLabels();
      renderContent();
      pop.append(head, list);
      rootEl.appendChild(pop);
      popEl = pop;

      const r = anchorBtn.getBoundingClientRect();
      const left = Math.min(Math.max(12, Math.round(r.left)), (win.innerWidth || 1200) - 304);
      const bottom = Math.max(12, Math.round((win.innerHeight || 800) - r.top + 8));
      pop.style.left = left + 'px';
      pop.style.bottom = bottom + 'px';

      const onDown = (e) => { if (popEl && !popEl.contains(e.target) && e.target !== anchorBtn) closePopover(); };
      const tId = setTimeout(() => doc.addEventListener('pointerdown', onDown, true), 0);
      popCleanup = () => { clearTimeout(tId); doc.removeEventListener('pointerdown', onDown, true); };
      setTimeout(() => { try { filter.focus(); } catch {} }, 16);
    }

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
      getDebug() { return { enabled, lastCid, repoCount: lastRepos.length, connected: barEl.isConnected, homeBlocked: hasNativeNewChatGitBar(doc) }; },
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
