'use strict';

const el = id => document.getElementById(id);
const storageKey = 'es-beckham-law.language';
const stateKey = 'es-beckham-law.state.v1';
const language = el('language');
const dialog = document.querySelector('dialog');
const toast = el('toast');
const toastText = el('toastText');
const undoBtn = el('undoBtn');

const DEFAULT_STATE = Object.freeze({
  schemaVersion: 1,
  grossSalary: 90000,
  foreignPassive: 0,
  region: 'madrid',
  hasChild: false,
  ssExempt: false,
  inspectGross: 90000
});

let state = loadState();
let lastUndoSnapshot = null;
let toastTimer = 0;

function showToast(message, options = {}) {
  if (!toast || !toastText) return;
  const durationMs = options.durationMs ?? 1800;
  clearTimeout(toastTimer);
  toastText.textContent = String(message ?? '');
  if (options.canUndo && undoBtn) {
    undoBtn.hidden = false;
    toast.classList.add('has-action');
  } else if (undoBtn) {
    undoBtn.hidden = true;
    toast.classList.remove('has-action');
  }
  if (typeof toast.showPopover === 'function') {
    try { if (toast.matches(':popover-open')) toast.hidePopover(); } catch {}
    try { toast.showPopover(); } catch {}
  }
  toast.classList.add('show');
  toastTimer = setTimeout(() => {
    toast.classList.remove('show', 'has-action');
    if (undoBtn) undoBtn.hidden = true;
    if (typeof toast.hidePopover === 'function') {
      try { if (toast.matches(':popover-open')) toast.hidePopover(); } catch {}
    }
  }, durationMs);
}

function loadState() {
  try {
    const raw = localStorage.getItem(stateKey);
    if (!raw) return normalizeConfig(DEFAULT_STATE);
    const parsed = JSON.parse(raw);
    if (!parsed || typeof parsed !== 'object') return normalizeConfig(DEFAULT_STATE);
    return normalizeConfig(parsed);
  } catch {
    return normalizeConfig(DEFAULT_STATE);
  }
}

function saveState() {
  try {
    localStorage.setItem(stateKey, JSON.stringify({ ...state, schemaVersion: 1 }));
  } catch {
    // Ignore storage quota or private mode restrictions cleanly.
  }
}

let choice = matchLanguage(new URLSearchParams(location.search).get('lang'));
try { choice ||= matchLanguage(localStorage.getItem(storageKey)); } catch {}
el('version').textContent = RELEASE;
language.add(new Option('', 'auto'));
for (const [code, text] of Object.entries(messages)) language.add(new Option(text.name, code));

function currentLang() {
  return choice || detectLanguage(navigator.languages, navigator.language);
}

function formatEur(amount) {
  return '€' + Math.round(amount).toLocaleString('en-US');
}

function formatSignedEur(amount) {
  const rounded = Math.round(amount);
  if (rounded > 0) return '+€' + rounded.toLocaleString('en-US');
  if (rounded < 0) return '−€' + Math.abs(rounded).toLocaleString('en-US');
  return '€0';
}

function translate() {
  const code = currentLang();
  const t = messages[code];
  document.documentElement.lang = code;
  document.documentElement.dir = 'ltr';
  document.title = t.appTitle;
  el('appTitle').textContent = t.appTitle;
  language.options[0].textContent = t.auto;
  language.value = choice || 'auto';
  for (const id of ['language', 'help', 'close']) {
    const node = el(id);
    if (node) node.setAttribute('aria-label', t[id]);
  }
  for (const node of document.querySelectorAll('[data-text]')) {
    const key = node.dataset.text;
    if (Object.hasOwn(t, key)) node.textContent = t[key];
  }
  const fb = el('feedback');
  if (fb) {
    const ver = typeof RELEASE === 'string' ? RELEASE : '';
    const params = new URLSearchParams({ app: 'es-beckham-law', v: ver, lang: code });
    fb.setAttribute('href', 'https://peterkuo.github.io/webApps/feedback/?' + params.toString());
  }
  render();
}

