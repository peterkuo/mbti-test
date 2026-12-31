'use strict';

const el = id => document.getElementById(id);
const STORAGE_LANG = 'mbti-test.language';
const STORAGE_DATA = 'mbti-test.data.v1';
const BETA_LABEL = 'Beta';
const SVG_NS = 'http://www.w3.org/2000/svg';

const language = el('language');
const dialog = document.querySelector('dialog');
const toast = el('toast');
let toastTimer = 0;
let autoAdvanceTimer = 0;
let resetConfirmTimer = 0;
let clearConfirmTimer = 0;
let resetArmed = false;
let clearArmed = false;

function showToast(message, durationMs = 1800) {
  if (!toast) return;
  clearTimeout(toastTimer);
  toast.textContent = String(message ?? '');
  if (typeof toast.showPopover === 'function') {
    try { if (toast.matches(':popover-open')) toast.hidePopover(); } catch {}
    try { toast.showPopover(); } catch {}
  }
  toast.classList.add('show');
  toastTimer = setTimeout(() => {
    toast.classList.remove('show');
    if (typeof toast.hidePopover === 'function') {
      try { if (toast.matches(':popover-open')) toast.hidePopover(); } catch {}
    }
  }, durationMs);
}

let choice = matchLanguage(new URLSearchParams(location.search).get('lang'));
try { choice ||= matchLanguage(localStorage.getItem(STORAGE_LANG)); } catch {}

// App state persisted strictly on-device.
const state = {
  lang: 'en',
  activeTab: 'profile',
  profileSource: 'sample', // 'sample' | 'saved' | 'shared'
  profileType: 'INTJ',
  profileAxes: [...MBTI_TYPES.INTJ.axes],
  profileFunctions: baselineFunctionsForType('INTJ', MBTI_TYPES.INTJ.axes),
  profileNeutralAxes: [],
  selectedFn: 'Ni',
  overlayType: '',
  testMode: 'focus', // 'focus' | 'batch'
  focusIndex: 0,
  batchPage: 0,
  answers: Array(MBTI_QUESTIONS.length).fill(0),
  pairA: 'INTJ',
  pairB: 'ENFP',
  dirFilter: 'ALL',
  history: []
};

function isQuizInProgress() {
  return state.activeTab === 'test' && state.answers.some(v => v >= 1 && v <= 5);
}

function uiLang() {
  return state.lang === 'zh-TW' ? 'zh-TW' : 'en';
}

function u() {
  return MBTI_UI[uiLang()];
}

function typeMeta(code) {
  const meta = MBTI_TYPES[code] || MBTI_TYPES.INTJ;
  return { ...meta, local: meta[uiLang()] || meta.en };
}

function fnMeta(code) {
  const meta = COGNITIVE_FUNCTIONS[code] || COGNITIVE_FUNCTIONS.Ni;
  return { ...meta, local: meta[uiLang()] || meta.en };
}

function slotOf(typeCode, fnCode) {
  const stack = (MBTI_TYPES[typeCode] || MBTI_TYPES.INTJ).stack;
  const idx = stack.indexOf(fnCode);
  if (idx === 0) return 'dom';
  if (idx === 1) return 'aux';
  if (idx === 2) return 'tert';
  if (idx === 3) return 'inf';
  return 'shadow';
}

function sanitizeType(raw) {
  const code = String(raw || '').trim().toUpperCase();
  return MBTI_ORDER.includes(code) ? code : null;
}

function sanitizeHistoryEntry(item) {
  if (!item || typeof item !== 'object') return null;
  const type = sanitizeType(item.type);
  if (!type) return null;
  const axes = Array.isArray(item.axes) && item.axes.length === 4 && item.axes.every(n => Number.isFinite(Number(n)))
    ? item.axes.map(n => Math.max(0, Math.min(100, Math.round(Number(n)))))
    : [...MBTI_TYPES[type].axes];
  const rawFn = item.functions && typeof item.functions === 'object' ? item.functions : null;
  const base = baselineFunctionsForType(type, axes);
  const functions = {};
  for (const f of FN_ORDER) {
    const val = rawFn ? Number(rawFn[f]) : NaN;
    functions[f] = Number.isFinite(val) ? Math.max(0, Math.min(100, Math.round(val))) : base[f];
  }
  const ts = Number.isFinite(Number(item.ts)) ? Number(item.ts) : Date.now();
  return { type, axes, functions, ts };
}

function loadState() {
  try {
    const raw = localStorage.getItem(STORAGE_DATA);
    if (!raw) return;
    const parsed = JSON.parse(raw);
    if (!parsed || typeof parsed !== 'object') return;
    if (Array.isArray(parsed.answers) && parsed.answers.length === MBTI_QUESTIONS.length) {
      state.answers = parsed.answers.map(v => {
        const n = Number(v);
        return Number.isInteger(n) && n >= 1 && n <= 5 ? n : 0;
      });
    }
    if (Array.isArray(parsed.history)) {
      state.history = parsed.history.map(sanitizeHistoryEntry).filter(Boolean).slice(0, 30);
    }
    if (parsed.testMode === 'batch' || parsed.testMode === 'focus') {
      state.testMode = parsed.testMode;
    }
    if (Number.isInteger(parsed.focusIndex) && parsed.focusIndex >= 0 && parsed.focusIndex < MBTI_QUESTIONS.length) {
      state.focusIndex = parsed.focusIndex;
    }
    if (state.history.length > 0) {
      const latest = state.history[0];
      state.profileSource = 'saved';
      state.profileType = latest.type;
      state.profileAxes = [...latest.axes];
      state.profileFunctions = { ...latest.functions };
      state.selectedFn = MBTI_TYPES[latest.type].stack[0];
      state.pairA = latest.type;
      state.pairB = bestPartnerFor(latest.type);
    }
  } catch {
    // Ignore corrupted local storage safely and continue with defaults.
  }
}

function saveState() {
  try {
    localStorage.setItem(STORAGE_DATA, JSON.stringify({
      version: 1,
      answers: state.answers,
      history: state.history.slice(0, 30),
      testMode: state.testMode,
      focusIndex: state.focusIndex
    }));
  } catch {
    // Safari private mode or full quota must not crash the app.
  }
}

