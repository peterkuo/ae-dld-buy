import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { createRequire } from 'node:module';
import { fileURLToPath } from 'node:url';
import { createCalculatorEngine } from './calculator-kit/runtime/engine.mjs';
import { validateDirectoryNames } from './directory-names.mjs';

const require = createRequire(import.meta.url);
const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const read = rel => fs.readFileSync(path.join(root, rel), 'utf8');

const calc = require(path.join(root, 'calc.js'));
const shell = require(path.join(root, 'calc-shell.js'));
const descriptor = require(path.join(root, 'calc-descriptor.js'));
const descriptorJson = JSON.parse(read('tools/calculator-kit/descriptor.json'));
const oracles = JSON.parse(read('tools/oracles/index.json'));
const { messages } = require(path.join(root, 'locales.js'));

const BASE_DEFAULTS = Object.fromEntries(descriptor.inputs.map(f => [f.id, String(f.default)]));

test('R219 test scope is versioned, linked and confirmed', () => {
  const profile = JSON.parse(read('tools/test-profile.json'));
  assert.equal(profile.status, 'confirmed');
  assert.equal(profile.checkedVersion, 'v003');
  assert.ok(Array.isArray(profile.tasks) && profile.tasks.length >= 1);
  assert.match(read('docs/HANDOFF.md'), /test-profile\.json/);
  validateDirectoryNames(JSON.parse(read('tools/directory-names.json')));
});

test('HTML invariants, zero inline styles, mobile first-screen 3 metrics, manual copy box, and SHA-256 CSP offline bundle', () => {
  const html = read('index.html');
  assert.match(html, /<html\b[^>]*\blang="en"[^>]*\bdata-region="AE"/);
  assert.doesNotMatch(html, /\sstyle="/);
  assert.match(html, /<dialog\b[^>]*\bid="aboutDialog"[^>]*\baria-labelledby="aboutTitle"/);
  assert.match(html, /id="msClosingVal"/);
  assert.match(html, /id="msDldVal"/);
  assert.match(html, /id="msUpfrontVal"/);
  assert.match(html, /id="manualCopyBox"/);
  const offline = read('offline.html');
  assert.match(offline, /Content-Security-Policy/);
  assert.match(offline, /sha256-/);
  assert.doesNotMatch(offline, /unsafe-inline/i);
  assert.deepStrictEqual(descriptor, descriptorJson);
});

test('Trilingual en + ar + zh-TW dictionary completeness (including update & recovery keys)', () => {
  const enKeys = Object.keys(messages.en).sort();
  const arKeys = Object.keys(messages.ar).sort();
  const zhKeys = Object.keys(messages['zh-TW']).sort();
  assert.deepStrictEqual(arKeys, enKeys);
  assert.deepStrictEqual(zhKeys, enKeys);
  const html = read('index.html');
  for (const [, field] of html.matchAll(/data-text="([^"]+)"/g)) {
    assert.ok(messages.en[field], `Missing en.${field}`);
    assert.ok(messages.ar[field], `Missing ar.${field}`);
    assert.ok(messages['zh-TW'][field], `Missing zh-TW.${field}`);
  }
  for (const k of ['checking', 'latest', 'updated', 'updateFailed', 'conflictNotice', 'corruptNotice', 'clearFailedNotice', 'clearCorruptOnly', 'manualCopyLabel']) {
    assert.ok(messages.en[k] && messages.ar[k] && messages['zh-TW'][k], `missing key ${k}`);
  }
});

test('T1-URGENT statutory regression guards: exact AED 500,000 trustee cliff & mandatory AED 290 mortgage admin', () => {
  const at500k = calc.computeAeDldBuy({ ...BASE_DEFAULTS, purchasePriceAed: '500000.00' }, { evaluationDate: '2026-06-01' });
  assert.equal(at500k.ok, true);
  assert.equal(at500k.trusteeFeeInclVatAed, 210000, 'AED 500,000.00 exact must pay lower trustee fee AED 2,100 incl. VAT');
  assert.equal(at500k.isLowerTrusteeTier, true);

  const above500k = calc.computeAeDldBuy({ ...BASE_DEFAULTS, purchasePriceAed: '500000.01' }, { evaluationDate: '2026-06-01' });
  assert.equal(above500k.ok, true);
  assert.equal(above500k.trusteeFeeInclVatAed, 420000, 'AED 500,000.01 must pay higher trustee fee AED 4,200 incl. VAT');
  assert.equal(above500k.isLowerTrusteeTier, false);

  const financed = calc.computeAeDldBuy({ ...BASE_DEFAULTS, purchasePriceAed: '2000000.00', mortgageLoanAed: '1600000.00' }, { evaluationDate: '2026-06-01' });
  assert.equal(financed.ok, true);
  assert.equal(financed.mortgageRegFeeAed, 429000, 'AED 1.6M mortgage must include AED 290 admin fee (4,000 + 290 = 4,290)');
});

