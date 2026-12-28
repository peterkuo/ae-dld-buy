'use strict';

const el = id => document.getElementById(id);
const LANG_KEY = 'ae-dld-buy.language';
const STATE_KEY = 'ae-dld-buy.state.v1';

const DEFAULTS = Object.freeze({
  price: 2_000_000,
  residency: 'expat',
  purpose: 'first',
  financing: 'mortgage',
  downPaymentPct: 20,
  offPlan: false,
  zeroBroker: false,
  includeBrokerVat: true,
  includeMortgageAdmin: false
});

const dialog = document.querySelector('dialog');
const language = el('language');
const toast = el('toast');
const toastText = el('toastText');
const undoBtn = el('undoBtn');
const priceInput = el('priceInput');
const downPctInput = el('downPctInput');
const errorBanner = el('errorBanner');
const lawReviewBanner = el('lawReviewBanner');

let toastTimer = 0;
let undoSnapshot = null;
let activeTab = 'inputs';
let state = { ...DEFAULTS };

function showErrorRecovery() {
  if (errorBanner) errorBanner.hidden = false;
}

window.addEventListener('error', showErrorRecovery);
window.addEventListener('unhandledrejection', showErrorRecovery);

function currentLang() {
  return choice || detectLanguage(navigator.languages, navigator.language);
}

function hideToast() {
  clearTimeout(toastTimer);
  toast.classList.remove('show');
  undoBtn.hidden = true;
  undoSnapshot = null;
  if (typeof toast.hidePopover === 'function') {
    try { if (toast.matches(':popover-open')) toast.hidePopover(); } catch {}
  }
}

function showToast(message, options = {}) {
  if (!toast || !toastText) return;
  const durationMs = options.durationMs ?? 2000;
  clearTimeout(toastTimer);
  toastText.textContent = String(message ?? '');
  if (options.undoState) {
    undoSnapshot = { ...options.undoState };
    undoBtn.hidden = false;
  } else {
    undoSnapshot = null;
    undoBtn.hidden = true;
  }
  if (typeof toast.showPopover === 'function') {
    try { if (toast.matches(':popover-open')) toast.hidePopover(); } catch {}
    try { toast.showPopover(); } catch {}
  }
  toast.classList.add('show');
  toastTimer = setTimeout(hideToast, durationMs);
}

undoBtn.onclick = () => {
  if (!undoSnapshot) return;
  const restored = { ...undoSnapshot };
  hideToast();
  applyState(restored, { syncInputs: true, save: true });
  showToast(messages[currentLang()].undoneToast);
};

function formatAED(amount, forceDecimals = false) {
  const num = Number(amount) || 0;
  const hasFils = forceDecimals || Math.abs(num - Math.round(num)) > 0.001;
  return 'AED ' + num.toLocaleString('en-US', {
    minimumFractionDigits: hasFils ? 2 : 0,
    maximumFractionDigits: hasFils ? 2 : 0
  });
}

function formatInputPrice(num) {
  if (!num || num <= 0) return '';
  const hasFils = Math.abs(num - Math.round(num)) > 0.001;
  return num.toLocaleString('en-US', {
    minimumFractionDigits: 0,
    maximumFractionDigits: hasFils ? 2 : 0
  });
}

function parsePriceText(raw) {
  const cleaned = String(raw || '').replace(/[^0-9.]/g, '');
  if (!cleaned) return 0;
  const parts = cleaned.split('.');
  const normalized = parts.length > 1 ? parts[0] + '.' + parts.slice(1).join('').slice(0, 2) : parts[0];
  const val = Number(normalized);
  if (!Number.isFinite(val) || val < 0) return 0;
  return Math.min(val, window.DubaiDLD.MAX_PRICE_AED);
}