function parseSharedUrl() {
  const params = new URLSearchParams(location.search);
  const sharedType = sanitizeType(params.get('type') || params.get('t'));
  if (!sharedType) return;
  const pStr = params.get('p');
  const fStr = params.get('f');
  let axes = [...MBTI_TYPES[sharedType].axes];
  if (pStr) {
    const nums = pStr.split(',').map(Number);
    if (nums.length === 4 && nums.every(n => Number.isFinite(n))) {
      axes = nums.map(n => Math.max(0, Math.min(100, Math.round(n))));
    }
  }
  let functions = baselineFunctionsForType(sharedType, axes);
  if (fStr) {
    const nums = fStr.split(',').map(Number);
    if (nums.length === FN_ORDER.length && nums.every(n => Number.isFinite(n))) {
      functions = {};
      FN_ORDER.forEach((f, idx) => {
        functions[f] = Math.max(0, Math.min(100, Math.round(nums[idx])));
      });
    }
  }
  state.profileSource = 'shared';
  state.profileType = sharedType;
  state.profileAxes = axes;
  state.profileFunctions = functions;
  state.profileNeutralAxes = [];
  state.selectedFn = MBTI_TYPES[sharedType].stack[0];
  state.pairA = sharedType;
  state.pairB = bestPartnerFor(sharedType);
}

function bestPartnerFor(code) {
  let best = 'ENFP';
  let bestScore = -1;
  for (const other of MBTI_ORDER) {
    if (other === code) continue;
    const res = computeCompatibility(code, other, 'en');
    if (res && res.score > bestScore) {
      bestScore = res.score;
      best = other;
    }
  }
  return best;
}

function makeEl(tag, className, text) {
  const node = document.createElement(tag);
  if (className) node.className = className;
  if (text !== undefined) node.textContent = text;
  return node;
}

function makeSvg(tag, attrs = {}) {
  const node = document.createElementNS(SVG_NS, tag);
  for (const [k, v] of Object.entries(attrs)) node.setAttribute(k, String(v));
  return node;
}

// Language setup (template compatible across all 18 shell languages).
el('version').textContent = RELEASE + ' · ' + BETA_LABEL;
language.add(new Option('', 'auto'));
for (const [code, text] of Object.entries(messages)) language.add(new Option(text.name, code));

function translate() {
  const code = choice || detectLanguage(navigator.languages, navigator.language);
  state.lang = code;
  const t = messages[code];
  const copy = u();
  document.documentElement.lang = code;
  document.documentElement.dir = code === 'ar' ? 'rtl' : 'ltr';
  document.title = copy.appName;
  language.options[0].textContent = t.auto;
  language.value = choice || 'auto';
  for (const id of ['language', 'help', 'close']) el(id).setAttribute('aria-label', t[id]);
  for (const node of document.querySelectorAll('[data-text]')) node.textContent = t[node.dataset.text];
  const fb = el('feedback');
  if (fb) {
    const ver = typeof RELEASE === 'string' ? RELEASE : '';
    const params = new URLSearchParams({ app: 'mbti-test', v: ver, lang: code });
    fb.setAttribute('href', 'https://peterkuo.github.io/webApps/feedback/?' + params.toString());
  }

  el('appTitle').textContent = copy.appName;
  el('tabProfileLabel').textContent = copy.tabProfile;
  el('tabTestLabel').textContent = copy.tabTest;
  el('tabCompatLabel').textContent = copy.tabCompat;
  el('heroBadge').textContent = copy.heroBadge;
  el('heroLead').textContent = copy.heroLead;
  el('heroShareBtn').textContent = copy.shareResult;
  el('switchTypeLabel').textContent = copy.switchType;
  el('profileTypeSelect').setAttribute('aria-label', copy.switchType);
  el('retakeBtn').textContent = copy.retakeTest;
  el('gotoMatrixBtn').textContent = copy.seeMatrix;
  el('axesTitle').textContent = copy.axesTitle;
  el('strengthsTitle').textContent = copy.strengthsTitle;
  el('blindspotsTitle').textContent = copy.blindspotsTitle;
  el('envTitle').textContent = copy.envTitle;
  el('quickMatchesTitle').textContent = copy.quickMatchesTitle;
  el('radarTitle').textContent = copy.radarTitle;
  el('radarHint').textContent = copy.radarHint;
  el('overlayLabel').textContent = copy.overlayLabel;
  el('radarOverlaySelect').setAttribute('aria-label', copy.overlayLabel);
  el('methodologyNote').textContent = copy.methodologyNote;
  el('historyTitle').textContent = copy.historyTitle;
  el('exportJsonBtn').textContent = copy.exportJson;
  el('importJsonLabel').textContent = copy.importJson;
  el('clearHistoryBtn').textContent = clearArmed ? copy.confirmClear : copy.clearHistory;
  el('testTitle').textContent = copy.testTitle;
  el('testSub').textContent = copy.testSub;
  el('modeFocusBtn').textContent = copy.modeFocus;
  el('modeBatchBtn').textContent = copy.modeBatch;
  el('testPrevBtn').textContent = copy.prev;
  el('testNextBtn').textContent = copy.next;
  el('testJumpBtn').textContent = copy.jumpUnanswered;
  el('testSubmitBtn').textContent = copy.submitTest;
  el('keyboardTip').textContent = copy.keyboardTip;
  el('testResetBtn').textContent = resetArmed ? copy.confirmRestart : copy.restartTest;
  el('compatTitle').textContent = copy.compatTitle;
  el('compatSub').textContent = copy.compatSub;
  el('pairALabel').textContent = copy.pairA;
  el('pairBLabel').textContent = copy.pairB;
  el('pairASelect').setAttribute('aria-label', copy.pairA);
  el('pairBSelect').setAttribute('aria-label', copy.pairB);
  el('pairSwapBtn').setAttribute('aria-label', copy.swapBtn);
  el('matrixHint').textContent = copy.matrixHint;
  el('directoryTitle').textContent = copy.directoryTitle;
  el('disclaimerText').textContent = copy.disclaimer;
  el('dialogDisclaimer').textContent = copy.disclaimer;

  populateTypeSelects();
  renderAll();
}