test('All 34 independent-hand-calculation Oracles match BOTH computeAeDldBuy AND native descriptor engine', () => {
  const engine = createCalculatorEngine(descriptor);
  assert.ok(oracles.cases.length >= 34);
  for (const c of oracles.cases) {
    assert.equal(c.origin, 'independent-hand-calculation');
    const opt = { evaluationDate: c.evaluationDate };
    const a = calc.computeAeDldBuy(c.input, opt);
    assert.equal(a.ok, true, `calc.js failed on ${c.id}: ${a.reason}`);
    const bRes = engine.evaluate(c.input, opt);
    assert.ok(bRes && bRes.snapshot && bRes.snapshot.outputs, `descriptor engine failed on ${c.id}`);
    const b = bRes.snapshot.outputs;
    for (const [k, exp] of Object.entries(c.expected)) {
      if (typeof exp === 'number') {
        assert.strictEqual(typeof a[k], 'number', `calc.js type mismatch ${c.id}.${k} (got ${typeof a[k]})`);
        assert.strictEqual(a[k], exp, `calc.js mismatch ${c.id}.${k}`);
        assert.strictEqual(Number(b[k]), exp, `descriptor mismatch ${c.id}.${k}`);
      } else {
        assert.strictEqual(a[k], exp, `calc.js mismatch ${c.id}.${k}`);
        assert.strictEqual(b[k], exp, `descriptor mismatch ${c.id}.${k}`);
      }
    }
  }
});

test('Dual-layer input validation rejects malformed dates, out-of-window dates, grouped/3-decimal AED, loan > price, and invalid enums', () => {
  const engine = createCalculatorEngine(descriptor);

  const badCases = [
    [{ ...BASE_DEFAULTS, purchasePriceAed: '0.00' }, '2026-06-01'],
    [{ ...BASE_DEFAULTS, purchasePriceAed: '-1.00' }, '2026-06-01'],
    [{ ...BASE_DEFAULTS, purchasePriceAed: '500000000.01' }, '2026-06-01'],
    [{ ...BASE_DEFAULTS, purchasePriceAed: '2,000,000.00' }, '2026-06-01'],
    [{ ...BASE_DEFAULTS, purchasePriceAed: '2000000.123' }, '2026-06-01'],
    [{ ...BASE_DEFAULTS, mortgageLoanAed: '-1.00' }, '2026-06-01'],
    [{ ...BASE_DEFAULTS, mortgageLoanAed: '2000000.01' }, '2026-06-01'],
    [{ ...BASE_DEFAULTS, mortgageLoanAed: '1,600,000.00' }, '2026-06-01'],
    [{ ...BASE_DEFAULTS, propertyType: 'commercial' }, '2026-06-01'],
    [{ ...BASE_DEFAULTS, buyerResidency: 'gcc' }, '2026-06-01'],
    [{ ...BASE_DEFAULTS, purchasePurpose: 'commercial' }, '2026-06-01'],
    [{ ...BASE_DEFAULTS, brokerCommission: '1pct' }, '2026-06-01'],
    [{ ...BASE_DEFAULTS }, '2026-02-30'],
    [{ ...BASE_DEFAULTS }, '2025-12-31'],
    [{ ...BASE_DEFAULTS }, '2027-01-01']
  ];

  for (const [inp, dt] of badCases) {
    assert.equal(calc.computeAeDldBuy(inp, { evaluationDate: dt }).ok, false, `calc.js should reject ${JSON.stringify(inp)} @ ${dt}`);
    assert.equal(engine.evaluate(inp, { evaluationDate: dt }).actionsAllowed, false, `native engine should reject ${JSON.stringify(inp)} @ ${dt}`);
  }
});

test('Shell CSV formula-injection guard, clean share URL, and V2 storage opt-in/clear invariants', () => {
  assert.equal(shell.escapeCsvCell('=1+1'), `"'=1+1"`);
  assert.equal(shell.escapeCsvCell('+SUM(A1)'), `"'+SUM(A1)"`);
  assert.equal(shell.getCleanShareUrl('ae-dld-buy', { protocol: 'file:', origin: 'null', pathname: '/x' }), 'https://peterkuo.github.io/ae-dld-buy/');
  assert.equal(shell.getCleanShareUrl('ae-dld-buy', { protocol: 'https:', origin: 'https://example.test', pathname: '/ae-dld-buy/' }), 'https://example.test/ae-dld-buy/');
  assert.equal(calc.isValidStateV2(null), false);
  assert.equal(calc.isValidStateV2({ ...BASE_DEFAULTS, propertyType: 'invalid' }), false);
  assert.equal(calc.isValidStateV2(BASE_DEFAULTS), true);
  assert.equal(Object.keys(calc.PRESETS).length, 4);
  for (const [k, p] of Object.entries(calc.PRESETS)) {
    assert.equal(calc.computeAeDldBuy(p).ok, true, `Preset ${k} must evaluate cleanly`);
  }
});