function sanitizeState(raw) {
  if (!raw || typeof raw !== 'object') return { ...DEFAULTS };
  const priceNum = Number(raw.price);
  const price = Number.isFinite(priceNum) && priceNum >= 0
    ? Math.min(Math.round(priceNum * 100) / 100, window.DubaiDLD.MAX_PRICE_AED)
    : DEFAULTS.price;
  const residency = raw.residency === 'uae' ? 'uae' : 'expat';
  const purpose = raw.purpose === 'investment' ? 'investment' : 'first';
  const financing = raw.financing === 'cash' ? 'cash' : 'mortgage';
  const offPlan = Boolean(raw.offPlan);
  const zeroBroker = Boolean(raw.zeroBroker);
  const includeBrokerVat = raw.includeBrokerVat === undefined ? true : Boolean(raw.includeBrokerVat);
  const includeMortgageAdmin = Boolean(raw.includeMortgageAdmin);
  const maxLtv = window.DubaiDLD.getMaxLtvPct({ price, residency, purpose, offPlan });
  const minDown = 100 - maxLtv;
  const rawDown = Number(raw.downPaymentPct);
  const downPaymentPct = financing === 'cash'
    ? 100
    : Math.min(99, Math.max(minDown, Number.isFinite(rawDown) ? Math.round(rawDown) : minDown));

  return {
    price,
    residency,
    purpose,
    financing,
    downPaymentPct,
    offPlan,
    zeroBroker,
    includeBrokerVat,
    includeMortgageAdmin
  };
}

function hasDirtyState() {
  return Object.keys(DEFAULTS).some(k => state[k] !== DEFAULTS[k]);
}

function saveState() {
  try {
    localStorage.setItem(STATE_KEY, JSON.stringify({ schemaVersion: 1, ...state }));
  } catch {}
}

function loadInitialState() {
  const hash = location.hash ? location.hash.slice(1) : '';
  if (hash) {
    const p = new URLSearchParams(hash);
    if (p.has('price') || p.has('residency') || p.has('purpose') || p.has('financing')) {
      return sanitizeState({
        price: p.has('price') ? Number(p.get('price')) : DEFAULTS.price,
        residency: p.get('residency'),
        purpose: p.get('purpose'),
        financing: p.get('financing'),
        downPaymentPct: p.has('down') ? Number(p.get('down')) : undefined,
        offPlan: p.get('offplan') === '1',
        zeroBroker: p.get('zerobroker') === '1',
        includeBrokerVat: p.has('vat') ? p.get('vat') !== '0' : true,
        includeMortgageAdmin: p.get('madmin') === '1'
      });
    }
  }
  try {
    const raw = localStorage.getItem(STATE_KEY);
    if (raw) return sanitizeState(JSON.parse(raw));
  } catch {}
  return { ...DEFAULTS };
}

function buildShareURL() {
  const base = location.protocol === 'file:'
    ? 'https://peterkuo.github.io/ae-dld-buy/'
    : location.origin + location.pathname;
  const params = new URLSearchParams({
    price: String(state.price),
    residency: state.residency,
    purpose: state.purpose,
    financing: state.financing,
    down: String(state.downPaymentPct),
    offplan: state.offPlan ? '1' : '0',
    zerobroker: state.zeroBroker ? '1' : '0',
    vat: state.includeBrokerVat ? '1' : '0',
    madmin: state.includeMortgageAdmin ? '1' : '0'
  });
  return `${base}#${params.toString()}`;
}

function formatTemplate(str, vars) {
  return String(str || '').replace(/\{(\w+)\}/g, (_, k) => (vars[k] ?? ''));
}

function setMobileTab(tab) {
  activeTab = tab === 'breakdown' ? 'breakdown' : 'inputs';
  el('tabInputs').setAttribute('aria-selected', String(activeTab === 'inputs'));
  el('tabBreakdown').setAttribute('aria-selected', String(activeTab === 'breakdown'));
  el('inputsPanel').classList.toggle('tab-inactive', activeTab !== 'inputs');
  el('resultPanel').classList.toggle('tab-inactive', activeTab !== 'breakdown');
}

// Validate the complete amount before parsing, saving or sharing it.
function validPrice() {
  const input = document.getElementById('priceInput');
  const raw = input.value.trim();
  const valid = /^(?:\d+|\d{1,3}(?:,\d{3})+)(?:\.\d{1,2})?$/.test(raw);
  if (input.getAttribute('aria-invalid') === String(!valid)) return valid;
  input.setAttribute('aria-invalid', String(!valid));
  input.style.outline = valid ? '' : '2px solid currentColor';
  let hint = document.getElementById('amountFormatHint');
  if (!hint) {
    hint = document.createElement('small');
    hint.id = 'amountFormatHint';
    hint.setAttribute('role', 'alert');
    hint.textContent = '⚠ 1234.56';
    input.parentElement.after(hint);
    input.setAttribute('aria-errormessage', hint.id);
  }
  hint.hidden = valid;
  for (const node of document.querySelectorAll('#resultPanel, #stickyClosingVal, #stickyCashVal, #ltvCapNote')) {
    if (valid) node.style.removeProperty('display');
    else node.style.setProperty('display', 'none', 'important');
  }
  for (const button of document.querySelectorAll('#shareResult, #copySummary, #printBtn, #tabBreakdown')) button.disabled = !valid;
  return valid;
}