function populateTypeSelects() {
  const copy = u();
  const buildOpts = (sel, current, allowEmpty) => {
    sel.replaceChildren();
    if (allowEmpty) sel.add(new Option(copy.overlayNone, ''));
    for (const code of MBTI_ORDER) {
      const m = typeMeta(code);
      sel.add(new Option(`${code} · ${m.local.name}`, code));
    }
    sel.value = current;
  };
  buildOpts(el('profileTypeSelect'), state.profileType, false);
  buildOpts(el('radarOverlaySelect'), state.overlayType, true);
  buildOpts(el('pairASelect'), state.pairA, false);
  buildOpts(el('pairBSelect'), state.pairB, false);
}

function switchTab(tab) {
  state.activeTab = tab;
  el('viewProfile').hidden = tab !== 'profile';
  el('viewTest').hidden = tab !== 'test';
  el('viewCompat').hidden = tab !== 'compat';
  el('tabProfile').setAttribute('aria-pressed', String(tab === 'profile'));
  el('tabTest').setAttribute('aria-pressed', String(tab === 'test'));
  el('tabCompat').setAttribute('aria-pressed', String(tab === 'compat'));
  if (tab === 'test') renderTest();
  if (tab === 'compat') renderCompatibility();
  if (tab === 'profile') renderProfile();
}

function answeredCount() {
  return state.answers.reduce((sum, v) => sum + (v >= 1 && v <= 5 ? 1 : 0), 0);
}

function updateHeroAndBadge() {
  const copy = u();
  const done = answeredCount();
  const pill = el('tabTestCount');
  if (done > 0 && done < MBTI_QUESTIONS.length) {
    pill.hidden = false;
    pill.textContent = `${done}/${MBTI_QUESTIONS.length}`;
    el('heroStartBtn').textContent = `${copy.resumeTest} (${done}/60)`;
  } else {
    pill.hidden = true;
    el('heroStartBtn').textContent = state.history.length ? copy.retakeTest : copy.startTest;
  }
}

function loadSampleType(code) {
  const valid = sanitizeType(code);
  if (!valid) return;
  state.profileSource = 'sample';
  state.profileType = valid;
  state.profileAxes = [...MBTI_TYPES[valid].axes];
  state.profileFunctions = baselineFunctionsForType(valid, MBTI_TYPES[valid].axes);
  state.profileNeutralAxes = [];
  state.selectedFn = MBTI_TYPES[valid].stack[0];
  renderProfile();
}

function renderProfile() {
  const copy = u();
  const meta = typeMeta(state.profileType);
  updateHeroAndBadge();

  const srcTag = el('profileSourceTag');
  srcTag.dataset.kind = state.profileSource;
  srcTag.textContent = state.profileSource === 'saved'
    ? copy.savedTag
    : state.profileSource === 'shared'
      ? copy.sharedTag
      : copy.sampleTag;

  el('profileTypeSelect').value = state.profileType;
  el('profileTypeCode').textContent = state.profileType;
  el('profileTypeName').textContent = meta.local.name;
  el('profileTypeTagline').textContent = meta.local.tagline;
  el('profileGroupBadge').textContent = meta.group;
  el('profileTypeSummary').textContent = meta.local.summary;

  const neutral = el('neutralNotice');
  if (state.profileNeutralAxes.length > 0) {
    neutral.hidden = false;
    neutral.textContent = copy.neutralNote;
  } else {
    neutral.hidden = true;
  }

  // Stack ribbon
  const ribbon = el('stackRibbon');
  ribbon.replaceChildren();
  const roleKeys = ['dom', 'aux', 'tert', 'inf'];
  meta.stack.forEach((fn, i) => {
    const btn = makeEl('button', 'stack-chip');
    btn.type = 'button';
    btn.setAttribute('aria-pressed', String(state.selectedFn === fn));
    btn.append(makeEl('strong', '', fn), makeEl('span', '', copy.stackRoles[roleKeys[i]]));
    btn.firstChild.dir = 'ltr';
    btn.onclick = () => {
      state.selectedFn = fn;
      renderProfileRadar();
      ribbon.querySelectorAll('.stack-chip').forEach((node, idx) => {
        node.setAttribute('aria-pressed', String(meta.stack[idx] === fn));
      });
    };
    ribbon.append(btn);
  });

  // 4-axis spectrum
  const axesList = el('axesList');
  axesList.replaceChildren();
  copy.axisPairs.forEach((def, idx) => {
    const rightPct = Math.max(0, Math.min(100, Math.round(state.profileAxes[idx])));
    const leftPct = 100 - rightPct;
    const isRight = rightPct >= leftPct;
    const row = makeEl('div', 'axis-row');
    const labels = makeEl('div', 'axis-labels');

    const leftSpan = makeEl('span', 'axis-side' + (!isRight ? ' dominant' : ''));
    leftSpan.append(makeEl('span', '', def.leftName), makeEl('span', 'axis-pct', `${leftPct}%`));
    const rightSpan = makeEl('span', 'axis-side' + (isRight ? ' dominant' : ''));
    rightSpan.append(makeEl('span', 'axis-pct', `${rightPct}%`), makeEl('span', '', def.rightName));
    labels.append(leftSpan, rightSpan);

    const track = makeEl('div', 'axis-track');
    track.dir = 'ltr';
    const fill = makeEl('div', 'axis-fill');
    if (isRight) {
      fill.style.left = '50%';
      fill.style.width = `${Math.max(2, (rightPct - 50))}%`;
    } else {
      const w = Math.max(2, 50 - rightPct);
      fill.style.left = `${50 - w}%`;
      fill.style.width = `${w}%`;
    }
    track.append(fill, makeEl('div', 'axis-midline'));
    row.append(labels, track);
    axesList.append(row);
  });

  // Traits
  const strengthsList = el('strengthsList');
  strengthsList.replaceChildren();
  for (const s of meta.local.strengths) strengthsList.append(makeEl('li', '', s));
  const blindspotsList = el('blindspotsList');
  blindspotsList.replaceChildren();
  for (const b of meta.local.blindspots) blindspotsList.append(makeEl('li', '', b));
  el('envText').textContent = meta.local.env;

  // Quick matches snapshot
  const scored = MBTI_ORDER
    .filter(c => c !== state.profileType)
    .map(c => computeCompatibility(state.profileType, c, uiLang()))
    .sort((x, y) => y.score - x.score);
  const picks = [
    { label: copy.matchTop, item: scored[0] },
    { label: copy.matchGrowth, item: scored[Math.floor(scored.length * 0.45)] },
    { label: copy.matchStretch, item: scored[scored.length - 1] }
  ];
  const quickMatches = el('quickMatches');
  quickMatches.replaceChildren();
  for (const p of picks) {
    const btn = makeEl('button', 'match-tile');
    btn.type = 'button';
    const main = makeEl('div', 'match-tile-main');
    main.append(makeEl('strong', '', p.item.b), makeEl('span', 'match-score', `${p.item.score}%`));
    main.firstChild.dir = 'ltr';
    btn.append(
      makeEl('span', 'match-tile-role', p.label),
      main,
      makeEl('span', 'match-tile-name', typeMeta(p.item.b).local.name)
    );
    btn.onclick = () => {
      state.pairA = state.profileType;
      state.pairB = p.item.b;
      switchTab('compat');
    };
    quickMatches.append(btn);
  }

  renderProfileRadar();
  renderHistory();
}

