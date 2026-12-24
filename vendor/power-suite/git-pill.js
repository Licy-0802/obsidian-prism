// Ch32 Composer Git Worktree & Branch Pill (resolves active conversation's real bound workspace via LS; hides on new-chat/unbounded chats)
(function (root) {
  'use strict';
  const G = root || (typeof globalThis !== 'undefined' ? globalThis : typeof window !== 'undefined' ? window : null);
  if (!G) return;

  const SVG_NS = 'http://www.w3.org/2000/svg';
  const GIT_BRANCH_PATH = 'M6 3v12M18 9a3 3 0 1 0 0-6 3 3 0 0 0 0 6zM6 21a3 3 0 1 0 0-6 3 3 0 0 0 0 6zM18 9a9 9 0 0 1-9 9';
  const FOLDER_PATH = 'M3 7.5A2 2 0 0 1 5 5.5h4.2l1.8 2H19a2 2 0 0 1 2 2V17a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2Z';
  const CHECK_PATH = 'M5 12.5 9.5 17 19 7.5';
  const WORKTREE_PATH = 'M12 20v-8m0 0-4.5-4.5M12 12l4.5-4.5M7.5 10.5v-3h3M16.5 10.5v-3h-3';
  const COPY_PATH = 'M9 9h10v10H9ZM5 15H4a1.5 1.5 0 0 1-1.5-1.5v-9A1.5 1.5 0 0 1 4 3h9a1.5 1.5 0 0 1 1.5 1.5V5.5';
  const TRASH_PATH = 'M4 7h16M9 7V5h6v2M7 7l1 12h8l1-12';

  function makeSvg(doc, d, size = 14) {
    const svg = doc.createElementNS(SVG_NS, 'svg');
    svg.setAttribute('width', String(size));
    svg.setAttribute('height', String(size));
    svg.setAttribute('viewBox', '0 0 24 24');
    svg.setAttribute('fill', 'none');
    svg.setAttribute('stroke', 'currentColor');
    svg.setAttribute('stroke-width', '1.8');
    svg.setAttribute('stroke-linecap', 'round');
    svg.setAttribute('stroke-linejoin', 'round');
    const p = doc.createElementNS(SVG_NS, 'path');
    p.setAttribute('d', d);
    svg.appendChild(p);
    return svg;
  }
  const createBranchSvg = (doc, size = 12) => makeSvg(doc, GIT_BRANCH_PATH, size);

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
      const titleWrap = doc.createElement('div');
      titleWrap.className = 'ag-prism-ps-pop-title';
      titleWrap.title = res.root;
      const tName = doc.createElement('span');
      tName.textContent = res.repoName || '';
      titleWrap.append(makeSvg(doc, FOLDER_PATH, 13), tName);
      head.appendChild(titleWrap);
      if (res.dirty) {
        const stLbl = doc.createElement('span');
        stLbl.className = 'ag-prism-ps-br-tag';
        stLbl.textContent = `${res.dirtyCount} \u5904\u6539\u52a8`;
        head.appendChild(stLbl);
      }

      const searchWrap = doc.createElement('div');
      searchWrap.className = 'ag-prism-ps-pop-search';
      const filter = doc.createElement('input');
      filter.className = 'ag-prism-ps-input';
      filter.placeholder = '\u641c\u7d22\u5206\u652f\u2026';
      filter.addEventListener('keydown', (e) => { e.stopPropagation(); if (e.key === 'Escape') closePopover(); });
      searchWrap.appendChild(filter);

      const list = doc.createElement('div');
      list.className = 'ag-prism-ps-br-list';

      const sep = doc.createElement('div');
      sep.className = 'ag-prism-ps-pop-sep';

      const wtSection = doc.createElement('div');
      let showCreateInput = false;

      const doCreateWt = async (branchName) => {
        const bn = String(branchName || '').trim();
        if (!bn) { showToast?.('\u8bf7\u8f93\u5165\u5206\u652f\u540d'); return; }
        const r = await rpc.call('git-worktree-add', { workspacePath: res.root, branch: bn, createBranch: true }).catch(() => null);
        if (r?.ok) {
          showCreateInput = false;
          try { await win?.navigator?.clipboard?.writeText?.(r.path); } catch {}
          showToast?.(`\u5df2\u521b\u5efa\u5de5\u4f5c\u6811 (${r.branch})\uff0c\u8def\u5f84\u5df2\u590d\u5236`);
          await reloadPopup();
        } else if (r?.error === 'branch_checked_out_in_other_worktree') {
          showToast?.('\u8be5\u5206\u652f\u5df2\u5728\u5176\u4ed6\u5de5\u4f5c\u6811\u68c0\u51fa');
        } else if (r?.error === 'worktree_path_exists') {
          showToast?.(`\u76ee\u6807\u76ee\u5f55\u5df2\u5b58\u5728: ${r.worktreePath}`);
        } else {
          showToast?.(`\u521b\u5efa\u5931\u8d25: ${r?.error || 'unknown'}`);
        }
      };

      const renderBranches = (q) => {
        list.textContent = '';
        const all = res.branches || [];
        searchWrap.style.display = all.length > 6 ? '' : 'none';
        const kw = String(q || '').trim().toLowerCase();
        for (const br of all) {
          if (kw && !br.name.toLowerCase().includes(kw)) continue;
          const row = doc.createElement('div');
          row.className = 'ag-prism-ps-br-row';
          const item = doc.createElement('button');
          item.type = 'button';
          item.className = 'ag-prism-ps-br-item';
          if (br.current) item.setAttribute('data-current', '1');
          if (br.occupiedBy) item.setAttribute('data-locked', '1');
          const lead = doc.createElement('span');
          lead.className = 'ag-prism-ps-br-lead';
          const nameSpan = doc.createElement('span');
          nameSpan.textContent = br.name;
          lead.append(createBranchSvg(doc, 14), nameSpan);
          item.appendChild(lead);
          if (br.current) {
            const ck = doc.createElement('span');
            ck.className = 'ag-prism-ps-br-check';
            ck.appendChild(makeSvg(doc, CHECK_PATH, 14));
            item.appendChild(ck);
          } else if (br.occupiedBy) {
            const tag = doc.createElement('span');
            tag.className = 'ag-prism-ps-br-tag';
            tag.textContent = 'WT';
            tag.title = br.occupiedBy;
            item.appendChild(tag);
          }
          item.addEventListener('click', async () => {
            if (br.current) { closePopover(); return; }
            if (br.occupiedBy) { showToast?.('\u8be5\u5206\u652f\u5df2\u5728\u5176\u4ed6\u5de5\u4f5c\u6811\u68c0\u51fa'); return; }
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
            wtBtn.title = `\u5728\u65b0\u5de5\u4f5c\u6811\u4e2d\u6253\u5f00 ${br.name}`;
            wtBtn.appendChild(makeSvg(doc, WORKTREE_PATH, 13));
            wtBtn.addEventListener('click', (e) => { e.stopPropagation(); doCreateWt(br.name); });
            row.appendChild(wtBtn);
          }
          list.appendChild(row);
        }
      };

      const renderWorktreeFooter = () => {
        wtSection.textContent = '';
        const actionBtn = doc.createElement('button');
        actionBtn.type = 'button';
        actionBtn.className = 'ag-prism-ps-wt-action';
        const txt = doc.createElement('div');
        txt.className = 'ag-prism-ps-wt-action-txt';
        const t1 = doc.createElement('div');
        t1.className = 'ag-prism-ps-wt-action-title';
        t1.textContent = '\u5728\u65b0\u5de5\u4f5c\u6811\u4e2d\u5de5\u4f5c';
        const t2 = doc.createElement('div');
        t2.className = 'ag-prism-ps-wt-action-sub';
        t2.textContent = '\u4fdd\u6301\u5f53\u524d\u68c0\u51fa\u7684\u5de5\u4f5c\u533a\u4e0d\u53d8';
        txt.append(t1, t2);
        actionBtn.append(makeSvg(doc, WORKTREE_PATH, 15), txt);
        actionBtn.addEventListener('click', () => {
          showCreateInput = !showCreateInput;
          renderWorktreeFooter();
          if (showCreateInput) setTimeout(() => { try { wtSection.querySelector('input')?.focus(); } catch {} }, 16);
        });
        wtSection.appendChild(actionBtn);

        if (showCreateInput) {
          const form = doc.createElement('div');
          form.className = 'ag-prism-ps-wt-create';
          const inp = doc.createElement('input');
          inp.className = 'ag-prism-ps-input';
          inp.placeholder = '\u8f93\u5165\u5206\u652f\u540d\u2026';
          const go = doc.createElement('button');
          go.type = 'button';
          go.className = 'ag-prism-ps-wt-go';
          go.textContent = '\u521b\u5efa';
          go.addEventListener('click', () => doCreateWt(inp.value));
          inp.addEventListener('keydown', (e) => {
            e.stopPropagation();
            if (e.key === 'Escape') { showCreateInput = false; renderWorktreeFooter(); }
            else if (e.key === 'Enter') { e.preventDefault(); doCreateWt(inp.value); }
          });
          form.append(inp, go);
          wtSection.appendChild(form);
        }

        const extraWts = (res.worktrees || []).filter((w) => !w.isMain);
        if (extraWts.length) {
          const wtList = doc.createElement('div');
          wtList.className = 'ag-prism-ps-wt-list';
          for (const wt of extraWts) {
            const r = doc.createElement('div');
            r.className = 'ag-prism-ps-wt-row';
            const info = doc.createElement('div');
            info.className = 'ag-prism-ps-wt-info';
            info.title = wt.path;
            const lbl = doc.createElement('span');
            lbl.textContent = `${wt.branch}${wt.isCurrent ? ' \u00b7 \u5f53\u524d' : ''}`;
            info.append(makeSvg(doc, FOLDER_PATH, 12), lbl);
            const acts = doc.createElement('div');
            acts.className = 'ag-prism-ps-wt-acts';
            const cpBtn = doc.createElement('button');
            cpBtn.type = 'button';
            cpBtn.className = 'ag-prism-ps-wt-iconbtn';
            cpBtn.title = '\u590d\u5236\u5de5\u4f5c\u6811\u8def\u5f84';
            cpBtn.appendChild(makeSvg(doc, COPY_PATH, 12));
            cpBtn.addEventListener('click', () => copyPath(wt.path));
            acts.appendChild(cpBtn);
            if (!wt.isCurrent) {
              const rmBtn = doc.createElement('button');
              rmBtn.type = 'button';
              rmBtn.className = 'ag-prism-ps-wt-iconbtn ag-prism-ps-wt-del';
              rmBtn.title = '\u79fb\u9664\u5de5\u4f5c\u6811';
              rmBtn.appendChild(makeSvg(doc, TRASH_PATH, 12));
              rmBtn.addEventListener('click', async () => {
                const rm = await rpc.call('git-worktree-remove', { workspacePath: res.root, targetPath: wt.path }).catch(() => null);
                if (rm?.ok) { showToast?.(`\u5df2\u79fb\u9664\u5de5\u4f5c\u6811: ${wt.name}`); await reloadPopup(); }
                else { showToast?.(`\u79fb\u9664\u5931\u8d25: ${rm?.error || 'unknown'}`); }
              });
              acts.appendChild(rmBtn);
            }
            r.append(info, acts);
            wtList.appendChild(r);
          }
          wtSection.appendChild(wtList);
        }
      };

      const reloadPopup = async () => {
        const next = await rpc.call('git-branches', { workspacePath: repoInfo.root }).catch(() => null);
        if (next?.ok) res = next;
        renderBranches(filter.value);
        renderWorktreeFooter();
        refresh(true);
      };

      filter.addEventListener('input', () => renderBranches(filter.value));
      renderBranches('');
      renderWorktreeFooter();
      pop.append(head, searchWrap, list, sep, wtSection);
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