function render() {
  if (!validPrice()) return;
  const code = currentLang();
  const t = messages[code];
  const res = window.DubaiDLD.calculateDubaiClosingCosts(state);
  const cfg = res.config;

  // Keep state downPaymentPct synced to enforced CBUAE floor when mortgage is selected
  if (cfg.financing === 'mortgage') {
    state.downPaymentPct = cfg.downPaymentPct;
  }

  // Law reviewDue banner
  if (lawReviewBanner) {
    lawReviewBanner.hidden = !window.DubaiDLD.isLawReviewDue();
  }

  // Sync segmented radio buttons
  for (const btn of document.querySelectorAll('#residencyGroup [data-residency]')) {
    btn.setAttribute('aria-checked', String(btn.dataset.residency === cfg.residency));
  }
  for (const btn of document.querySelectorAll('#purposeGroup [data-purpose]')) {
    btn.setAttribute('aria-checked', String(btn.dataset.purpose === cfg.purpose));
  }
  for (const btn of document.querySelectorAll('#financingGroup [data-financing]')) {
    btn.setAttribute('aria-checked', String(btn.dataset.financing === cfg.financing));
  }

  // Price preset pills
  for (const btn of document.querySelectorAll('.preset-row [data-price]')) {
    btn.setAttribute('aria-pressed', String(Number(btn.dataset.price) === cfg.priceAed));
  }

  // Down payment group visibility & controls
  const downGroup = el('downPaymentGroup');
  const isMortgage = cfg.financing === 'mortgage';
  downGroup.hidden = !isMortgage;
  if (isMortgage) {
    el('ltvCapNote').textContent = code === 'ar'
      ? `الحد الأقصى \u2066${cfg.maxLtvPct}%\u2069`
      : `CBUAE max ${cfg.maxLtvPct}% LTV`;
    el('downMinBtn').textContent = `${t.downMinTag} (${cfg.minDownPct}%)`;
    el('downMinBtn').setAttribute('aria-pressed', String(cfg.downPaymentPct === cfg.minDownPct));
    for (const btn of document.querySelectorAll('.down-presets [data-down]')) {
      if (btn.dataset.down === 'min') continue;
      const val = Number(btn.dataset.down);
      btn.disabled = val < cfg.minDownPct;
      btn.setAttribute('aria-pressed', String(cfg.downPaymentPct === val));
    }
    downPctInput.min = String(cfg.minDownPct);
    if (document.activeElement !== downPctInput) {
      downPctInput.value = String(cfg.downPaymentPct);
    }
  }

  // Variant switches
  el('toggleOffPlan').setAttribute('aria-checked', String(cfg.offPlan));
  el('toggleZeroBroker').setAttribute('aria-checked', String(cfg.zeroBroker));
  el('toggleBrokerVat').setAttribute('aria-checked', String(cfg.includeBrokerVat));
  el('toggleBrokerVat').disabled = cfg.zeroBroker;
  el('toggleMortgageAdmin').setAttribute('aria-checked', String(cfg.includeMortgageAdmin));
  el('toggleMortgageAdmin').disabled = !isMortgage;

  // Hero & metrics
  const closingStr = formatAED(res.closingCostsAed);
  const cashStr = formatAED(res.totalCashNeededAed);
  el('heroClosing').textContent = closingStr;
  el('stickyClosingVal').textContent = closingStr;
  el('stickyCashVal').textContent = cashStr;
  el('closingPctPill').textContent = formatTemplate(t.heroPctOfPrice, { pct: res.closingPct.toFixed(2) });
  el('ltvPill').textContent = isMortgage
    ? formatTemplate(t.heroLtvPill, { ltv: cfg.maxLtvPct })
    : t.heroCashPill;

  el('metricLoanLabel').textContent = isMortgage
    ? formatTemplate(t.metricLoan, { ltv: res.actualLtvPct })
    : t.metricCashLoan;
  el('metricLoanValue').textContent = formatAED(res.loanAed);
  el('metricDownLabel').textContent = formatTemplate(t.metricDown, { pct: res.actualDownPct });
  el('metricDownValue').textContent = formatAED(res.downPaymentAed);
  el('metricCashValue').textContent = cashStr;

  // Breakdown rows
  const trusteeBasis = res.trusteeTier === 'under500k'
    ? t.rowTrusteeUnder
    : res.trusteeTier === 'offplan'
      ? t.rowTrusteeOffplan
      : t.rowTrusteePlus;
  const brokerBasis = cfg.zeroBroker
    ? t.rowBrokerZero
    : cfg.includeBrokerVat ? t.rowBrokerVat : t.rowBrokerNoVat;
  const mortgageBasis = isMortgage ? t.rowMortgageBasis : t.rowMortgageZero;

  const rows = [
    { label: t.rowDld, basis: t.rowDldBasis, amount: formatAED(res.dldFeeAed) },
    { label: cfg.offPlan ? t.rowOqood : t.rowTitleDeed, basis: t.rowTitleBasis, amount: formatAED(res.titleDeedAed) },
    { label: t.rowTrustee, basis: trusteeBasis, amount: formatAED(res.trusteeTotalAed) },
    { label: t.rowBroker, basis: brokerBasis, amount: formatAED(res.brokerTotalAed) },
    { label: t.rowMortgageReg, basis: mortgageBasis, amount: formatAED(res.mortgageRegAed) }
  ];
  if (cfg.includeMortgageAdmin && isMortgage && res.loanFils > 0) {
    rows.push({
      label: t.rowMortgageAdmin,
      basis: t.rowMortgageAdminBasis,
      amount: formatAED(res.mortgageAdminAed)
    });
  }

  const tbody = el('breakdownBody');
  tbody.textContent = '';
  for (const r of rows) {
    const tr = document.createElement('tr');
    const td1 = document.createElement('td');
    td1.textContent = r.label;
    const td2 = document.createElement('td');
    td2.textContent = r.basis;
    const td3 = document.createElement('td');
    td3.className = 'num';
    td3.dir = 'ltr';
    td3.textContent = r.amount;
    tr.append(td1, td2, td3);
    tbody.append(tr);
  }
  el('tableTotal').textContent = closingStr;

  // Print metadata summary
  const resText = cfg.residency === 'uae' ? t.resUae : t.resExpat;
  const purpText = cfg.purpose === 'investment' ? t.purposeInvest : t.purposeFirst;
  const finText = isMortgage ? `${t.finMortgage} (${res.actualLtvPct}% LTV)` : t.finCash;
  el('printMeta').textContent = `${t.printInputsHeading}: ${formatAED(res.priceAed)} · ${resText} · ${purpText} · ${finText}`;

  // Contextual notices
  const noticesEl = el('notices');
  noticesEl.textContent = '';
  const noteConfig = {
    over5m_ltv_drop: {
      warn: true,
      text: formatTemplate(t.noteOver5m, { ltv: cfg.maxLtvPct, minDown: cfg.minDownPct })
    },
    under500k_trustee: { warn: false, text: t.noteUnder500k },
    offplan_50_ltv: { warn: false, text: t.noteOffplan },
    cbuae_upfront_costs: { warn: false, text: t.noteCbuaeUpfront }
  };
  for (const key of res.notes) {
    const item = noteConfig[key];
    if (!item) continue;
    const div = document.createElement('div');
    div.className = item.warn ? 'notice-item notice-warn' : 'notice-item';
    div.textContent = item.text;
    noticesEl.append(div);
  }
}