function renderProfileRadar() {
  const copy = u();
  const overlayCode = sanitizeType(state.overlayType);
  const overlayFns = overlayCode ? baselineFunctionsForType(overlayCode, MBTI_TYPES[overlayCode].axes) : null;

  // Legend
  const legend = el('radarLegend');
  legend.replaceChildren();
  const mainLeg = makeEl('span', 'legend-item');
  mainLeg.append(makeEl('span', 'legend-swatch'), makeEl('span', '', state.profileType));
  legend.append(mainLeg);
  if (overlayCode) {
    const cmpLeg = makeEl('span', 'legend-item');
    cmpLeg.append(makeEl('span', 'legend-swatch compare'), makeEl('span', '', overlayCode));
    legend.append(cmpLeg);
  }

  // Pure inline SVG 8-axis radar chart
  const size = 320;
  const cx = size / 2;
  const cy = size / 2;
  const maxR = 112;
  const svg = makeSvg('svg', { viewBox: `0 0 ${size} ${size}`, class: 'radar-svg', role: 'img', 'aria-label': copy.radarTitle });

  const pt = (idx, ratio) => {
    const angle = -Math.PI / 2 + (idx * Math.PI * 2) / FN_ORDER.length;
    return [cx + Math.cos(angle) * maxR * ratio, cy + Math.sin(angle) * maxR * ratio];
  };

  // Concentric octagonal grid rings
  for (const level of [0.25, 0.5, 0.75, 1]) {
    const pts = FN_ORDER.map((_, i) => pt(i, level).map(n => n.toFixed(1)).join(',')).join(' ');
    svg.append(makeSvg('polygon', {
      points: pts,
      fill: level === 1 ? '#f8f6f0' : 'none',
      stroke: level === 1 ? '#c8c3b5' : '#e0ddd2',
      'stroke-width': level === 1 ? '1.3' : '1'
    }));
  }

  // Axis spokes + percentage labels on vertical spoke
  FN_ORDER.forEach((fn, i) => {
    const [x, y] = pt(i, 1);
    svg.append(makeSvg('line', {
      x1: cx, y1: cy, x2: x.toFixed(1), y2: y.toFixed(1),
      stroke: fn === state.selectedFn ? '#2f5d50' : '#dad6ca',
      'stroke-width': fn === state.selectedFn ? '1.6' : '1'
    }));
  });

  // Optional overlay polygon (rendered beneath primary vertices for clean readability)
  if (overlayFns) {
    const pts = FN_ORDER.map((fn, i) => pt(i, overlayFns[fn] / 100).map(n => n.toFixed(1)).join(',')).join(' ');
    svg.append(makeSvg('polygon', {
      points: pts,
      fill: '#b66a43',
      'fill-opacity': '0.16',
      stroke: '#b66a43',
      'stroke-width': '2',
      'stroke-dasharray': '5 4'
    }));
  }

  // Primary polygon
  const mainPts = FN_ORDER.map((fn, i) => pt(i, (state.profileFunctions[fn] || 0) / 100).map(n => n.toFixed(1)).join(',')).join(' ');
  svg.append(makeSvg('polygon', {
    points: mainPts,
    fill: '#2f5d50',
    'fill-opacity': '0.22',
    stroke: '#2f5d50',
    'stroke-width': '2.2'
  }));

  // Interactive vertices + labels
  FN_ORDER.forEach((fn, i) => {
    const val = state.profileFunctions[fn] || 0;
    const [vx, vy] = pt(i, val / 100);
    const isSel = fn === state.selectedFn;
    const dot = makeSvg('circle', {
      cx: vx.toFixed(1), cy: vy.toFixed(1),
      r: isSel ? '6.5' : '4.5',
      fill: isSel ? '#23493e' : '#2f5d50',
      stroke: '#fffdf8',
      'stroke-width': '2',
      class: 'radar-hit'
    });
    dot.addEventListener('click', () => {
      state.selectedFn = fn;
      renderProfileRadar();
      el('stackRibbon').querySelectorAll('.stack-chip').forEach((node, idx) => {
        node.setAttribute('aria-pressed', String(MBTI_TYPES[state.profileType].stack[idx] === fn));
      });
    });
    svg.append(dot);

    const [lx, ly] = pt(i, 1.24);
    const label = makeSvg('text', {
      x: lx.toFixed(1), y: ly.toFixed(1),
      'text-anchor': 'middle',
      'dominant-baseline': 'central',
      fill: isSel ? '#23493e' : '#4a5853',
      'font-size': isSel ? '14' : '12.5',
      'font-weight': isSel ? '800' : '700',
      class: 'radar-hit'
    });
    label.textContent = fn;
    label.addEventListener('click', () => {
      state.selectedFn = fn;
      renderProfileRadar();
      el('stackRibbon').querySelectorAll('.stack-chip').forEach((node, idx) => {
        node.setAttribute('aria-pressed', String(MBTI_TYPES[state.profileType].stack[idx] === fn));
      });
    });
    svg.append(label);
  });

  const wrap = el('radarContainer');
  wrap.replaceChildren(svg);

  // Inspector box
  const fnInfo = fnMeta(state.selectedFn);
  const slot = slotOf(state.profileType, state.selectedFn);
  el('fnInspectorCode').textContent = state.selectedFn;
  el('fnInspectorRole').textContent = copy.stackRoles[slot];
  el('fnInspectorScore').textContent = `${state.profileFunctions[state.selectedFn] || 0}`;
  el('fnInspectorTitle').textContent = `${fnInfo.local.name} · ${fnInfo.local.tag}`;
  el('fnInspectorDesc').textContent = fnInfo.local.desc;
  el('fnInspectorSlot').textContent = (SLOT_NOTES[uiLang()] || SLOT_NOTES.en)[slot];

  // Ranked breakdown bars
  const fnBars = el('fnBars');
  fnBars.replaceChildren();
  const sortedFns = [...FN_ORDER].sort((a, b) => (state.profileFunctions[b] || 0) - (state.profileFunctions[a] || 0));
  for (const fn of sortedFns) {
    const val = state.profileFunctions[fn] || 0;
    const isShadow = slotOf(state.profileType, fn) === 'shadow';
    const btn = makeEl('button', 'fn-bar-btn');
    btn.type = 'button';
    btn.dataset.shadow = String(isShadow);
    btn.setAttribute('aria-pressed', String(fn === state.selectedFn));
    const codeSpan = makeEl('span', 'fn-bar-code', fn);
    codeSpan.dir = 'ltr';
    const track = makeEl('div', 'fn-bar-track');
    track.dir = 'ltr';
    const fill = makeEl('div', 'fn-bar-fill');
    fill.style.width = `${Math.max(4, val)}%`;
    track.append(fill);
    const valSpan = makeEl('span', 'fn-bar-val', String(val));
    btn.append(codeSpan, track, valSpan);
    btn.onclick = () => {
      state.selectedFn = fn;
      renderProfileRadar();
      el('stackRibbon').querySelectorAll('.stack-chip').forEach((node, idx) => {
        node.setAttribute('aria-pressed', String(MBTI_TYPES[state.profileType].stack[idx] === fn));
      });
    };
    fnBars.append(btn);
  }
}