language.onchange = () => {
  choice = matchLanguage(language.value);
  try {
    if (choice) localStorage.setItem(storageKey, choice);
    else localStorage.removeItem(storageKey);
  } catch {}
  if (location.protocol !== 'file:') {
    const url = new URL(location.href);
    url.searchParams.delete('lang');
    history.replaceState(null, '', url);
  }
  translate();
};

window.addEventListener('languagechange', () => { if (!choice) translate(); });
el('help').onclick = () => dialog.showModal();

function svgEl(tag, attrs = {}, text = '') {
  const node = document.createElementNS('http://www.w3.org/2000/svg', tag);
  for (const [k, v] of Object.entries(attrs)) node.setAttribute(k, String(v));
  if (text) node.textContent = text;
  return node;
}

function renderChart(result) {
  const svg = el('taxSvg');
  if (!svg) return;
  const W = 640;
  const H = 246;
  const pad = { top: 28, right: 20, bottom: 28, left: 56 };
  const plotW = W - pad.left - pad.right;
  const plotH = H - pad.top - pad.bottom;

  const { chartMin, chartMax, points, breakEvenGross, inspected } = result;
  const maxTax = Math.max(
    10000,
    ...points.map(p => Math.max(p.beckhamTax, p.irpfTax))
  );
  const yCeiling = Math.ceil(maxTax / 10000) * 10000;

  const xOf = g => pad.left + ((Math.min(chartMax, Math.max(chartMin, g)) - chartMin) / (chartMax - chartMin)) * plotW;
  const yOf = t => pad.top + (1 - Math.min(yCeiling, Math.max(0, t)) / yCeiling) * plotH;

  const nodes = [];

  // Horizontal gridlines (4 steps)
  for (let i = 0; i <= 4; i++) {
    const val = (yCeiling / 4) * i;
    const y = yOf(val);
    nodes.push(svgEl('line', {
      x1: pad.left, y1: y, x2: W - pad.right, y2: y,
      stroke: '#e2e0d5', 'stroke-width': 1
    }));
    const label = val >= 1000 ? '€' + Math.round(val / 1000) + 'k' : '€0';
    nodes.push(svgEl('text', {
      x: pad.left - 8, y: y + 4,
      'text-anchor': 'end', fill: '#5b665e', 'font-size': 11
    }, label));
  }

  // X-axis ticks
  const xTicks = chartMax > 200000
    ? [50000, 200000, 400000, 600000, 750000]
    : [25000, 60000, 100000, 150000, 200000];
  for (const val of xTicks) {
    const x = xOf(val);
    nodes.push(svgEl('text', {
      x, y: H - 8, 'text-anchor': 'middle', fill: '#5b665e', 'font-size': 11
    }, '€' + Math.round(val / 1000) + 'k'));
  }

  // €600k Beckham tier threshold line when chart zooms out
  if (chartMax > 600000) {
    const x600 = xOf(600000);
    nodes.push(svgEl('line', {
      x1: x600, y1: pad.top, x2: x600, y2: H - pad.bottom,
      stroke: '#c6c3b6', 'stroke-width': 1, 'stroke-dasharray': '3 3'
    }));
    nodes.push(svgEl('text', {
      x: x600 - 4, y: 16, 'text-anchor': 'end', fill: '#5b665e', 'font-size': 10.5
    }, '€600k (47%)'));
  }

  // Standard IRPF curve
  const irpfPts = points.map(p => `${xOf(p.gross).toFixed(1)},${yOf(p.irpfTax).toFixed(1)}`).join(' ');
  nodes.push(svgEl('polyline', {
    fill: 'none', stroke: '#8a5a2b', 'stroke-width': 2.4,
    'stroke-linejoin': 'round', points: irpfPts
  }));

  // Beckham Law line
  const beckPts = points.map(p => `${xOf(p.gross).toFixed(1)},${yOf(p.beckhamTax).toFixed(1)}`).join(' ');
  nodes.push(svgEl('polyline', {
    fill: 'none', stroke: '#2f5746', 'stroke-width': 2.6,
    'stroke-linejoin': 'round', points: beckPts
  }));

  // Break-even vertical marker & dot
  if (breakEvenGross !== null && breakEvenGross >= chartMin && breakEvenGross <= chartMax) {
    const bx = xOf(breakEvenGross);
    const beEval = evaluateRegime(breakEvenGross, state);
    const by = yOf(beEval.beckhamTax);
    nodes.push(svgEl('line', {
      x1: bx, y1: pad.top, x2: bx, y2: H - pad.bottom,
      stroke: '#d9a441', 'stroke-width': 1.4, 'stroke-dasharray': '4 3'
    }));
    nodes.push(svgEl('circle', {
      cx: bx, cy: by, r: 5,
      fill: '#d9a441', stroke: '#8a5a2b', 'stroke-width': 1.6
    }));
    nodes.push(svgEl('text', {
      x: Math.min(W - pad.right - 2, Math.max(pad.left + 32, bx)), y: 16,
      'text-anchor': 'middle', fill: '#9a5b13', 'font-size': 11, 'font-weight': 700
    }, '€' + (breakEvenGross / 1000).toFixed(1) + 'k'));
  }

  // Inspected point crosshair + dots
  const ix = xOf(inspected.gross);
  nodes.push(svgEl('line', {
    x1: ix, y1: pad.top, x2: ix, y2: H - pad.bottom,
    stroke: '#252f28', 'stroke-width': 1, 'stroke-opacity': 0.35
  }));
  nodes.push(svgEl('circle', {
    cx: ix, cy: yOf(inspected.irpfTax), r: 5,
    fill: '#fffef9', stroke: '#8a5a2b', 'stroke-width': 2.2
  }));
  nodes.push(svgEl('circle', {
    cx: ix, cy: yOf(inspected.beckhamTax), r: 5.5,
    fill: '#fffef9', stroke: '#2f5746', 'stroke-width': 2.5
  }));

  svg.replaceChildren(...nodes);
}

