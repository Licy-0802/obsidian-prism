// Ch32 Git worktree & branch inspection and safe branch switching
// Adapted from agy-powertools/lib/git-context.mjs (MIT, Copyright (c) 2026 WhiteBr1ck and contributors).
import { execFile } from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';

const GIT_TIMEOUT_MS = 5000;
const MAX_PARENT_DEPTH = 10;
const MAX_GIT_BYTES = 4096;
const CACHE_TTL_MS = 8000;
const inspectCache = new Map();

function readBounded(filePath) {
  try {
    const fd = fs.openSync(filePath, 'r');
    try {
      const buf = Buffer.alloc(MAX_GIT_BYTES);
      const n = fs.readSync(fd, buf, 0, MAX_GIT_BYTES, 0);
      return buf.subarray(0, n).toString('utf8');
    } finally {
      fs.closeSync(fd);
    }
  } catch {
    return '';
  }
}

function findGitRoot(startDir) {
  if (!startDir || typeof startDir !== 'string') return null;
  let cur = path.resolve(startDir);
  for (let i = 0; i < MAX_PARENT_DEPTH; i += 1) {
    const dotGit = path.join(cur, '.git');
    try {
      const st = fs.lstatSync(dotGit);
      if (st.isDirectory()) return { root: cur, gitDir: dotGit, isWorktree: false };
      if (st.isFile()) {
        const raw = readBounded(dotGit).trim();
        const m = /^gitdir:\s*(.+)$/i.exec(raw);
        if (m) {
          const resolved = path.resolve(cur, m[1].trim());
          return { root: cur, gitDir: resolved, isWorktree: resolved.includes(`${path.sep}worktrees${path.sep}`) };
        }
      }
    } catch {}
    const parent = path.dirname(cur);
    if (parent === cur) break;
    cur = parent;
  }
  return null;
}