function renderHistory() {
  const copy = u();
  const list = el('historyList');
  list.replaceChildren();
  const empty = el('historyEmpty');
  empty.textContent = copy.historyEmpty;
  empty.hidden = state.history.length > 0;
  el('clearHistoryBtn').disabled = state.history.length === 0;
  el('exportJsonBtn').disabled = state.history.length === 0;

  state.history.forEach((entry, idx) => {
    const li = makeEl('li', 'history-item');
    const meta = makeEl('div', 'history-meta');
    const dt = new Date(entry.ts);
    const dateStr = Number.isNaN(dt.getTime())
      ? ''
      : `${dt.getFullYear()}-${String(dt.getMonth() + 1).padStart(2, '0')}-${String(dt.getDate()).padStart(2, '0')}`;
    const codeEl = makeEl('strong', '', entry.type);
    codeEl.dir = 'ltr';
    meta.append(codeEl, makeEl('span', '', typeMeta(entry.type).local.name), makeEl('small', '', dateStr));

    const actions = makeEl('div', 'history-actions');
    const loadBtn = makeEl('button', 'btn btn-sm btn-secondary', copy.loadRun);
    loadBtn.type = 'button';
    loadBtn.onclick = () => {
      state.profileSource = 'saved';
      state.profileType = entry.type;
      state.profileAxes = [...entry.axes];
      state.profileFunctions = { ...entry.functions };
      state.profileNeutralAxes = [];
      state.selectedFn = MBTI_TYPES[entry.type].stack[0];
      renderProfile();
      showToast(entry.type);
    };
    const delBtn = makeEl('button', 'btn btn-sm btn-ghost', copy.deleteRun);
    delBtn.type = 'button';
    delBtn.onclick = () => {
      state.history.splice(idx, 1);
      saveState();
      renderHistory();
      updateHeroAndBadge();
    };
    actions.append(loadBtn, delBtn);
    li.append(meta, actions);
    list.append(li);
  });
}

// ---------- 60-Question Test ----------
function renderTest() {
  const copy = u();
  const done = answeredCount();
  const total = MBTI_QUESTIONS.length;
  el('testProgressFill').style.width = `${(done / total) * 100}%`;
  el('testProgressBar').setAttribute('aria-valuenow', String(done));
  el('testProgressText').textContent = `${done} / ${total}`;
  el('modeFocusBtn').setAttribute('aria-pressed', String(state.testMode === 'focus'));
  el('modeBatchBtn').setAttribute('aria-pressed', String(state.testMode === 'batch'));
  updateHeroAndBadge();

  const stage = el('testStage');
  stage.replaceChildren();

  if (state.testMode === 'focus') {
    const q = MBTI_QUESTIONS[state.focusIndex];
    stage.append(buildQuestionCard(q, state.focusIndex, true));
    el('testPrevBtn').disabled = state.focusIndex === 0;
    el('testNextBtn').disabled = state.focusIndex >= total - 1;
    el('testNextBtn').hidden = done === total && state.focusIndex === total - 1;
  } else {
    const pageSize = 5;
    const maxPage = Math.ceil(total / pageSize) - 1;
    state.batchPage = Math.max(0, Math.min(maxPage, state.batchPage));
    const start = state.batchPage * pageSize;
    for (let i = start; i < Math.min(total, start + pageSize); i++) {
      stage.append(buildQuestionCard(MBTI_QUESTIONS[i], i, false));
    }
    el('testPrevBtn').disabled = state.batchPage === 0;
    el('testNextBtn').disabled = state.batchPage >= maxPage;
    el('testNextBtn').hidden = done === total && state.batchPage === maxPage;
  }

  const firstEmpty = state.answers.findIndex(v => v < 1 || v > 5);
  el('testJumpBtn').hidden = firstEmpty === -1;
  el('testSubmitBtn').hidden = done < total;
}