function formatBreakEven(breakEvenGross, t) {
  if (breakEvenGross === 0) return t.breakEvenAlways;
  if (breakEvenGross === null) return t.breakEvenNever;
  return formatEur(breakEvenGross);
}

function render() {
  const code = currentLang();
  const t = messages[code];
  const result = computeComparison(state);
  state = result.config;
  const { current, inspected, breakEvenGross, status, chartMin, chartMax } = result;

  // Hero card
  const pill = el('statusPill');
  const statusMap = {
    beckham: t.statusBeckham,
    even: t.statusEven,
    irpf: t.statusIrpf
  };
  const labelMap = {
    beckham: t.heroLabelBeckham,
    even: t.heroLabelEven,
    irpf: t.heroLabelIrpf
  };
  pill.dataset.status = status;
  pill.textContent = statusMap[status];
  el('heroLabel').textContent = labelMap[status];

  const absDiff = Math.abs(current.annualDiff);
  el('annualDiffValue').textContent = status === 'beckham'
    ? '+€' + Math.round(absDiff).toLocaleString('en-US')
    : status === 'irpf'
      ? '−€' + Math.round(absDiff).toLocaleString('en-US')
      : formatSignedEur(current.annualDiff);

  const effDiff = Math.abs(current.irpfEffRate - current.beckhamEffRate).toFixed(1);
  if (status === 'beckham') {
    el('diffSubLabel').textContent = t.subPctSave.replace('{pct}', effDiff);
  } else if (status === 'irpf') {
    el('diffSubLabel').textContent = t.subPctLose.replace('{pct}', effDiff);
  } else {
    el('diffSubLabel').textContent = t.subPctEven;
  }

  el('sixYearValue').textContent = formatSignedEur(current.sixYearDiff);
  el('breakEvenValue').textContent = formatBreakEven(breakEvenGross, t);

  // Segmented controls
  for (const btn of document.querySelectorAll('[data-region-opt]')) {
    btn.setAttribute('aria-pressed', String(btn.dataset.regionOpt === state.region));
  }
  for (const btn of document.querySelectorAll('[data-child]')) {
    btn.setAttribute('aria-pressed', String((btn.dataset.child === 'true') === state.hasChild));
  }
  for (const btn of document.querySelectorAll('[data-ss-exempt]')) {
    btn.setAttribute('aria-pressed', String((btn.dataset.ssExempt === 'true') === state.ssExempt));
  }

  // Inputs sync
  const salaryInput = el('salary');
  if (document.activeElement !== salaryInput) salaryInput.value = String(state.grossSalary);
  el('salaryRange').value = String(Math.min(300000, state.grossSalary));

  const passiveInput = el('passive');
  if (document.activeElement !== passiveInput) passiveInput.value = String(state.foreignPassive);

  // Inspect bar & breakdown
  const inspectSlider = el('inspectGross');
  inspectSlider.min = String(chartMin);
  inspectSlider.max = String(chartMax);
  inspectSlider.step = chartMax > 200000 ? '5000' : '1000';
  inspectSlider.value = String(state.inspectGross);
  el('inspectVal').textContent = formatEur(inspected.gross);

  el('bdBeckhamTax').textContent = `${formatEur(inspected.beckhamTax)} (${inspected.beckhamEffRate.toFixed(1)}%)`;
  el('bdIrpfTax').textContent = `${formatEur(inspected.irpfTax)} (${inspected.irpfEffRate.toFixed(1)}%)`;
  el('bdBeckhamNet').textContent = formatEur(inspected.beckhamNet);
  el('bdIrpfNet').textContent = formatEur(inspected.irpfNet);

  renderChart(result);
}

