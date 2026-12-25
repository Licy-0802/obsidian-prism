'use strict';
(function (G) {
  if (!G) return;
  const UI = G.__agPrismProjectPartitionsUi || (typeof require === 'function' ? require('./partitions-ui.js') : null);
  if (!UI) return;
  const { markOwned, el, makeIcon } = UI;
  const ML = { 'zh-CN': '移到项目|恢复原位置|归类已达上限', 'zh-TW': '移到專案|恢復原位置|歸類已達上限', en: 'Move to project|Restore|Limit', ja: '移動|戻す|上限', ko: '이동|복원|한도', fr: 'Déplacer|Rétablir|Limite', de: 'Verschieben|Zurück|Limit', es: 'Mover|Restaurar|Límite', tr: 'Taşı|Geri|Limit' };
  const trig = (d, l, n) => {
    const it = markOwned(el(d, 'button', `${n ? 'agy-overlay-item ag-prism-part-move-conv' : 'ag-prism-part-popup-item'} ag-prism-part-menu-item`, null, { type: 'button', role: 'menuitem', 'aria-haspopup': 'menu', 'aria-expanded': 'false' }));
    it.append(makeIcon(d, 'folder', 15), el(d, 'span', 'ag-prism-part-popup-label', l), makeIcon(d, 'chevronRight', 13));
    return it;
  };
  function addNativeMoveItem(d, m, lang, open, sched, bind) {
    if (m.querySelector?.('.ag-prism-part-move-conv')) return;
    const it = trig(d, (ML[lang] || ML.en).split('|')[0], 1);
    bind(it, open, sched);
    m.insertBefore(it, Array.from(m.children).find((n) => /^(?:Archive|归档|封存|Delete|删除|刪除)$/i.test(n.textContent?.trim())) || null);
  }
  function showConversationMoveMenu(e, row, lang, projs, cur, openPop, onChoose, nat, sub, sched, bind) {
    const [label, restore, limit] = (ML[lang] || ML.en).split('|');
    const items = projs.map((p) => ({ icon: 'folder', label: p.name, checked: cur === p.id, disabled: cur === p.id, onClick: () => onChoose(p, limit) }));
    if (cur) items.push({ sep: true }, { icon: 'undo', label: restore, onClick: () => onChoose(null, limit) });
    const open = (ev) => { const a = ev.currentTarget; sub(a, label, items, ev.type !== 'pointerenter'); a.setAttribute('aria-expanded', 'true'); };
    if (nat) return open(e);
    const it = trig(row.ownerDocument, label, 0);
    bind(it, open, sched);
    e.preventDefault(); e.stopPropagation();
    openPop(row, 'ag-prism-part-popup', [{ node: it }], e.clientX || e.clientY ? { left: e.clientX, right: e.clientX, top: e.clientY, bottom: e.clientY } : null, label);
  }
  Object.assign(UI, { showConversationMoveMenu, addNativeMoveItem });

  // Model picker source segmented tabs + brand marks + clean model names + composer cleanup
  const MP_STYLE_ID = 'ag-licy-model-picker-enhancer-style';
  const SVG_NS = 'http://www.w3.org/2000/svg';
  const DISPLAY_NAMES = {
    'codex/gpt-6.3-astra': 'GPT-6.3 Astra',
    'codex/gpt-6.2-sol': 'GPT-6.2 Sol',
    'codex/gpt-6-luna': 'GPT-6 Luna',
    'codex/gpt-6.1-terra': 'GPT-6.1 Terra',
    'deepseek/deepseek-flash': 'DeepSeek Flash',
    'deepseek/deepseek-v4-pro': 'DeepSeek V4 Pro',
    'minimax-cn/minimax-m4': 'MiniMax-M4',
    'minimax-cn/minimax-m3.1-flash': 'MiniMax-M3.1-Flash',
    'minimax-cn/minimax-m3': 'MiniMax-M3',
    'minimax-cn/minimax-m4-highspeed': 'MiniMax M4 Highspeed',
    'workbuddy/qwen4-max': 'Qwen4 Max',
    'workbuddy/glm-5.4': 'GLM-5.4',
    'workbuddy/minimax-m4-highspeed': 'MiniMax M4 Highspeed',
    'workbuddy/deepseek-v4-pro': 'DeepSeek V4 Pro',
    'gemini-web/gemini-helium': 'Gemini Helium',
    'gemini-web/gemini-neon': 'Gemini Neon',
  };
  const GROUPS = [
    { key: 'official', label: 'Gemini' },
    { key: 'codex', label: 'GPT' },
    { key: 'workbuddy', label: 'WorkBuddy' },
    { key: 'minimax', label: 'MiniMax' },
    { key: 'deepseek', label: 'DeepSeek' },
    { key: 'other', label: 'Other' },
  ];

  function detectSourceAndBrand(raw) {
    const t = String(raw || '').toLowerCase();
    let group = 'official';
    if (t.includes('codex/')) group = 'codex';
    else if (t.includes('workbuddy/')) group = 'workbuddy';
    else if (t.includes('minimax-cn/') || t.includes('minimax/')) group = 'minimax';
    else if (t.includes('deepseek/')) group = 'deepseek';
    else if (t.includes('gemini-web/')) group = 'web';
    else if (/\//.test(t)) group = 'other';

    let brand = '';
    if (group !== 'official') {
      if (t.includes('gpt') || t.includes('codex') || t.includes('openai')) brand = 'openai';
      else if (t.includes('deepseek')) brand = 'deepseek';
      else if (t.includes('minimax')) brand = 'minimax';
      else if (t.includes('glm') || t.includes('zhipu')) brand = 'glm';
      else if (t.includes('kimi') || t.includes('moonshot')) brand = 'kimi';
      else if (t.includes('qwen')) brand = 'qwen';
      else if (t.includes('gemini')) brand = 'gemini';
      else brand = 'other';
    }
    return { group, brand };
  }

  // @lobehub/icons-static-svg 1.107.0 (MIT), monochrome paths.
  const marks = {
    orch: 'M12 5.2L13.7 10.3L18.8 12L13.7 13.7L12 18.8L10.3 13.7L5.2 12L10.3 10.3Z',
    openai: 'M9.205 8.658v-2.26c0-.19.072-.333.238-.428l4.543-2.616c.619-.357 1.356-.523 2.117-.523 2.854 0 4.662 2.212 4.662 4.566 0 .167 0 .357-.024.547l-4.71-2.759a.797.797 0 00-.856 0l-5.97 3.473zm10.609 8.8V12.06c0-.333-.143-.57-.429-.737l-5.97-3.473 1.95-1.118a.433.433 0 01.476 0l4.543 2.617c1.309.76 2.189 2.378 2.189 3.948 0 1.808-1.07 3.473-2.76 4.163zM7.802 12.703l-1.95-1.142c-.167-.095-.239-.238-.239-.428V5.899c0-2.545 1.95-4.472 4.591-4.472 1 0 1.927.333 2.712.928L8.23 5.067c-.285.166-.428.404-.428.737v6.898zM12 15.128l-2.795-1.57v-3.33L12 8.658l2.795 1.57v3.33L12 15.128zm1.796 7.23c-1 0-1.927-.332-2.712-.927l4.686-2.712c.285-.166.428-.404.428-.737v-6.898l1.974 1.142c.167.095.238.238.238.428v5.233c0 2.545-1.974 4.472-4.614 4.472zm-5.637-5.303l-4.544-2.617c-1.308-.761-2.188-2.378-2.188-3.948A4.482 4.482 0 014.21 6.327v5.423c0 .333.143.571.428.738l5.947 3.449-1.95 1.118a.432.432 0 01-.476 0zm-.262 3.9c-2.688 0-4.662-2.021-4.662-4.519 0-.19.024-.38.047-.57l4.686 2.71c.286.167.571.167.856 0l5.97-3.448v2.26c0 .19-.07.333-.237.428l-4.543 2.616c-.619.357-1.356.523-2.117.523zm5.899 2.83a5.947 5.947 0 005.827-4.756C22.287 18.339 24 15.84 24 13.296c0-1.665-.713-3.282-1.998-4.448.119-.5.19-.999.19-1.498 0-3.401-2.759-5.947-5.946-5.947-.642 0-1.26.095-1.88.31A5.962 5.962 0 0010.205 0a5.947 5.947 0 00-5.827 4.757C1.713 5.447 0 7.945 0 10.49c0 1.666.713 3.283 1.998 4.448-.119.5-.19 1-.19 1.499 0 3.401 2.759 5.946 5.946 5.946.642 0 1.26-.095 1.88-.309a5.96 5.96 0 004.162 1.713z',
    deepseek: 'M23.748 4.482c-.254-.124-.364.113-.512.234-.051.039-.094.09-.137.136-.372.397-.806.657-1.373.626-.829-.046-1.537.214-2.163.848-.133-.782-.575-1.248-1.247-1.548-.352-.156-.708-.311-.955-.65-.172-.241-.219-.51-.305-.774-.055-.16-.11-.323-.293-.35-.2-.031-.278.136-.356.276-.313.572-.434 1.202-.422 1.84.027 1.436.633 2.58 1.838 3.393.137.093.172.187.129.323-.082.28-.18.552-.266.833-.055.179-.137.217-.329.14a5.526 5.526 0 01-1.736-1.18c-.857-.828-1.631-1.742-2.597-2.458a11.365 11.365 0 00-.689-.471c-.985-.957.13-1.743.388-1.836.27-.098.093-.432-.779-.428-.872.004-1.67.295-2.687.684a3.055 3.055 0 01-.465.137 9.597 9.597 0 00-2.883-.102c-1.885.21-3.39 1.102-4.497 2.623C.082 8.606-.231 10.684.152 12.85c.403 2.284 1.569 4.175 3.36 5.653 1.858 1.533 3.997 2.284 6.438 2.14 1.482-.085 3.133-.284 4.994-1.86.47.234.962.327 1.78.397.63.059 1.236-.03 1.705-.128.735-.156.684-.837.419-.961-2.155-1.004-1.682-.595-2.113-.926 1.096-1.296 2.746-2.642 3.392-7.003.05-.347.007-.565 0-.845-.004-.17.035-.237.23-.256a4.173 4.173 0 001.545-.475c1.396-.763 1.96-2.015 2.093-3.517.02-.23-.004-.467-.247-.588zM11.581 18c-2.089-1.642-3.102-2.183-3.52-2.16-.392.024-.321.471-.235.763.09.288.207.486.371.739.114.167.192.416-.113.603-.673.416-1.842-.14-1.897-.167-1.361-.802-2.5-1.86-3.301-3.307-.774-1.393-1.224-2.887-1.298-4.482-.02-.386.093-.522.477-.592a4.696 4.696 0 011.529-.039c2.132.312 3.946 1.265 5.468 2.774.868.86 1.525 1.887 2.202 2.891.72 1.066 1.494 2.082 2.48 2.914.348.292.625.514.891.677-.802.09-2.14.11-3.054-.614zm1-6.44a.306.306 0 01.415-.287.302.302 0 01.2.288.306.306 0 01-.31.307.303.303 0 01-.304-.308zm3.11 1.596c-.2.081-.399.151-.59.16a1.245 1.245 0 01-.798-.254c-.274-.23-.47-.358-.552-.758a1.73 1.73 0 01.016-.588c.07-.327-.008-.537-.239-.727-.187-.156-.426-.199-.688-.199a.559.559 0 01-.254-.078c-.11-.054-.2-.19-.114-.358.028-.054.16-.186.192-.21.356-.202.767-.136 1.146.016.352.144.618.408 1.001.782.391.451.462.576.685.914.176.265.336.537.445.848.067.195-.019.354-.25.452z',
    minimax: 'M16.278 2c1.156 0 2.093.927 2.093 2.07v12.501a.74.74 0 00.744.709.74.74 0 00.743-.709V9.099a2.06 2.06 0 012.071-2.049A2.06 2.06 0 0124 9.1v6.561a.649.649 0 01-.652.645.649.649 0 01-.653-.645V9.1a.762.762 0 00-.766-.758.762.762 0 00-.766.758v7.472a2.037 2.037 0 01-2.048 2.026 2.037 2.037 0 01-2.048-2.026v-12.5a.785.785 0 00-.788-.753.785.785 0 00-.789.752l-.001 15.904A2.037 2.037 0 0113.441 22a2.037 2.037 0 01-2.048-2.026V18.04c0-.356.292-.645.652-.645.36 0 .652.289.652.645v1.934c0 .263.142.506.372.638.23.131.514.131.744 0a.734.734 0 00.372-.638V4.07c0-1.143.937-2.07 2.093-2.07zm-5.674 0c1.156 0 2.093.927 2.093 2.07v11.523a.648.648 0 01-.652.645.648.648 0 01-.652-.645V4.07a.785.785 0 00-.789-.78.785.785 0 00-.789.78v14.013a2.06 2.06 0 01-2.07 2.048 2.06 2.06 0 01-2.071-2.048V9.1a.762.762 0 00-.766-.758.762.762 0 00-.766.758v3.8a2.06 2.06 0 01-2.071 2.049A2.06 2.06 0 010 12.9v-1.378c0-.357.292-.646.652-.646.36 0 .653.29.653.646V12.9c0 .418.343.757.766.757s.766-.339.766-.757V9.099a2.06 2.06 0 012.07-2.048 2.06 2.06 0 012.071 2.048v8.984c0 .419.343.758.767.758.423 0 .766-.339.766-.758V4.07c0-1.143.937-2.07 2.093-2.07z',
    glm: 'M12.105 2L9.927 4.953H.653L2.83 2h9.276zM23.254 19.048L21.078 22h-9.242l2.174-2.952h9.244zM24 2L9.264 22H0L14.736 2H24z',
    dot: 'M21.846 0a1.923 1.923 0 110 3.846H20.15a.226.226 0 01-.227-.226V1.923C19.923.861 20.784 0 21.846 0z',
    kimi: 'M11.065 11.199l7.257-7.2c.137-.136.06-.41-.116-.41H14.3a.164.164 0 00-.117.051l-7.82 7.756c-.122.12-.302.013-.302-.179V3.82c0-.127-.083-.23-.185-.23H3.186c-.103 0-.186.103-.186.23V19.77c0 .128.083.23.186.23h2.69c.103 0 .186-.102.186-.23v-3.25c0-.069.025-.135.069-.178l2.424-2.406a.158.158 0 01.205-.023l6.484 4.772a7.677 7.677 0 003.453 1.283c.108.012.2-.095.2-.23v-3.06c0-.117-.07-.212-.164-.227a5.028 5.028 0 01-2.027-.807l-5.613-4.064c-.117-.078-.132-.279-.028-.381z',
    qwen: 'M12.604 1.34c.393.69.784 1.382 1.174 2.075a.18.18 0 00.157.091h5.552c.174 0 .322.11.446.327l1.454 2.57c.19.337.24.478.024.837-.26.43-.513.864-.76 1.3l-.367.658c-.106.196-.223.28-.04.512l2.652 4.637c.172.301.111.494-.043.77-.437.785-.882 1.564-1.335 2.34-.159.272-.352.375-.68.37-.777-.016-1.552-.01-2.327.016a.099.099 0 00-.081.05 575.097 575.097 0 01-2.705 4.74c-.169.293-.38.363-.725.364-.997.003-2.002.004-3.017.002a.537.537 0 01-.465-.271l-1.335-2.323a.09.09 0 00-.083-.049H4.982c-.285.03-.553-.001-.805-.092l-1.603-2.77a.543.543 0 01-.002-.54l1.207-2.12a.198.198 0 000-.197 550.951 550.951 0 01-1.875-3.272l-.79-1.395c-.16-.31-.173-.496.095-.965.465-.813.927-1.625 1.387-2.436.132-.234.304-.334.584-.335a338.3 338.3 0 012.589-.001.124.124 0 00.107-.063l2.806-4.895a.488.488 0 01.422-.246c.524-.001 1.053 0 1.583-.006L11.704 1c.341-.003.724.032.9.34zm-3.432.403a.06.06 0 00-.052.03L6.254 6.788a.157.157 0 01-.135.078H3.253c-.056 0-.07.025-.041.074l5.81 10.156c.025.042.013.062-.034.063l-2.795.015a.218.218 0 00-.2.116l-1.32 2.31c-.044.078-.021.118.068.118l5.716.008c.046 0 .08.02.104.061l1.403 2.454c.046.081.092.082.139 0l5.006-8.76.783-1.382a.055.055 0 01.096 0l1.424 2.53a.122.122 0 00.107.062l2.763-.02a.04.04 0 00.035-.02.041.041 0 000-.04l-2.9-5.086a.108.108 0 010-.113l.293-.507 1.12-1.977c.024-.041.012-.062-.035-.062H9.2c-.059 0-.073-.026-.043-.077l1.434-2.505a.107.107 0 000-.114L9.225 1.774a.06.06 0 00-.053-.031zm6.29 8.02c.046 0 .058.02.034.06l-.832 1.465-2.613 4.585a.056.056 0 01-.05.029.058.058 0 01-.05-.029L8.498 9.841c-.02-.034-.01-.052.028-.054l.216-.012 6.722-.012z',
    gemini: 'M12 1C12.3 7.1 16.9 11.7 23 12C16.9 12.3 12.3 16.9 12 23C11.7 16.9 7.1 12.3 1 12C7.1 11.7 11.7 7.1 12 1Z',
  };
  const trigger = '[data-testid="model-selector-trigger"]';
  function syncMark(row, brand, slot) {
    const host = slot || row;
    const isBrTheme = row.ownerDocument?.documentElement?.getAttribute('data-ag-theme-id') === 'borealis';
    const mode = isBrTheme ? 'mono' : 'color';
    const old = host.querySelector('.ag-licy-brand-svg');
    if (brand && old?.getAttribute('data-mark') === brand && old.getAttribute('data-mode') === mode && (!row.matches(trigger) || old.getAttribute('data-ag-br-kit-svg') === '1')) return;
    old?.remove();
    row.removeAttribute('data-licy-mark');
    if (!marks[brand]) return;
    const svg = (tag, attrs) => {
      const el = row.ownerDocument.createElementNS(SVG_NS, tag);
      for (const k in attrs) el.setAttribute(k, attrs[k]);
      return el;
    };
    const icon = svg('svg', {viewBox:'0 0 24 24', 'data-mode':mode});
    let fill = isBrTheme ? 'currentColor' : ({deepseek:'#4D6BFE', glm:'#3859FF', qwen:'#615CED', gemini:'#4E8DF5', orch:'#6366F1'}[brand] || 'currentColor');
    if (brand === 'orch') icon.append(svg('circle', {cx:12,cy:12,r:8.5,fill:'none',stroke:isBrTheme?'currentColor':'#8B5CF6','stroke-width':1.6,'stroke-dasharray':'3.2 2.2'}));
    if (brand === 'kimi') icon.append(svg('path', {d:marks.dot,fill:isBrTheme?'currentColor':'#1783FF'}));
    if (brand === 'minimax' && !isBrTheme) {
      const id = 'mm-' + crypto.randomUUID();
      const grad = svg('linearGradient', {id});
      grad.append(svg('stop', {offset:0,'stop-color':'#E2167E'}), svg('stop', {offset:1,'stop-color':'#FE603C'}));
      icon.append(grad);
      fill = `url(#${id})`;
    }
    icon.append(svg('path', {d:marks[brand],fill,'fill-rule':'evenodd'}));
    icon.classList.add('ag-licy-brand-svg');
    // Both syncTriggerIcons and syncModelChevron skip kit SVGs.
    if (row.matches(trigger)) icon.setAttribute('data-ag-br-kit-svg', '1');
    icon.setAttribute('aria-hidden','true');
    icon.setAttribute('data-ag-owned','1');
    icon.setAttribute('data-mark',brand);
    row.setAttribute('data-licy-mark',brand);
    host.prepend(icon);
  }

  function ensureMpStyle(d) {
    if (!d || !d.head) return;
    let s = d.getElementById(MP_STYLE_ID);
    const css = [
      'html[data-ag-theme-id="borealis"]:not(#_):not(#_) [data-testid="model-selector-trigger"][data-licy-mark]>:is(.ag-br-mp-trig-icon,.ag-br-mp-chev){display:none!important}',
      '[data-licy-mark] .ag-pp-mini-keycap,[data-licy-mark] [data-testid="model-selector-icon"],[data-licy-mark] .ag-br-mp-trig-icon,[data-licy-mark] .ag-br-mp-icon{display:none!important}',
      '[data-licy-mark]>.ag-licy-brand-svg,.ag-br-mp-row[data-licy-mark] .ag-br-mp-row-left>.ag-licy-brand-svg{width:15px;height:15px;flex:none;pointer-events:none;color:currentColor;opacity:.78;transition:opacity .15s,color .15s}',
      '.ag-br-mp-row[aria-selected="true"][data-licy-mark] .ag-br-mp-row-left>.ag-licy-brand-svg,.ag-br-mp-row:hover[data-licy-mark] .ag-br-mp-row-left>.ag-licy-brand-svg,[data-testid="model-selector-trigger"][data-licy-mark]>.ag-licy-brand-svg{opacity:1}',
      '[data-licy-mark]:not([data-testid="model-selector-trigger"]):not(.ag-br-mp-row):not(.ag-br-completion-badge){position:relative}',
      '[data-licy-mark]:not([data-testid="model-selector-trigger"]):not(.ag-br-mp-row):not(.ag-br-completion-badge)>.ag-licy-brand-svg{position:absolute;inset-inline-start:8px;top:50%;transform:translateY(-50%);width:16px;height:16px;color:light-dark(#202124,#fafafa);opacity:1}',
      'html[data-ag-theme-id="borealis"] .ag-br-completion-badge{display:inline-flex!important;align-items:center!important;gap:6px!important;height:25px!important;padding:0 10px 0 9px!important;border-radius:999px!important;background:linear-gradient(180deg,color-mix(in srgb,var(--b-sf,#fff) 92%,#fff8ef) 0%,color-mix(in srgb,var(--b-hi,#f2e8dc) 58%,var(--b-sf,#fff)) 100%)!important;box-shadow:inset 0 0 0 1px color-mix(in srgb,#b96a34 18%,transparent),inset 0 1px 0 rgba(255,255,255,.72),0 1px 3px rgba(115,53,16,.07)!important;color:var(--b-i2,#5f4b3b)!important;transition:box-shadow .16s ease,transform .16s ease!important;}',
      'html[data-ag-theme-id="borealis"] .ag-br-completion-badge[data-licy-eff="1"]{padding-right:4px!important;}',
      'html[data-ag-theme-id="borealis"] .ag-br-completion-badge:hover{box-shadow:inset 0 0 0 1px color-mix(in srgb,#dc794f 34%,transparent),0 2px 6px rgba(115,53,16,.1)!important;}',
      '.ag-br-completion-badge[data-licy-mark] svg:not(.ag-licy-brand-svg),.ag-br-completion-badge[data-licy-mark] [data-licy-cb-ico]{display:none!important;}',
      '.ag-br-completion-badge>.ag-licy-brand-svg{width:13.5px;height:13.5px;flex:none;color:color-mix(in srgb,#b85d2e 78%,var(--b-i1,#3c2b1e));opacity:.95;}',
      '.ag-licy-cb-meta{display:inline-flex;align-items:center;gap:5px;line-height:1;}',
      '.ag-licy-cb-dur{font-variant-numeric:tabular-nums;color:var(--b-i3,#846f5c);font-weight:500;}',
      '.ag-licy-cb-sep{opacity:.45;}',
      '.ag-licy-cb-model{color:var(--b-i1,#3b2c20);font-weight:600;letter-spacing:-.01em;}',
      '.ag-licy-cb-eff{display:inline-flex;align-items:center;height:17px;padding:0 6px;border-radius:999px;font-size:10.5px;font-weight:600;color:#9e4e26;background:color-mix(in srgb,#e58c52 15%,transparent);box-shadow:inset 0 0 0 1px color-mix(in srgb,#c86a35 20%,transparent);}',
      '.ag-licy-mp-tabs{display:flex;flex-wrap:nowrap;align-items:center;gap:2px;margin:6px 8px 4px;padding:3px;border-radius:10px;background:color-mix(in srgb,var(--foreground,#000) 6%,transparent);}',
      '.ag-licy-mp-tab{flex:1 1 auto;appearance:none;border:none;background:transparent;color:var(--muted-foreground,#666);font-family:inherit;font-size:11px;font-weight:500;line-height:1.2;padding:4px 6px;border-radius:7px;cursor:pointer;white-space:nowrap;text-align:center;transition:background .14s,color .14s,box-shadow .14s;}',
      '.ag-licy-mp-tab:hover{color:var(--foreground,#111);background:color-mix(in srgb,var(--foreground,#000) 5%,transparent);}',
      '.ag-licy-mp-tab[data-active="1"]{background:color-mix(in srgb,var(--card,#fff) 88%,transparent);color:var(--primary,#7c3aed);font-weight:600;box-shadow:0 1px 3px rgba(15,23,42,.12);}',
      '.ag-br-mp-sheet-top{min-height:272px;}',
      '.ag-br-mp-sheet-top>.ag-licy-mp-tabs{position:sticky;top:0;z-index:3;margin:0 2px 6px;padding:3px;gap:2px;border-radius:99px;background:var(--ceid,var(--b-hi));box-shadow:inset 0 1px 2px rgba(96,64,38,.09),0 4px 10px -4px var(--b-sf);}',
      '.ag-br-mp-sheet-top>.ag-licy-mp-tabs .ag-licy-mp-tab{padding:5px 4px;border-radius:99px;font-size:11px;font-weight:540;color:var(--b-i2);transition:background .18s,color .18s,box-shadow .18s,transform .24s var(--b-sp,ease);}',
      '.ag-br-mp-sheet-top>.ag-licy-mp-tabs .ag-licy-mp-tab:hover{color:var(--b-i1);background:color-mix(in srgb,var(--b-sf,#fff) 55%,transparent);}',
      '.ag-br-mp-sheet-top>.ag-licy-mp-tabs .ag-licy-mp-tab:active{transform:scale(.96);}',
      '.ag-br-mp-sheet-top>.ag-licy-mp-tabs .ag-licy-mp-tab[data-active="1"],.ag-br-mp-portal .ag-br-mp-effort-seg[aria-pressed="true"]{background:linear-gradient(158deg,#F0A476 0%,#DC7648 62%,#C85F36 100%)!important;color:#FFFDF9!important;font-weight:630;box-shadow:inset 0 1.5px 1px rgba(255,249,240,.5),inset 0 -1.5px 2px rgba(132,48,18,.22),0 3px 9px -2px rgba(200,95,54,.36)!important;}',
      '.ag-br-mp-sheet-top[data-licy-mer-hide="1"]>.ag-br-mp-mercury{opacity:0!important;}',
      '.ag-br-mp-pool-head[data-licy-mp-hidden="1"],[data-licy-mp-hidden="1"]{display:none!important;}',
      '.ag-br-orb-slot{width:28px!important;height:28px!important;display:inline-flex!important;align-items:center!important;justify-content:center!important;}',
      '.ag-br-orb-slot[data-orb-wide="1"],.ag-br-orb-slot[data-orb-state="steer"]{width:42px!important;}',
      '.ag-br-orb-slot .ag-br-orb-canvas,.ag-br-orb-slot .ag-br-orb-scrim{display:none!important;opacity:0!important;}',
      '.ag-br-orb-slot .ag-br-orb-btn{width:100%!important;height:28px!important;border-radius:9px!important;background:linear-gradient(155deg,#F1A678 0%,#DD7749 58%,#C85F36 100%)!important;box-shadow:inset 0 1px 1px rgba(255,249,240,.56),inset 0 -1.5px 2px rgba(132,48,18,.24),0 2px 7px -2px rgba(200,95,54,.38)!important;transition:transform .22s var(--b-sp,ease),background .18s ease,box-shadow .18s ease!important;}',
      '.ag-br-orb-slot[data-orb-state="idle"] .ag-br-orb-btn,.ag-br-orb-slot[data-orb-state="voice"] .ag-br-orb-btn{background:linear-gradient(160deg,color-mix(in srgb,var(--b-sf,#fff) 92%,#f6efe5) 0%,var(--ceid,var(--b-hi,#ece3d6)) 100%)!important;box-shadow:inset 0 1px 1px rgba(255,255,255,.72),inset 0 -1px 1.5px rgba(110,80,52,.10),0 1px 4px -1px rgba(96,68,42,.15)!important;}',
      '.ag-br-orb-slot[data-orb-state="idle"] .ag-br-orb-g-arrow{opacity:.76!important;transform:translate(-50%,-50%) scale(.88)!important;}',
      '.ag-br-orb-slot[data-orb-state="idle"] .ag-br-orb-g-arrow path{stroke:var(--b-i3,#8a7b6c)!important;}',
      '.ag-br-orb-slot[data-orb-state="ready"] .ag-br-orb-g-arrow path,.ag-br-orb-slot[data-orb-state="steer"] .ag-br-orb-g-steer path{stroke:#FFFDF9!important;}',
      '.ag-br-orb-slot[data-orb-state="running"] .ag-br-orb-btn{background:linear-gradient(155deg,#D87448 0%,#B8522B 100%)!important;box-shadow:0 0 0 2.5px rgba(220,118,72,.22),inset 0 1px 1px rgba(255,246,236,.42),0 2px 7px -2px rgba(184,82,43,.34)!important;}',
      '.ag-br-orb-slot[data-orb-state="running"] .ag-br-orb-g-stop rect{fill:#FFFDF9!important;}',
      '.ag-br-orb-slot[data-orb-state="waiting"] .ag-br-orb-btn{background:linear-gradient(155deg,#F2B866 0%,#D4882A 100%)!important;}',
      '.ag-br-orb-slot .ag-br-orb-glyph,.ag-br-orb-slot .ag-br-orb-voice-bars{filter:none!important;}',
      '.ag-br-orb-slot[data-hovered="true"]:is([data-orb-state="ready"],[data-orb-state="steer"],[data-orb-state="running"],[data-orb-state="waiting"]) .ag-br-orb-btn{transform:translateY(-1px) scale(1.04)!important;box-shadow:inset 0 1px 1.5px rgba(255,250,242,.66),inset 0 -1.5px 2px rgba(132,48,18,.26),0 4px 10px -2px rgba(200,95,54,.44)!important;}',
      '.ag-br-orb-slot[data-pressed="true"] .ag-br-orb-btn{transform:scale(.93)!important;border-radius:9px!important;}',
      'html[data-ag-cs-style]:not([data-ag-br-rail="1"]) [data-ag-sb-more-item="1"],html[data-ag-cs-style]:not([data-ag-br-rail="1"]) [data-ag-sb-more-item="1"] :is(button,a,div){justify-content:flex-start!important;margin-left:0!important;text-align:left!important;}',
      'html[data-ag-cs-style]:not([data-ag-br-rail="1"]) [data-ag-sb-more-item="1"]{width:100%!important;padding-inline:0!important;}',
      'html[data-ag-cs-style]:not([data-ag-br-rail="1"]) :is(button,a)[data-ag-sb-more-item="1"]{padding-inline:10px!important;}',
      'html[data-ag-cs-style]:not([data-ag-br-rail="1"]) [data-ag-sb-more-item="1"]::before{display:none!important;}',
      'html[data-ag-theme-id="borealis"][data-ag-cs-style]{--ag-borealis-sans:var(--ag-prism-ui-font-resolved,var(--font-sans))!important;--b-fn:var(--ag-prism-ui-font-resolved,var(--font-sans))!important;--ag-borealis-mono:var(--ag-cs-mono-stack,var(--font-mono))!important;--b-mn:var(--ag-cs-mono-stack,var(--font-mono))!important;}',
      'html[data-ag-theme-id="borealis"] :is(body,[data-testid="conversation-view"],[data-testid="planner-response-text"],[data-testid="agent-response"],[data-testid="user-message"],[data-testid="agent-input-box"] :is([contenteditable="true"],textarea,input),p,li,blockquote,td,th,code,pre){font-weight:500;}',
      'html[data-ag-theme-id="borealis"] :is([data-testid="conversation-row-sidebar"],.ag-prism-part-conv-title,.ag-br-mp-row,.ag-prism-part-proj-btn){font-weight:560!important;}',
      'html[data-ag-theme-id="borealis"] :is(strong,b,h1,h2,h3,h4,[data-testid="conversation-row-sidebar"][data-selected="true"],.ag-br-mp-row[aria-selected="true"]){font-weight:680!important;}',
      'html[data-ag-theme-id="borealis"]:not(#_):not(#_):not(#_) [data-testid="agent-input-box"] [data-ag-br-chip-kind="image"]{height:auto!important;min-height:52px!important;padding:0!important;border-radius:10px!important;background:transparent!important;overflow:visible!important;}',
      'html:root[data-ag-cs-style] body :is(.agy-composer-footer,[data-testid="input-box-bottom-toolbar"],[data-testid="agent-input-box"]) [data-testid="permissions-selector-trigger"]{display:none!important;}',
      'img[alt="agy-meme · 表情"],img[src*="agy-meme/assets/sticker"]{max-width:136px!important;max-height:136px!important;width:auto!important;height:auto!important;object-fit:contain!important;border-radius:12px!important;}',
    ].join('');
    if (!s) {
      s = d.createElement('style');
      s.id = MP_STYLE_ID;
      s.setAttribute('data-ag-owned', '1');
      d.head.appendChild(s);
    }
    if (s.textContent !== css) s.textContent = css;
  }

  function syncBorealisPoolHeads(sheet, activeKey) {
    const key = activeKey || sheet.getAttribute('data-licy-active-tab') || 'official';
    const isOfficial = key === 'official';
    if (!isOfficial) {
      for (const ch of sheet.children) {
        if (ch.classList?.contains('ag-br-mp-pool-head')) ch.setAttribute('data-licy-mp-hidden', '1');
      }
    } else {
      let curHead = null, hasVis = false, firstVis = true;
      for (const ch of sheet.children) {
        if (ch.classList?.contains('ag-br-mp-pool-head')) {
          if (curHead) curHead.setAttribute('data-licy-mp-hidden', hasVis ? '0' : '1');
          curHead = ch; hasVis = false;
        } else if (ch.classList?.contains('ag-br-mp-row') && ch.getAttribute('data-licy-mp-hidden') !== '1') {
          hasVis = true;
        }
      }
      if (curHead) curHead.setAttribute('data-licy-mp-hidden', hasVis ? '0' : '1');
      for (const ch of sheet.children) {
        if (ch.classList?.contains('ag-br-mp-pool-head') && ch.getAttribute('data-licy-mp-hidden') !== '1') {
          ch.classList.toggle('is-spaced', !firstVis);
          firstVis = false;
        }
      }
    }
    const sel = sheet.querySelector('.ag-br-mp-row[aria-selected="true"]');
    const mer = sheet.querySelector('.ag-br-mp-mercury');
    if (sel && sel.getAttribute('data-licy-mp-hidden') !== '1') {
      sheet.removeAttribute('data-licy-mer-hide');
      if (mer) {
        mer.style.transform = `translate3d(0, ${sel.offsetTop || 0}px, 0)`;
        mer.style.height = `${sel.offsetHeight || 32}px`;
      }
    } else {
      sheet.setAttribute('data-licy-mer-hide', '1');
    }
  }

  function applyTabFilter(panel, activeKey) {
    panel.setAttribute('data-licy-active-tab', activeKey);
    const tabs = panel.querySelectorAll('.ag-licy-mp-tab');
    for (const tb of tabs) tb.setAttribute('data-active', tb.getAttribute('data-group') === activeKey ? '1' : '0');
    const items = panel.querySelectorAll('[data-licy-mp-group]');
    const isChat = panel.ownerDocument?.documentElement?.getAttribute('data-ag-prism-mode') === 'chat';
    for (const row of items) {
      if ((isChat || activeKey !== 'web') && row.getAttribute('data-licy-mp-group') === activeKey) row.removeAttribute('data-licy-mp-hidden');
      else row.setAttribute('data-licy-mp-hidden', '1');
    }
    if (panel.classList?.contains('ag-br-mp-sheet-top')) syncBorealisPoolHeads(panel, activeKey);
  }

  // Effort sync must compare the same visible name it writes, keeping the profile ID intact.
  function modelName(row, id) {
    const key = String(id).trim().toLowerCase();
    if (!key.includes('/')) return id;
    if (row.getAttribute('data-licy-raw-id') !== key) row.setAttribute('data-licy-raw-id', key);
    return DISPLAY_NAMES[key] || id.split('/')[1];
  }
  G.__agLicyModelName = modelName;

  function syncModel(row, isBr) {
    const nameEl = isBr ? row.querySelector('.ag-br-mp-row-name') : null;
    const target = nameEl || row;
    const walker = row.ownerDocument.createTreeWalker(target, 4);
    let node, raw = '';
    while ((node = walker.nextNode())) {
      const id = node.nodeValue.match(/[\w.-]+\/[\w.-]+/i)?.[0];
      if (!id) continue;
      raw = id.toLowerCase();
      node.nodeValue = node.nodeValue.replace(id, modelName(row, id));
      break;
    }
    const text = target.textContent;
    const prior = row.getAttribute('data-licy-raw-id')?.toLowerCase();
    if (!raw && prior?.includes('/') && text.includes(DISPLAY_NAMES[prior] || prior.split('/')[1])) raw = prior;
    if (!raw) row.removeAttribute('data-licy-raw-id');
    const {group, brand} = detectSourceAndBrand(raw || (row.matches(trigger) && /^(gpt[- ]|deepseek|minimax|glm-|kimi|qwen)/i.test(text.trim()) ? 'display/' + text : ''));
    const orch = !isBr && (/orchestrator/i.test(text) || row.matches('[data-testid="model-selector-orchestrator"]'));
    syncMark(row, orch ? 'orch' : brand, isBr ? row.querySelector('.ag-br-mp-row-left') : null);
    return group;
  }

  const CB_EFF_RE = /\s*\((Low|Medium|High|XHigh|Max|Extra|Ultra)\)\s*$/i;
  const CB_ROUTE_EFF_RE = /^([\w.-]+\/[\w.-]+)\s+(Low|Medium|High|XHigh|Max|Extra|Ultra)\s*$/i;
  const CB_DUR_RE = /^(\d+(?:\.\d+)?\s*(?:ms|s|m(?:\s*\d+s)?|\u79d2|\u5206(?:\s*\d+\u79d2)?))\s*[\u00b7\u2022]\s*(.+)$/i;
  const prettySlug = (s) => String(s || '').split('-').filter(Boolean).map((p) => (/^(?:gpt|glm|api|v\d|m\d)/i.test(p) ? p.toUpperCase() : p[0].toUpperCase() + p.slice(1))).join(' ');

  function syncCompletionBadge(badge) {
    const d = badge?.ownerDocument;
    if (!d || !badge) return;
    let meta = badge.querySelector?.('.ag-licy-cb-meta');
    if (meta && meta.getAttribute('data-licy-cb') === '1' && meta.querySelector?.('.ag-licy-cb-model')) return;
    const ch = Array.from(badge.children || []);
    if (!meta) {
      meta = ch.find((n) => n?.tagName && n.tagName.toUpperCase() !== 'SVG' && String(n.textContent || '').trim());
    }
    let raw = String((meta || badge).textContent || '').trim();
    if (!raw) return;
    const dm = raw.match(CB_DUR_RE);
    const dur = dm ? dm[1].trim() : '';
    const rest = (dm ? dm[2] : raw).trim();
    if (!rest || /^(?:\d|\u5df2\u5b8c\u6210|done|completed)/i.test(rest)) {
      if (badge.hasAttribute('data-licy-mark')) syncMark(badge, '');
      badge.removeAttribute('data-licy-eff');
      return;
    }
    let base = rest, eff = '';
    const em = rest.match(CB_EFF_RE);
    if (em) { eff = em[1]; base = rest.slice(0, em.index).trim(); }
    else { const rm = rest.match(CB_ROUTE_EFF_RE); if (rm) { base = rm[1]; eff = rm[2]; } }
    if (!base) return;
    if (!meta) {
      for (const n of Array.from(badge.childNodes || [])) if (n.nodeType === 3) n.remove?.();
      meta = d.createElement('span');
      badge.appendChild(meta);
    }
    const slash = base.includes('/'), key = base.toLowerCase();
    const label = slash ? (DISPLAY_NAMES[key] || prettySlug(base.split('/')[1] || base)) : base;
    if (slash) badge.setAttribute('data-licy-raw-id', key); else badge.removeAttribute('data-licy-raw-id');
    const { brand } = detectSourceAndBrand(slash ? base : (/^(gpt[- ]|deepseek|minimax|glm-|kimi|qwen)/i.test(base) ? 'display/' + base : ''));
    const mkId = /orchestrator/i.test(base) ? 'orch' : brand;
    for (const n of ch) {
      if (n !== meta && n.tagName?.toUpperCase() !== 'SVG' && !n.classList?.contains('ag-licy-brand-svg') && !String(n.textContent || '').trim()) {
        if (mkId) n.setAttribute('data-licy-cb-ico', '1'); else n.removeAttribute('data-licy-cb-ico');
      }
    }
    syncMark(badge, mkId);
    const mk = (c, t) => { const s = d.createElement('span'); s.className = c; s.textContent = t; return s; };
    const kids = dur ? [mk('ag-licy-cb-dur', dur), mk('ag-licy-cb-sep', '\u00b7')] : [];
    kids.push(mk('ag-licy-cb-model', label));
    if (eff) { kids.push(mk('ag-licy-cb-eff', /^xhigh$/i.test(eff) ? 'XHigh' : eff[0].toUpperCase() + eff.slice(1).toLowerCase())); badge.setAttribute('data-licy-eff', '1'); }
    else badge.removeAttribute('data-licy-eff');
    meta.classList?.add('ag-licy-cb-meta');
    meta.setAttribute('data-licy-cb', '1');
    if (typeof meta.replaceChildren === 'function') meta.replaceChildren(...kids);
    else { meta.textContent = ''; for (const k of kids) meta.appendChild(k); }
  }

  function enhanceModelPanel(panel) {
    const d = panel?.ownerDocument;
    if (!d) return;
    ensureMpStyle(d);
    const isBr = panel.classList?.contains('ag-br-mp-sheet-top');
    const items = Array.from(panel.querySelectorAll(isBr
      ? '.ag-br-mp-row'
      : '[data-testid="model-selector-item"],[data-testid="model-selector-effort-group-row"],[data-testid="model-selector-orchestrator"]'));
    if (!items.length) return;

    const isChat = d.documentElement?.getAttribute('data-ag-prism-mode') === 'chat';
    const presentGroups = new Set();
    let selectedGroup = '', hasWeb = false;
    for (const row of items) {
      const group = syncModel(row, isBr);
      row.setAttribute('data-licy-mp-group', group);
      if (group === 'web') {
        hasWeb = true;
        if (!isChat) { row.setAttribute('data-licy-mp-hidden', '1'); continue; }
      }
      presentGroups.add(group);
      if (!selectedGroup && (row.getAttribute('data-ces-model-selected') === 'true' || row.getAttribute('aria-selected') === 'true' || row.getAttribute('data-selected') === 'true')) {
        selectedGroup = group;
      }
    }

    if (isBr && !panel.hasAttribute('data-licy-br-bound')) {
      panel.setAttribute('data-licy-br-bound', '1');
      panel.addEventListener('click', (ev) => {
        if (ev.target?.closest?.('.ag-br-mp-row')) requestAnimationFrame(() => requestAnimationFrame(() => syncBorealisPoolHeads(panel)));
      });
    }
    let tabBar = panel.querySelector('.ag-licy-mp-tabs');
    if (isChat && hasWeb) {
      tabBar?.remove();
      applyTabFilter(panel, 'web');
      if (isBr) requestAnimationFrame(() => syncBorealisPoolHeads(panel, 'web'));
      return;
    }

    const orderedGroups = GROUPS.filter((g) => presentGroups.has(g.key));
    if (orderedGroups.length <= 1) {
      tabBar?.remove();
      applyTabFilter(panel, orderedGroups[0]?.key || '');
      return;
    }
    const sig = 'v3:' + orderedGroups.map((g) => `${g.key}:${g.label}`).join(',');
    if (!tabBar || tabBar.getAttribute('data-sig') !== sig) {
      if (tabBar) tabBar.remove();
      tabBar = d.createElement('div');
      tabBar.className = 'ag-licy-mp-tabs';
      tabBar.setAttribute('data-ag-owned', '1');
      tabBar.setAttribute('data-sig', sig);
      for (const g of orderedGroups) {
        const btn = d.createElement('button');
        btn.type = 'button';
        btn.className = 'ag-licy-mp-tab';
        btn.setAttribute('data-group', g.key);
        btn.textContent = g.label;
        btn.addEventListener('pointerdown', (ev) => { ev.preventDefault(); ev.stopPropagation(); });
        btn.addEventListener('mousedown', (ev) => { ev.preventDefault(); ev.stopPropagation(); });
        btn.addEventListener('click', (ev) => { ev.preventDefault(); ev.stopPropagation(); applyTabFilter(panel, g.key); });
        tabBar.appendChild(btn);
      }
      panel.insertBefore(tabBar, panel.firstChild);
    }

    const cur = panel.getAttribute('data-licy-active-tab');
    const targetTab = (cur && presentGroups.has(cur)) ? cur : (selectedGroup && presentGroups.has(selectedGroup) ? selectedGroup : orderedGroups[0].key);
    applyTabFilter(panel, targetTab);
    if (isBr) requestAnimationFrame(() => syncBorealisPoolHeads(panel));
  }

  if (typeof document !== 'undefined' && document) {
    ensureMpStyle(document);
    G.__agLicyEnhanceModelPanel = enhanceModelPanel;
    try { G.__agLicyMpObserver?.disconnect?.(); } catch {}
    let mpTimer = 0;
    const syncPulseQuota = () => {
      const rootEl = document.documentElement;
      const isBrTheme = rootEl?.getAttribute('data-ag-theme-id') === 'borealis';
      const isChat = rootEl?.getAttribute('data-ag-prism-mode') === 'chat';
      for (const h of document.querySelectorAll('#ag-prism-pulse-bar,[data-ag-prism-pulse-bar]')) {
        const sr = h.shadowRoot;
        if (!sr) continue;
        let st = sr.getElementById('ag-licy-br-quota-style');
        if (!isBrTheme && !isChat) { st?.remove(); continue; }
        const qCss = isChat
          ? '.bar{gap:0!important}.bar>:is([data-card="five"],[data-card="week"],[data-card="cache"],.dot){display:none!important}.bar>[data-card="context"]{margin-left:0!important}.bar>[data-card="context"]::before{display:none!important}'
          : '.bar{gap:2px!important}:host .bar[data-br-managed="1"]>.chip:is([data-card="five"],[data-card="week"],[data-card="cache"]):not([hidden]),:host([data-t]) .bar[data-br-managed="1"]>.chip:is([data-card="five"],[data-card="week"],[data-card="cache"]):not([hidden]){display:inline-flex!important;align-items:center!important;gap:4px!important;max-width:168px!important;height:28px!important;padding:0 8px!important;margin-left:0!important;border:0!important;border-radius:999px!important;box-shadow:none!important;opacity:1!important;pointer-events:auto!important;transform:none!important;font-size:12px!important;font-weight:560!important;font-variant-numeric:tabular-nums!important;color:var(--ch,#6b5d50)!important;background:transparent!important;transition:background-color .16s ease,color .16s ease!important}:host .bar[data-br-managed="1"]>.chip:is([data-card="five"],[data-card="week"],[data-card="cache"]):not([hidden]):hover{background:var(--hv,rgba(90,70,50,.08))!important;color:var(--f,#2c221a)!important}';
        if (!st) {
          st = document.createElement('style');
          st.id = 'ag-licy-br-quota-style';
          st.setAttribute('data-ag-owned', '1');
        }
        if (st.textContent !== qCss) st.textContent = qCss;
        if (sr.lastChild !== st) sr.appendChild(st);
      }
    };
    const scan = () => {
      mpTimer = 0;
      const panels = document.querySelectorAll('[data-testid="model-selector-panel"],.ag-br-mp-sheet-top');
      for (const p of panels) G.__agLicyEnhanceModelPanel?.(p);
      for (const button of document.querySelectorAll(trigger)) syncModel(button, false);
      for (const badge of document.querySelectorAll('.ag-br-completion-badge')) syncCompletionBadge(badge);
      syncPulseQuota();
      // Hide 3rd-party models inside Orchestrator submenu immediately (even before app restart)
      const subs = document.querySelectorAll('[data-ag-cs-model-submenu],[data-ag-cs-orch-l2],[data-ag-cs-orch-l3],.ag-br-orch-subcard');
      for (const sub of subs) {
        const rows = sub.querySelectorAll('[role="menuitem"],[role="option"],button');
        for (const r of rows) {
          if (/\//.test(r.textContent || '')) r.setAttribute('data-licy-mp-hidden', '1');
        }
      }
    };
    const sched = () => { if (!mpTimer) mpTimer = setTimeout(scan, 40); };
    const MO = typeof MutationObserver !== 'undefined' ? MutationObserver : null;
    if (MO && document.body) {
      const obs = new MO((muts) => {
        for (const m of muts) {
          if (m.type === 'attributes') { sched(); continue; }
          const targets = trigger + ',.ag-br-completion-badge,#ag-prism-pulse-bar,[data-ag-prism-pulse-bar],[data-testid="model-selector-panel"],.ag-br-mp-portal,.ag-br-mp-sheet-top,.ag-br-orch-subcard,[data-ag-cs-model-submenu],[data-ag-cs-orch-l2],[data-ag-cs-orch-l3]';
          const el = m.target.nodeType === 1 ? m.target : m.target.parentElement;
          const button = el?.closest(trigger);
          if (button) {
            syncModel(button, false);
            continue;
          }
          const badge = el?.closest('.ag-br-completion-badge');
          if (badge) {
            syncCompletionBadge(badge);
            continue;
          }
          if (el?.closest(targets) || Array.from(m.addedNodes).some(n => n.matches?.(targets) || n.querySelector?.(targets))) {
            sched();
          }
        }
      });
      obs.observe(document.body, { childList: true, characterData: true, subtree: true });
      if (document.documentElement) obs.observe(document.documentElement, { attributes: true, attributeFilter: ['data-ag-prism-mode', 'data-ag-theme-id'] });
      G.__agLicyMpObserver = obs;
    }
    sched();
  }
})(typeof globalThis !== 'undefined' ? globalThis : typeof window !== 'undefined' ? window : null);