function buildQuestionCard(q, index, isFocus) {
  const copy = u();
  const card = makeEl('article', 'card q-card' + (isFocus ? ' focus' : ''));
  const meta = makeEl('div', 'q-meta');
  meta.append(
    makeEl('span', '', `${copy.questionLabel} ${index + 1} / ${MBTI_QUESTIONS.length}`),
    makeEl('span', 'q-axis-chip', copy.axisNames[q.axis])
  );
  const text = makeEl('p', 'q-text', q[uiLang()] || q.en);

  const likertWrap = makeEl('div', 'likert-wrap');
  const row = makeEl('div', 'likert-row');
  row.setAttribute('role', 'group');
  row.setAttribute('aria-label', q[uiLang()] || q.en);
  const currentVal = state.answers[index];

  for (let val = 1; val <= 5; val++) {
    const btn = makeEl('button', 'likert-btn', String(val));
    btn.type = 'button';
    btn.dataset.val = String(val);
    btn.setAttribute('aria-label', `${val}: ${copy.scale[val - 1]}`);
    btn.setAttribute('aria-pressed', String(currentVal === val));
    btn.onclick = () => selectAnswer(index, val);
    row.append(btn);
  }

  const poles = makeEl('div', 'likert-poles');
  poles.append(makeEl('span', '', copy.scale[0]), makeEl('span', '', copy.scale[4]));
  likertWrap.append(row, poles);
  card.append(meta, text, likertWrap);
  return card;
}

function selectAnswer(index, val) {
  clearTimeout(autoAdvanceTimer);
  state.answers[index] = val;
  saveState();

  const done = answeredCount();
  if (state.testMode === 'focus' && index < MBTI_QUESTIONS.length - 1 && done < MBTI_QUESTIONS.length) {
    renderTest();
    autoAdvanceTimer = setTimeout(() => {
      if (state.activeTab === 'test' && state.testMode === 'focus' && state.focusIndex === index) {
        state.focusIndex = Math.min(MBTI_QUESTIONS.length - 1, index + 1);
        renderTest();
      }
    }, 150);
  } else {
    renderTest();
  }
}

function submitTest() {
  const copy = u();
  if (answeredCount() < MBTI_QUESTIONS.length) {
    showToast(copy.needAllAnswers);
    jumpToUnanswered();
    return;
  }
  const result = scoreMbtiAnswers(state.answers);
  const entry = {
    type: result.type,
    axes: result.axes,
    functions: result.functions,
    ts: Date.now()
  };
  state.history.unshift(entry);
  state.history = state.history.slice(0, 30);
  state.profileSource = 'saved';
  state.profileType = result.type;
  state.profileAxes = [...result.axes];
  state.profileFunctions = { ...result.functions };
  state.profileNeutralAxes = result.neutralAxes;
  state.selectedFn = MBTI_TYPES[result.type].stack[0];
  state.pairA = result.type;
  state.pairB = bestPartnerFor(result.type);
  state.answers = Array(MBTI_QUESTIONS.length).fill(0);
  state.focusIndex = 0;
  state.batchPage = 0;
  saveState();
  showToast(copy.resultSavedMsg, 2200);
  switchTab('profile');
}

function jumpToUnanswered() {
  const idx = state.answers.findIndex(v => v < 1 || v > 5);
  if (idx === -1) return;
  if (state.testMode === 'focus') state.focusIndex = idx;
  else state.batchPage = Math.floor(idx / 5);
  renderTest();
}