function buildSummaryText() {
  const code = currentLang();
  const t = messages[code];
  const res = window.DubaiDLD.calculateDubaiClosingCosts(state);
  const financingLine = res.config.financing === 'mortgage'
    ? `${formatTemplate(t.metricLoan, { ltv: res.actualLtvPct })}: ${formatAED(res.loanAed)} | ${formatTemplate(t.metricDown, { pct: res.actualDownPct })}: ${formatAED(res.downPaymentAed)}`
    : `${t.finCash}: ${formatAED(res.priceAed)}`;
  const mortgagePart = res.config.includeMortgageAdmin && res.mortgageAdminFils > 0
    ? `${formatAED(res.mortgageRegAed)} (+ ${formatAED(res.mortgageAdminAed)} admin)`
    : formatAED(res.mortgageRegAed);
  return formatTemplate(t.summaryTemplate, {
    price: formatAED(res.priceAed),
    dld: formatAED(res.dldFeeAed),
    titleDeed: formatAED(res.titleDeedAed),
    trustee: formatAED(res.trusteeTotalAed),
    broker: formatAED(res.brokerTotalAed),
    mortgageReg: mortgagePart,
    closing: formatAED(res.closingCostsAed),
    closingPct: res.closingPct.toFixed(2),
    financingLine,
    cash: formatAED(res.totalCashNeededAed)
  });
}