// Event wiring
for (const btn of document.querySelectorAll('[data-region-opt]')) {
  btn.onclick = () => {
    state = normalizeConfig({ ...state, region: btn.dataset.regionOpt });
    saveState();
    render();
  };
}

for (const btn of document.querySelectorAll('[data-child]')) {
  btn.onclick = () => {
    state = normalizeConfig({ ...state, hasChild: btn.dataset.child === 'true' });
    saveState();
    render();
  };
}

for (const btn of document.querySelectorAll('[data-ss-exempt]')) {
  btn.onclick = () => {
    state = normalizeConfig({ ...state, ssExempt: btn.dataset.ssExempt === 'true' });
    saveState();
    render();
  };
}

function updateSalary(next) {
  const normalized = normalizeConfig({ ...state, grossSalary: next, inspectGross: next });
  state = normalized;
  saveState();
  render();
}

el('salaryDown').onclick = () => updateSalary(state.grossSalary - 5000);
el('salaryUp').onclick = () => updateSalary(state.grossSalary + 5000);
el('salary').oninput = () => {
  const v = Number(el('salary').value);
  if (Number.isFinite(v) && v >= 15000) updateSalary(v);
};
el('salary').onblur = () => { el('salary').value = String(state.grossSalary); };
el('salaryRange').oninput = () => updateSalary(Number(el('salaryRange').value));

function updatePassive(next) {
  state = normalizeConfig({ ...state, foreignPassive: next });
  saveState();
  render();
}

el('passiveDown').onclick = () => updatePassive(Math.max(0, state.foreignPassive - 2000));
el('passiveUp').onclick = () => updatePassive(state.foreignPassive + 2000);
el('passive').oninput = () => {
  const v = Number(el('passive').value);
  if (Number.isFinite(v) && v >= 0) updatePassive(v);
};
el('passive').onblur = () => { el('passive').value = String(state.foreignPassive); };

el('inspectGross').oninput = () => {
  state = normalizeConfig({ ...state, inspectGross: Number(el('inspectGross').value) });
  saveState();
  render();
};

function scrubSvg(clientX) {
  const svg = el('taxSvg');
  if (!svg) return;
  const rect = svg.getBoundingClientRect();
  if (!rect.width) return;
  const chartMin = 25000;
  const chartMax = state.grossSalary > 200000 ? 750000 : 200000;
  const svgX = ((clientX - rect.left) / rect.width) * 640;
  const ratio = Math.max(0, Math.min(1, (svgX - 56) / (640 - 56 - 20)));
  const step = chartMax > 200000 ? 5000 : 1000;
  const raw = chartMin + ratio * (chartMax - chartMin);
  const snapped = Math.round(raw / step) * step;
  state = normalizeConfig({ ...state, inspectGross: snapped });
  saveState();
  render();
}