// ---------- Compatibility View ----------
function renderCompatibility() {
  const copy = u();
  el('pairASelect').value = state.pairA;
  el('pairBSelect').value = state.pairB;
  const res = computeCompatibility(state.pairA, state.pairB, uiLang());
  const box = el('pairResultCard');
  box.replaceChildren();
  if (res) {
    const head = makeEl('div', 'pair-summary-head');
    const codes = makeEl('div', 'pair-codes');
    codes.dir = 'ltr';
    codes.append(makeEl('span', '', res.a), makeEl('span', 'pair-sep', '×'), makeEl('span', '', res.b));
    const scoreBox = makeEl('div', 'pair-score-box');
    scoreBox.append(
      makeEl('span', 'pair-score-num', `${res.score}%`),
      makeEl('span', `tier-badge tier-${res.tierKey}`, copy.tierNames[res.tierKey])
    );
    head.append(codes, scoreBox);

    const stacks = makeEl('div', 'pair-stacks');
    for (const code of [res.a, res.b]) {
      const m = typeMeta(code);
      const sb = makeEl('div', 'pair-stack-box');
      sb.append(makeEl('strong', '', `${code} · ${m.local.name}`));
      const line = makeEl('div', 'pair-stack-line');
      line.dir = 'ltr';
      m.stack.forEach((f, idx) => line.append(makeEl('span', '', idx ? `→ ${f}` : f)));
      sb.append(line);
      stacks.append(sb);
    }

    const pills = makeEl('div', 'pair-meta-pills');
    const sh = makeEl('span');
    sh.append(makeEl('strong', '', `${copy.sharedFnLabel}: `), document.createTextNode(res.shared.length ? res.shared.join(', ') : '—'));
    const mr = makeEl('span');
    mr.append(makeEl('strong', '', `${copy.mirrorFnLabel}: `), document.createTextNode(res.mirrors.length ? res.mirrors.join(' · ') : '—'));
    pills.append(sh, mr);

    const traits = makeEl('div', 'traits-grid');
    const sDiv = makeEl('div');
    sDiv.append(makeEl('h3', '', copy.pairStrengths));
    const sList = makeEl('ul', 'clean-list');
    res.strengths.forEach(s => sList.append(makeEl('li', '', s)));
    sDiv.append(sList);
    const tDiv = makeEl('div');
    tDiv.append(makeEl('h3', '', copy.pairTips));
    const tList = makeEl('ul', 'clean-list');
    res.tips.forEach(t => tList.append(makeEl('li', '', t)));
    tDiv.append(tList);
    traits.append(sDiv, tDiv);

    const actions = makeEl('div', 'pair-actions');
    const overlayBtn = makeEl('button', 'btn btn-secondary btn-sm', copy.overlayBtn);
    overlayBtn.type = 'button';
    overlayBtn.onclick = () => {
      state.profileSource = 'sample';
      state.profileType = res.a;
      state.profileAxes = [...MBTI_TYPES[res.a].axes];
      state.profileFunctions = baselineFunctionsForType(res.a, MBTI_TYPES[res.a].axes);
      state.selectedFn = MBTI_TYPES[res.a].stack[0];
      state.overlayType = res.b;
      el('radarOverlaySelect').value = res.b;
      switchTab('profile');
    };
    actions.append(overlayBtn);

    box.append(head, stacks, pills, traits, actions);
  }

  // 16×16 Matrix Table
  const table = el('compatMatrix');
  table.replaceChildren();
  const thead = makeEl('thead');
  const headRow = makeEl('tr');
  headRow.append(makeEl('th', '', 'A\\B'));
  for (const col of MBTI_ORDER) {
    const th = makeEl('th', '', col);
    th.scope = 'col';
    th.dir = 'ltr';
    headRow.append(th);
  }
  thead.append(headRow);
  const tbody = makeEl('tbody');
  for (const rowCode of MBTI_ORDER) {
    const tr = makeEl('tr');
    const rh = makeEl('th', '', rowCode);
    rh.scope = 'row';
    rh.dir = 'ltr';
    tr.append(rh);
    for (const colCode of MBTI_ORDER) {
      const td = makeEl('td');
      const pair = computeCompatibility(rowCode, colCode, 'en');
      const btn = makeEl('button', 'matrix-cell-btn' + (rowCode === state.pairA && colCode === state.pairB ? ' active' : ''), String(pair.score));
      btn.type = 'button';
      btn.dataset.tier = pair.tierKey;
      btn.setAttribute('aria-label', `${rowCode} × ${colCode}: ${pair.score}%`);
      btn.onclick = () => {
        state.pairA = rowCode;
        state.pairB = colCode;
        renderCompatibility();
      };
      td.append(btn);
      tr.append(td);
    }
    tbody.append(tr);
  }
  table.append(thead, tbody);

  // Temperament filter chips + directory
  const filters = el('groupFilters');
  filters.replaceChildren();
  const groups = ['ALL', 'NT', 'NF', 'SJ', 'SP'];
  for (const g of groups) {
    const label = g === 'ALL' ? copy.filterAll : copy.groups[g];
    const btn = makeEl('button', 'chip-btn', label);
    btn.type = 'button';
    btn.setAttribute('aria-pressed', String(state.dirFilter === g));
    btn.onclick = () => {
      state.dirFilter = g;
      renderCompatibility();
    };
    filters.append(btn);
  }

  const dir = el('typesDirectory');
  dir.replaceChildren();
  for (const code of MBTI_ORDER) {
    const meta = typeMeta(code);
    if (state.dirFilter !== 'ALL' && meta.group !== state.dirFilter) continue;
    const card = makeEl('div', 'dir-card');
    const head = makeEl('div', 'dir-card-head');
    const cEl = makeEl('strong', '', code);
    cEl.dir = 'ltr';
    head.append(cEl, makeEl('span', 'group-badge', meta.group));
    const stackEl = makeEl('span', 'dir-card-stack', meta.stack.join(' · '));
    stackEl.dir = 'ltr';
    const act = makeEl('div', 'dir-card-actions');
    const viewBtn = makeEl('button', '', copy.loadInProfile);
    viewBtn.type = 'button';
    viewBtn.onclick = () => {
      loadSampleType(code);
      switchTab('profile');
    };
    const cmpBtn = makeEl('button', '', copy.setAsB);
    cmpBtn.type = 'button';
    cmpBtn.onclick = () => {
      state.pairB = code;
      renderCompatibility();
      el('pairResultCard').scrollIntoView({ behavior: 'smooth', block: 'nearest' });
    };
    act.append(viewBtn, cmpBtn);
    card.append(head, makeEl('span', 'dir-card-title', meta.local.name), stackEl, act);
    dir.append(card);
  }
}

function renderAll() {
  renderProfile();
  if (state.activeTab === 'test') renderTest();
  if (state.activeTab === 'compat') renderCompatibility();
  else updateHeroAndBadge();
}

// ---------- Sharing & Backup ----------
async function shareCurrentProfile() {
  const copy = u();
  const base = location.protocol === 'file:' ? 'https://peterkuo.github.io/mbti-test/' : (location.origin + location.pathname);
  const params = new URLSearchParams();
  params.set('type', state.profileType);
  params.set('p', state.profileAxes.map(n => Math.round(n)).join(','));
  params.set('f', FN_ORDER.map(f => Math.round(state.profileFunctions[f] || 0)).join(','));
  if (state.lang !== 'en') params.set('lang', state.lang);
  const shareUrl = `${base}?${params.toString()}`;
  const shareText = `${state.profileType} · ${typeMeta(state.profileType).local.name} — ${copy.appName}`;

  if (typeof navigator.share === 'function' && location.protocol !== 'file:') {
    try {
      await navigator.share({ title: copy.appName, text: shareText, url: shareUrl });
      return;
    } catch (err) {
      if (err && err.name === 'AbortError') return;
    }
  }
  try {
    await navigator.clipboard.writeText(shareUrl);
    showToast(copy.shareCopied);
    return;
  } catch {
    // Fallback for restricted HTTP / offline contexts.
    try {
      const area = document.createElement('textarea');
      area.value = shareUrl;
      area.style.position = 'fixed';
      area.style.opacity = '0';
      document.body.append(area);
      area.select();
      const ok = document.execCommand('copy');
      area.remove();
      showToast(ok ? copy.shareCopied : copy.shareFailed);
    } catch {
      showToast(copy.shareFailed);
    }
  }
}