function applyState(nextState, options = {}) {
  state = sanitizeState(nextState);
  if (options.syncInputs) {
    priceInput.value = formatInputPrice(state.price);
    downPctInput.value = String(state.downPaymentPct);
  }
  if (options.save !== false) saveState();
  render();
}

// Language setup (R127: inside Help dialog)
let choice = matchLanguage(new URLSearchParams(location.search).get('lang'));
try { choice ||= matchLanguage(localStorage.getItem(LANG_KEY)); } catch {}
el('version').textContent = RELEASE;
language.add(new Option('', 'auto'));
for (const [code, text] of Object.entries(messages)) language.add(new Option(text.name, code));

function translate() {
  const code = currentLang();
  const t = messages[code];
  document.documentElement.lang = code;
  document.documentElement.dir = code === 'ar' ? 'rtl' : 'ltr';
  language.options[0].textContent = t.auto;
  language.value = choice || 'auto';
  for (const id of ['language', 'help', 'close', 'clearPrice']) {
    const node = el(id);
    if (node) node.setAttribute('aria-label', t[id]);
  }
  for (const node of document.querySelectorAll('[data-text]')) {
    if (t[node.dataset.text]) node.textContent = t[node.dataset.text];
  }
  const moreApps = el('moreApps');
  if (moreApps) moreApps.setAttribute('aria-label', t.moreAppsAria);
  const fb = el('feedback');
  if (fb) {
    const ver = typeof RELEASE === 'string' ? RELEASE : '';
    const params = new URLSearchParams({ app: 'ae-dld-buy', v: ver, lang: code });
    fb.setAttribute('href', 'https://peterkuo.github.io/webApps/feedback/?' + params.toString());
  }
  render();
}

