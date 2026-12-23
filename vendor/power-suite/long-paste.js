// Ch32 Long Paste to Attachment (converts long pasted plain text into native .txt File attachment)
(function (root) {
  'use strict';
  const G = root || (typeof globalThis !== 'undefined' ? globalThis : typeof window !== 'undefined' ? window : null);
  if (!G) return;

  const DEFAULT_THRESHOLD = 4000;

  function isComposerTarget(el) {
    if (!el || el.nodeType !== 1) return false;
    if (el.closest?.('#ag-prism-bookmarks-root,#ag-prism-power-root')) return false;
    if (el.closest?.('[data-testid="agent-input-box"],.surface-composer-card,.agy-composer-card')) return true;
    const role = el.getAttribute?.('role');
    const aria = el.getAttribute?.('aria-label') || '';
    return role === 'textbox' || /message input|ask anything/i.test(aria);
  }

  function makeFilename() {
    const d = new Date();
    const p = (n) => String(n).padStart(2, '0');
    return `pasted-text-${d.getFullYear()}${p(d.getMonth() + 1)}${p(d.getDate())}-${p(d.getHours())}${p(d.getMinutes())}${p(d.getSeconds())}.txt`;
  }

  function attachTextFile(win, doc, targetEl, text) {
    const FileCtor = win.File || globalThis.File;
    const DTCtor = win.DataTransfer || globalThis.DataTransfer;
    if (!FileCtor || !DTCtor) return false;
    const file = new FileCtor([text], makeFilename(), { type: 'text/plain' });

    // Strategy 1: feed host composer <input type="file">
    const scope = targetEl.closest?.('[data-testid="agent-input-box"],.surface-composer-card,.agy-composer-card') || doc;
    const fileInput = scope.querySelector?.('input[type="file"]');
    if (fileInput) {
      try {
        const dt = new DTCtor();
        dt.items.add(file);
        fileInput.files = dt.files;
        fileInput.dispatchEvent(new (win.Event || Event)('change', { bubbles: true }));
        return true;
      } catch {}
    }

    // Strategy 2: synthetic file paste event
    const ClipCtor = win.ClipboardEvent || globalThis.ClipboardEvent;
    if (ClipCtor) {
      try {
        const dt = new DTCtor();
        dt.items.add(file);
        const ev = new ClipCtor('paste', { bubbles: true, cancelable: true, clipboardData: dt });
        targetEl.dispatchEvent(ev);
        return true;
      } catch {}
    }
    return false;
  }

  function insertPlainFallback(win, doc, targetEl, text) {
    try {
      targetEl.focus?.();
      if (doc.execCommand?.('insertText', false, text)) return true;
    } catch {}
    try {
      const dd = G.__agPrismComposerDraftsDom;
      if (typeof dd?.appendEditorPlainText === 'function') return Boolean(dd.appendEditorPlainText(win, doc, targetEl, text));
    } catch {}
    return false;
  }

  function createLongPasteModule({ win, doc, showToast, threshold = DEFAULT_THRESHOLD }) {
    let enabled = true;
    let bypassing = false;

    const onPaste = (e) => {
      if (!enabled || bypassing) return;
      const target = e.target;
      if (!isComposerTarget(target)) return;
      const cd = e.clipboardData;
      if (!cd) return;
      if (cd.files && cd.files.length > 0) return;
      const text = String(cd.getData('text/plain') || '');
      if (text.length < threshold) return;

      e.preventDefault();
      e.stopPropagation();
      e.stopImmediatePropagation();

      bypassing = true;
      let ok = false;
      try { ok = attachTextFile(win, doc, target, text); } finally { bypassing = false; }

      if (ok) {
        const kb = (text.length / 1024).toFixed(1);
        showToast?.(`\u5df2\u5c06 ${kb}K \u957f\u6587\u672c\u8f6c\u4e3a .txt \u9644\u4ef6`, '\u6539\u4e3a\u7eaf\u6587\u672c', () => {
          bypassing = true;
          try { insertPlainFallback(win, doc, target, text); } finally { bypassing = false; }
        });
      } else {
        bypassing = true;
        try { insertPlainFallback(win, doc, target, text); } finally { bypassing = false; }
      }
    };

    doc.addEventListener('paste', onPaste, true);

    return {
      setEnabled(v) { enabled = Boolean(v); },
      destroy() { enabled = false; doc.removeEventListener('paste', onPaste, true); },
    };
  }

  const api = { createLongPasteModule, DEFAULT_THRESHOLD };
  G.__agPrismPowerSuiteLongPaste = api;
  if (typeof module === 'object' && module.exports) module.exports = api;
})(typeof globalThis !== 'undefined' ? globalThis : typeof window !== 'undefined' ? window : null);