function parseHead(raw) {
  const line = String(raw || '').trim();
  if (!line) return { branch: '', detached: false, headShort: '' };
  if (line.startsWith('ref:')) {
    const ref = line.slice(4).trim();
    const branch = ref.replace(/^refs\/heads\//, '');
    return { branch, detached: false, headShort: '' };
  }
  return { branch: line.slice(0, 7), detached: true, headShort: line.slice(0, 7) };
}

function detectOperation(gitDir) {
  for (const [f, op] of [['MERGE_HEAD', 'merge'], ['REBASE_HEAD', 'rebase'], ['CHERRY_PICK_HEAD', 'cherry-pick'], ['REVERT_HEAD', 'revert']]) {
    if (fs.existsSync(path.join(gitDir, f))) return op;
  }
  if (fs.existsSync(path.join(gitDir, 'rebase-merge')) || fs.existsSync(path.join(gitDir, 'rebase-apply'))) return 'rebase';
  return '';
}

export function isSafeBranchName(name) {
  if (typeof name !== 'string') return false;
  const s = name.trim();
  if (!s || s.length > 180) return false;
  if (s.startsWith('-') || s.startsWith('/') || s.endsWith('/') || s.endsWith('.')) return false;
  if (s.includes('..') || s.includes('@{') || s.includes('\\') || /[\x00-\x1f\x7f ~^:?*[\]]/.test(s)) return false;
  return true;
}

function execGit(cwd, args) {
  return new Promise((resolve) => {
    execFile('git', args, { cwd, timeout: GIT_TIMEOUT_MS, maxBuffer: 512 * 1024, env: { ...process.env, GIT_TERMINAL_PROMPT: '0' } }, (err, stdout, stderr) => {
      resolve({ ok: !err, code: err?.code ?? 0, stdout: String(stdout || ''), stderr: String(stderr || '') });
    });
  });
}

function parseWorktrees(stdout) {
  const out = [];
  let cur = null;
  for (const raw of String(stdout || '').split(/\r?\n/)) {
    const line = raw.trim();
    if (!line) { if (cur) { out.push(cur); cur = null; } continue; }
    if (line.startsWith('worktree ')) { if (cur) out.push(cur); cur = { path: line.slice(9).trim(), branch: '' }; }
    else if (cur && line.startsWith('branch refs/heads/')) cur.branch = line.slice(18).trim();
  }
  if (cur) out.push(cur);
  return out;
}

export async function inspectWorkspaceGit(workspacePath, { force = false, execGitFn = execGit } = {}) {
  const entry = findGitRoot(workspacePath);
  if (!entry) return { ok: true, isGit: false };
  const cacheKey = entry.root;
  const cached = inspectCache.get(cacheKey);
  if (!force && cached && Date.now() - cached.ts < CACHE_TTL_MS) return cached.data;

  const head = parseHead(readBounded(path.join(entry.gitDir, 'HEAD')));
  const operation = detectOperation(entry.gitDir);
  const stRes = await execGitFn(entry.root, ['status', '--porcelain', '--untracked-files=normal']);
  const dirtyCount = stRes.ok ? stRes.stdout.split(/\r?\n/).filter((l) => l.trim().length > 0).length : 0;

  const data = {
    ok: true,
    isGit: true,
    root: entry.root,
    repoName: path.basename(entry.root),
    branch: head.branch,
    detached: head.detached,
    isWorktree: entry.isWorktree,
    operation,
    dirty: dirtyCount > 0,
    dirtyCount,
  };
  inspectCache.set(cacheKey, { ts: Date.now(), data });
  return data;
}

export async function listWorkspaceBranches(workspacePath, { execGitFn = execGit } = {}) {
  const info = await inspectWorkspaceGit(workspacePath, { force: true, execGitFn });
  if (!info.isGit) return { ok: false, error: 'not_a_git_repo', branches: [] };
  const [brRes, wtRes] = await Promise.all([
    execGitFn(info.root, ['for-each-ref', '--sort=-committerdate', '--format=%(refname:short)\t%(HEAD)', 'refs/heads']),
    execGitFn(info.root, ['worktree', 'list', '--porcelain']),
  ]);
  if (!brRes.ok) return { ok: false, error: brRes.stderr.trim() || 'git_branch_list_failed', branches: [] };

  const wtMap = new Map();
  if (wtRes.ok) {
    for (const wt of parseWorktrees(wtRes.stdout)) {
      if (wt.branch && path.resolve(wt.path) !== path.resolve(info.root)) wtMap.set(wt.branch, wt.path);
    }
  }
  const branches = brRes.stdout.split(/\r?\n/).filter(Boolean).map((line) => {
    const [name, headFlag] = line.split('\t');
    const occupiedBy = wtMap.get(name) || '';
    return { name, current: headFlag === '*', occupiedBy };
  });
  return { ok: true, ...info, branches };
}

export async function switchWorkspaceBranch(workspacePath, branchName, { execGitFn = execGit } = {}) {
  if (!isSafeBranchName(branchName)) return { ok: false, error: 'invalid_branch_name' };
  const target = branchName.trim();
  const info = await inspectWorkspaceGit(workspacePath, { force: true, execGitFn });
  if (!info.isGit) return { ok: false, error: 'not_a_git_repo' };
  if (info.operation) return { ok: false, error: `git_${info.operation}_in_progress` };
  if (info.branch === target && !info.detached) return { ok: true, switched: false, branch: target };
  if (info.dirty) return { ok: false, error: 'working_tree_dirty', dirtyCount: info.dirtyCount };

  const wtRes = await execGitFn(info.root, ['worktree', 'list', '--porcelain']);
  if (wtRes.ok) {
    const clash = parseWorktrees(wtRes.stdout).find((w) => w.branch === target && path.resolve(w.path) !== path.resolve(info.root));
    if (clash) return { ok: false, error: 'branch_checked_out_in_other_worktree', worktreePath: clash.path };
  }

  const sw = await execGitFn(info.root, ['switch', '--', target]);
  if (!sw.ok) return { ok: false, error: sw.stderr.trim().slice(0, 220) || 'git_switch_failed' };
  inspectCache.delete(info.root);
  const updated = await inspectWorkspaceGit(info.root, { force: true, execGitFn });
  return { ok: true, switched: true, ...updated };
}