function exportJson() {
  const copy = u();
  const payload = {
    app: 'mbti-test',
    version: typeof RELEASE === 'string' ? RELEASE : 'v001',
    exportedAt: new Date().toISOString(),
    history: state.history
  };
  const blob = new Blob([JSON.stringify(payload, null, 2)], { type: 'application/json' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.setAttribute('href', url);
  a.download = `mbti-test-backup-${payload.exportedAt.slice(0, 10)}.json`;
  a.click();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
  showToast(copy.exportedMsg);
}

function importJsonFile(file) {
  const copy = u();
  if (!file) return;
  const reader = new FileReader();
  reader.onload = () => {
    try {
      const parsed = JSON.parse(String(reader.result || ''));
      const list = Array.isArray(parsed) ? parsed : (Array.isArray(parsed?.history) ? parsed.history : null);
      if (!list) throw Error('Invalid structure');
      const cleaned = list.map(sanitizeHistoryEntry).filter(Boolean);
      if (!cleaned.length) throw Error('No valid entries');
      const seen = new Set(state.history.map(e => `${e.type}:${e.ts}`));
      for (const entry of cleaned) {
        const key = `${entry.type}:${entry.ts}`;
        if (!seen.has(key)) {
          state.history.push(entry);
          seen.add(key);
        }
      }
      state.history.sort((a, b) => b.ts - a.ts);
      state.history = state.history.slice(0, 30);
      saveState();
      renderHistory();
      updateHeroAndBadge();
      showToast(copy.importedMsg);
    } catch {
      showToast(copy.importInvalid);
    }
  };
  reader.onerror = () => showToast(copy.importInvalid);
  reader.readAsText(file);
}

// ---------- Wire Events ----------
language.onchange = () => {
  choice = matchLanguage(language.value);
  try {
    if (choice) localStorage.setItem(STORAGE_LANG, choice);
    else localStorage.removeItem(STORAGE_LANG);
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

el('tabProfile').onclick = () => switchTab('profile');
el('tabTest').onclick = () => switchTab('test');
el('tabCompat').onclick = () => switchTab('compat');

el('heroStartBtn').onclick = () => switchTab('test');
el('heroShareBtn').onclick = () => { shareCurrentProfile().catch(() => {}); };
el('retakeBtn').onclick = () => switchTab('test');
el('gotoMatrixBtn').onclick = () => {
  state.pairA = state.profileType;
  state.pairB = bestPartnerFor(state.profileType);
  switchTab('compat');
};

el('profileTypeSelect').onchange = e => loadSampleType(e.target.value);
el('radarOverlaySelect').onchange = e => {
  state.overlayType = sanitizeType(e.target.value) || '';
  renderProfileRadar();
};

el('modeFocusBtn').onclick = () => {
  state.testMode = 'focus';
  saveState();
  renderTest();
};
el('modeBatchBtn').onclick = () => {
  state.testMode = 'batch';
  state.batchPage = Math.floor(state.focusIndex / 5);
  saveState();
  renderTest();
};
el('testPrevBtn').onclick = () => {
  if (state.testMode === 'focus') state.focusIndex = Math.max(0, state.focusIndex - 1);
  else state.batchPage = Math.max(0, state.batchPage - 1);
  saveState();
  renderTest();
};
el('testNextBtn').onclick = () => {
  if (state.testMode === 'focus') state.focusIndex = Math.min(MBTI_QUESTIONS.length - 1, state.focusIndex + 1);
  else state.batchPage = Math.min(Math.ceil(MBTI_QUESTIONS.length / 5) - 1, state.batchPage + 1);
  saveState();
  renderTest();
};
el('testJumpBtn').onclick = jumpToUnanswered;
el('testSubmitBtn').onclick = submitTest;

el('testResetBtn').onclick = () => {
  const copy = u();
  if (!resetArmed) {
    resetArmed = true;
    el('testResetBtn').dataset.confirm = 'true';
    el('testResetBtn').textContent = copy.confirmRestart;
    clearTimeout(resetConfirmTimer);
    resetConfirmTimer = setTimeout(() => {
      resetArmed = false;
      el('testResetBtn').dataset.confirm = 'false';
      el('testResetBtn').textContent = u().restartTest;
    }, 3500);
    return;
  }
  clearTimeout(resetConfirmTimer);
  resetArmed = false;
  el('testResetBtn').dataset.confirm = 'false';
  el('testResetBtn').textContent = copy.restartTest;
  state.answers = Array(MBTI_QUESTIONS.length).fill(0);
  state.focusIndex = 0;
  state.batchPage = 0;
  saveState();
  renderTest();
  showToast(copy.resetDoneMsg);
};

el('pairASelect').onchange = e => {
  const v = sanitizeType(e.target.value);
  if (v) { state.pairA = v; renderCompatibility(); }
};
el('pairBSelect').onchange = e => {
  const v = sanitizeType(e.target.value);
  if (v) { state.pairB = v; renderCompatibility(); }
};
el('pairSwapBtn').onclick = () => {
  const tmp = state.pairA;
  state.pairA = state.pairB;
  state.pairB = tmp;
  renderCompatibility();
};

el('exportJsonBtn').onclick = exportJson;
el('importJsonInput').onchange = e => {
  const file = e.target.files?.[0];
  importJsonFile(file);
  e.target.value = '';
};
el('clearHistoryBtn').onclick = () => {
  const copy = u();
  if (!clearArmed) {
    clearArmed = true;
    el('clearHistoryBtn').dataset.confirm = 'true';
    el('clearHistoryBtn').textContent = copy.confirmClear;
    clearTimeout(clearConfirmTimer);
    clearConfirmTimer = setTimeout(() => {
      clearArmed = false;
      el('clearHistoryBtn').dataset.confirm = 'false';
      el('clearHistoryBtn').textContent = u().clearHistory;
    }, 3500);
    return;
  }
  clearTimeout(clearConfirmTimer);
  clearArmed = false;
  el('clearHistoryBtn').dataset.confirm = 'false';
  el('clearHistoryBtn').textContent = copy.clearHistory;
  state.history = [];
  state.profileSource = 'sample';
  state.profileType = 'INTJ';
  state.profileAxes = [...MBTI_TYPES.INTJ.axes];
  state.profileFunctions = baselineFunctionsForType('INTJ', MBTI_TYPES.INTJ.axes);
  state.profileNeutralAxes = [];
  state.selectedFn = 'Ni';
  saveState();
  renderProfile();
  showToast(copy.clearedMsg);
};

// Keyboard shortcuts inside 60Q Test focus mode.
document.addEventListener('keydown', e => {
  if (state.activeTab !== 'test' || dialog.open) return;
  const tag = e.target?.tagName;
  if (tag === 'INPUT' || tag === 'SELECT' || tag === 'TEXTAREA') return;
  if (state.testMode === 'focus' && /^[1-5]$/.test(e.key) && !e.ctrlKey && !e.metaKey && !e.altKey) {
    e.preventDefault();
    selectAnswer(state.focusIndex, Number(e.key));
  } else if (e.key === 'ArrowLeft') {
    e.preventDefault();
    el('testPrevBtn').click();
  } else if (e.key === 'ArrowRight') {
    e.preventDefault();
    el('testNextBtn').click();
  }
});

// Boot
loadState();
parseSharedUrl();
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