el('taxSvg').addEventListener('pointerdown', e => {
  scrubSvg(e.clientX);
});

function buildSummaryText() {
  const code = currentLang();
  const t = messages[code];
  const res = computeComparison(state);
  const regMap = {
    madrid: t.regionMadrid,
    catalunya: t.regionCatalunya,
    general: t.regionGeneral
  };
  return t.summaryTemplate
    .replace('{region}', regMap[state.region])
    .replace('{gross}', formatEur(res.current.gross))
    .replace('{passive}', formatEur(res.current.foreignPassive))
    .replace('{bTax}', formatEur(res.current.beckhamTax))
    .replace('{iTax}', formatEur(res.current.irpfTax))
    .replace('{diff}', formatSignedEur(res.current.annualDiff))
    .replace('{sixYr}', formatSignedEur(res.current.sixYearDiff))
    .replace('{be}', formatBreakEven(res.breakEvenGross, t));
}

async function copyTextFallback(text, t) {
  try {
    if (navigator.clipboard && typeof navigator.clipboard.writeText === 'function') {
      await navigator.clipboard.writeText(text);
      showToast(t.copied);
    } else {
      showToast(t.copyFallback);
    }
  } catch {
    showToast(t.copyFallback);
  }
}

el('shareBtn').onclick = async () => {
  const t = messages[currentLang()];
  const text = buildSummaryText();
  if (typeof navigator.share === 'function') {
    try {
      await navigator.share({ title: t.shareTitle, text });
      showToast(t.shared);
      return;
    } catch (err) {
      if (err && err.name === 'AbortError') return;
    }
  }
  await copyTextFallback(text, t);
};

el('copySummary').onclick = async () => {
  await copyTextFallback(buildSummaryText(), messages[currentLang()]);
};

el('resetBtn').onclick = () => {
  lastUndoSnapshot = { ...state };
  state = normalizeConfig(DEFAULT_STATE);
  saveState();
  render();
  showToast(messages[currentLang()].resetDone, { durationMs: 4200, canUndo: true });
};

undoBtn.onclick = () => {
  if (!lastUndoSnapshot) return;
  state = normalizeConfig(lastUndoSnapshot);
  lastUndoSnapshot = null;
  saveState();
  render();
  clearTimeout(toastTimer);
  toast.classList.remove('show', 'has-action');
  undoBtn.hidden = true;
  if (typeof toast.hidePopover === 'function') {
    try { if (toast.matches(':popover-open')) toast.hidePopover(); } catch {}
  }
};

// Global keyboard shortcut '?' to open Help when not typing in an input
document.addEventListener('keydown', event => {
  if (event.key === '?' && !event.ctrlKey && !event.metaKey && !event.altKey) {
    const tag = document.activeElement?.tagName;
    if (tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT') return;
    if (!dialog.open) {
      event.preventDefault();
      dialog.showModal();
    }
  }
});

// Global error boundary fallback
window.addEventListener('error', () => {
  showToast('Unexpected error. Use Reset if display looks wrong.', { durationMs: 3000 });
});
window.addEventListener('unhandledrejection', () => {
  showToast('Unexpected error. Use Reset if display looks wrong.', { durationMs: 3000 });
});

translate();

;(() => {
  const b = typeof document !== 'undefined' && document.getElementById('helpShareApp');
  if (!b || b.dataset.boundShareApp) return;
  b.dataset.boundShareApp = '1';
  b.addEventListener('click', async () => {
    const u = (location.protocol === 'http:' || location.protocol === 'https:') ? (location.origin + location.pathname) : location.href;
    const title = document.title || '';
    try {
      if (navigator.share) { await navigator.share({ title, url: u }); return; }
    } catch (e) { if (e && e.name === 'AbortError') return; }
    try { await navigator.clipboard.writeText(u); } catch { window.prompt('URL', u); }
  });
})();