language.onchange = () => {
  choice = matchLanguage(language.value);
  try {
    if (choice) localStorage.setItem(LANG_KEY, choice);
    else localStorage.removeItem(LANG_KEY);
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

// Mobile tab switching
el('tabInputs').onclick = () => setMobileTab('inputs');
el('tabBreakdown').onclick = () => setMobileTab('breakdown');

// Inputs wiring
function updatePriceAndTrackMinDown(nextPrice, syncInputs) {
  const prevMin = 100 - window.DubaiDLD.getMaxLtvPct(state);
  const nextMin = 100 - window.DubaiDLD.getMaxLtvPct({ ...state, price: nextPrice });
  const nextDown = state.downPaymentPct === prevMin ? nextMin : state.downPaymentPct;
  applyState({ ...state, price: nextPrice, downPaymentPct: nextDown }, { syncInputs, save: true });
}

priceInput.oninput = () => {
  if (!validPrice()) return;
  const parsed = parsePriceText(priceInput.value);
  updatePriceAndTrackMinDown(parsed, false);
};

priceInput.onblur = () => {
  if (!validPrice()) return;
  priceInput.value = formatInputPrice(state.price);
};

el('clearPrice').onclick = () => {
  priceInput.value = '';
  updatePriceAndTrackMinDown(0, false);
  priceInput.focus();
};

for (const btn of document.querySelectorAll('.preset-row [data-price]')) {
  btn.onclick = () => {
    const nextPrice = Number(btn.dataset.price);
    updatePriceAndTrackMinDown(nextPrice, true);
  };
}

for (const btn of document.querySelectorAll('#residencyGroup [data-residency]')) {
  btn.onclick = () => {
    const nextRes = btn.dataset.residency;
    const prevMin = 100 - window.DubaiDLD.getMaxLtvPct(state);
    const nextMin = 100 - window.DubaiDLD.getMaxLtvPct({ ...state, residency: nextRes });
    const nextDown = state.downPaymentPct === prevMin ? nextMin : state.downPaymentPct;
    applyState({ ...state, residency: nextRes, downPaymentPct: nextDown }, { syncInputs: true, save: true });
  };
}

for (const btn of document.querySelectorAll('#purposeGroup [data-purpose]')) {
  btn.onclick = () => {
    const nextPurpose = btn.dataset.purpose;
    const prevMin = 100 - window.DubaiDLD.getMaxLtvPct(state);
    const nextMin = 100 - window.DubaiDLD.getMaxLtvPct({ ...state, purpose: nextPurpose });
    const nextDown = state.downPaymentPct === prevMin ? nextMin : state.downPaymentPct;
    applyState({ ...state, purpose: nextPurpose, downPaymentPct: nextDown }, { syncInputs: true, save: true });
  };
}

for (const btn of document.querySelectorAll('#financingGroup [data-financing]')) {
  btn.onclick = () => {
    const nextFin = btn.dataset.financing;
    const minDown = 100 - window.DubaiDLD.getMaxLtvPct(state);
    const nextDown = nextFin === 'cash' ? 100 : (state.downPaymentPct >= 100 ? minDown : state.downPaymentPct);
    applyState({ ...state, financing: nextFin, downPaymentPct: nextDown }, { syncInputs: true, save: true });
  };
}

el('downMinBtn').onclick = () => {
  const minDown = 100 - window.DubaiDLD.getMaxLtvPct(state);
  applyState({ ...state, downPaymentPct: minDown }, { syncInputs: true, save: true });
};

for (const btn of document.querySelectorAll('.down-presets [data-down]')) {
  if (btn.dataset.down === 'min') continue;
  btn.onclick = () => {
    applyState({ ...state, downPaymentPct: Number(btn.dataset.down) }, { syncInputs: true, save: true });
  };
}

downPctInput.oninput = () => {
  const raw = Number(downPctInput.value);
  if (!Number.isFinite(raw)) return;
  const minDown = 100 - window.DubaiDLD.getMaxLtvPct(state);
  state.downPaymentPct = Math.min(99, Math.max(minDown, Math.round(raw)));
  saveState();
  render();
};

downPctInput.onblur = () => {
  downPctInput.value = String(state.downPaymentPct);
};

function toggleVariant(key) {
  const next = { ...state, [key]: !state[key] };
  if (key === 'offPlan') {
    const prevMin = 100 - window.DubaiDLD.getMaxLtvPct(state);
    const nextMin = 100 - window.DubaiDLD.getMaxLtvPct(next);
    if (state.downPaymentPct === prevMin || next.downPaymentPct < nextMin) {
      next.downPaymentPct = nextMin;
    }
  }
  applyState(next, { syncInputs: true, save: true });
}

el('toggleOffPlan').onclick = () => toggleVariant('offPlan');
el('toggleZeroBroker').onclick = () => toggleVariant('zeroBroker');
el('toggleBrokerVat').onclick = () => toggleVariant('includeBrokerVat');
el('toggleMortgageAdmin').onclick = () => toggleVariant('includeMortgageAdmin');

// Action bar
async function copyText(text) {
  if (navigator.clipboard && typeof navigator.clipboard.writeText === 'function') {
    try {
      await navigator.clipboard.writeText(text);
      return true;
    } catch {}
  }
  try {
    const area = document.createElement('textarea');
    area.value = text;
    area.setAttribute('readonly', '');
    area.style.position = 'fixed';
    area.style.opacity = '0';
    document.body.append(area);
    area.select();
    const ok = document.execCommand('copy');
    area.remove();
    return ok;
  } catch {
    return false;
  }
}

el('copySummary').onclick = async () => {
  const t = messages[currentLang()];
  const ok = await copyText(buildSummaryText());
  showToast(ok ? t.copiedToast : t.copyFailed);
};

el('shareResult').onclick = async () => {
  const t = messages[currentLang()];
  const shareUrl = buildShareURL();
  const title = document.title;
  const text = buildSummaryText();
  if (typeof navigator.share === 'function') {
    try {
      await navigator.share({ title, text, url: shareUrl });
      return;
    } catch (err) {
      if (err && err.name === 'AbortError') return;
    }
  }
  const ok = await copyText(`${text}\n${shareUrl}`);
  showToast(ok ? t.shareCopied : t.shareFailed);
};

el('printBtn').onclick = () => {
  if (typeof window.print === 'function') window.print();
};

el('resetBtn').onclick = () => {
  const t = messages[currentLang()];
  const previous = { ...state };
  applyState({ ...DEFAULTS }, { syncInputs: true, save: true });
  showToast(t.resetToast, { undoState: previous, durationMs: 3600 });
};

el('recoverBtn').onclick = () => {
  try { localStorage.removeItem(STATE_KEY); } catch {}
  if (errorBanner) errorBanner.hidden = true;
  applyState({ ...DEFAULTS }, { syncInputs: true, save: true });
};

// Initialize
state = loadInitialState();
priceInput.value = formatInputPrice(state.price);
downPctInput.value = String(state.downPaymentPct);
setMobileTab('inputs');
translate();
