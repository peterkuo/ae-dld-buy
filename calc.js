'use strict';

// Dubai Land Department (DLD) closing costs & UAE Central Bank (CBUAE) LTV calculation engine.
// All monetary amounts are computed in integer fils (1 AED = 100 fils) for zero-tail-error conservation.

(function (root) {
  const LAW_META = Object.freeze({
    region: 'AE',
    taxYear: '2025-2026',
    effectiveFrom: '2025-01-01',
    reviewDue: '2027-06-30',
    authority: 'Dubai Land Department (DLD) & Central Bank of the UAE (CBUAE)',
    officialUrl: 'https://dubailand.gov.ae/en/eservices/real-estate-registration/'
  });

  const MAX_PRICE_AED = 500_000_000;
  const DEFAULT_PRICE_AED = 2_000_000;
  const DLD_RATE_BPS = 400; // 4.00%
  const TITLE_DEED_FILS = 58_000; // AED 580
  const TRUSTEE_THRESHOLD_FILS = 50_000_000; // AED 500,000
  const TRUSTEE_UNDER_500K_FILS = 200_000; // AED 2,000
  const TRUSTEE_500K_PLUS_FILS = 400_000; // AED 4,000
  const BROKER_RATE_BPS = 200; // 2.00%
  const VAT_RATE_PCT = 5; // 5% UAE VAT
  const MORTGAGE_REG_BPS = 25; // 0.25%
  const MORTGAGE_ADMIN_FILS = 29_000; // Optional AED 290 DLD admin/knowledge fee
  const LTV_CLIFF_AED = 5_000_000;

  function parseUtcDateEnd(isoDate) {
    const m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(String(isoDate || ''));
    if (!m) return NaN;
    return Date.UTC(Number(m[1]), Number(m[2]) - 1, Number(m[3]), 23, 59, 59, 999);
  }

  function isLawReviewDue(nowMs = Date.now()) {
    const dueMs = parseUtcDateEnd(LAW_META.reviewDue);
    if (!Number.isFinite(dueMs)) return false;
    return Number(nowMs) > dueMs;
  }

  function clampPriceAed(val, fallback = DEFAULT_PRICE_AED) {
    const num = Number(val);
    if (!Number.isFinite(num) || num < 0) return fallback;
    return Math.min(MAX_PRICE_AED, Math.round(num * 100) / 100);
  }

  function toFils(aed) {
    return Math.round(clampPriceAed(aed, 0) * 100);
  }

  function fromFils(fils) {
    return Math.round(fils) / 100;
  }

  function getMaxLtvPct(options = {}) {
    const residency = options.residency === 'uae' ? 'uae' : 'expat';
    const purpose = options.purpose === 'investment' ? 'investment' : 'first';
    const offPlan = Boolean(options.offPlan);
    const priceAed = clampPriceAed(options.price, DEFAULT_PRICE_AED);

    if (offPlan) return 50;
    if (purpose === 'investment') {
      return residency === 'uae' ? 65 : 60;
    }
    if (priceAed <= LTV_CLIFF_AED) {
      return residency === 'uae' ? 85 : 80;
    }
    return residency === 'uae' ? 70 : 65;
  }

  function normalizeInput(input = {}) {
    const priceAed = clampPriceAed(input.price, DEFAULT_PRICE_AED);
    const residency = input.residency === 'uae' ? 'uae' : 'expat';
    const purpose = input.purpose === 'investment' ? 'investment' : 'first';
    const financing = input.financing === 'cash' ? 'cash' : 'mortgage';
    const offPlan = Boolean(input.offPlan);
    const zeroBroker = Boolean(input.zeroBroker);
    const includeBrokerVat = input.includeBrokerVat === undefined ? true : Boolean(input.includeBrokerVat);
    const includeMortgageAdmin = Boolean(input.includeMortgageAdmin);

    const maxLtvPct = getMaxLtvPct({ price: priceAed, residency, purpose, offPlan });
    const minDownPct = 100 - maxLtvPct;

    let downPaymentPct = Number(input.downPaymentPct);
    if (!Number.isFinite(downPaymentPct)) {
      downPaymentPct = minDownPct;
    }
    downPaymentPct = Math.round(downPaymentPct);
    if (financing === 'cash') {
      downPaymentPct = 100;
    } else {
      downPaymentPct = Math.min(99, Math.max(minDownPct, downPaymentPct));
    }

    return {
      priceAed,
      residency,
      purpose,
      financing,
      offPlan,
      zeroBroker,
      includeBrokerVat,
      includeMortgageAdmin,
      maxLtvPct,
      minDownPct,
      downPaymentPct
    };
  }

  function calculateDubaiClosingCosts(rawInput = {}) {
    const cfg = normalizeInput(rawInput);
    const priceFils = toFils(cfg.priceAed);
    const hasPrice = priceFils > 0;

    // 1. DLD Transfer Fee (4%)
    const dldFeeFils = hasPrice ? Math.round((priceFils * DLD_RATE_BPS) / 10_000) : 0;

    // 2. Title Deed / Oqood Issuance (AED 580)
    const titleDeedFils = hasPrice ? TITLE_DEED_FILS : 0;

    // 3. Registration Trustee Fee (AED 2,000 if < 500k, AED 4,000 if >= 500k, + 5% VAT; 0 if off-plan developer reg)
    let trusteeBaseFils = 0;
    let trusteeTier = 'none';
    if (hasPrice && !cfg.offPlan) {
      if (priceFils < TRUSTEE_THRESHOLD_FILS) {
        trusteeBaseFils = TRUSTEE_UNDER_500K_FILS;
        trusteeTier = 'under500k';
      } else {
        trusteeBaseFils = TRUSTEE_500K_PLUS_FILS;
        trusteeTier = '500kPlus';
      }
    } else if (hasPrice && cfg.offPlan) {
      trusteeTier = 'offplan';
    }
    const trusteeVatFils = Math.round((trusteeBaseFils * VAT_RATE_PCT) / 100);
    const trusteeTotalFils = trusteeBaseFils + trusteeVatFils;

    // 4. Broker Fee (2% + optional 5% VAT, or 0% direct developer)
    const brokerBaseFils = (hasPrice && !cfg.zeroBroker) ? Math.round((priceFils * BROKER_RATE_BPS) / 10_000) : 0;
    const brokerVatFils = cfg.includeBrokerVat ? Math.round((brokerBaseFils * VAT_RATE_PCT) / 100) : 0;
    const brokerTotalFils = brokerBaseFils + brokerVatFils;

    // 5. Financing & Mortgage Registration (0.25% of loan amount)
    const actualDownPct = cfg.financing === 'cash' ? 100 : cfg.downPaymentPct;
    const actualLtvPct = 100 - actualDownPct;
    const downPaymentFils = cfg.financing === 'cash'
      ? priceFils
      : Math.round((priceFils * actualDownPct) / 100);
    const loanFils = priceFils - downPaymentFils; // Exact conservation: downPaymentFils + loanFils === priceFils

    const mortgageRegFils = (cfg.financing === 'mortgage' && loanFils > 0)
      ? Math.round((loanFils * MORTGAGE_REG_BPS) / 10_000)
      : 0;
    const mortgageAdminFils = (cfg.financing === 'mortgage' && loanFils > 0 && cfg.includeMortgageAdmin)
      ? MORTGAGE_ADMIN_FILS
      : 0;
    const mortgageTotalFils = mortgageRegFils + mortgageAdminFils;

    // Exact sum of itemized fees in integer fils
    const closingCostsFils = dldFeeFils + titleDeedFils + trusteeTotalFils + brokerTotalFils + mortgageTotalFils;
    const totalCashNeededFils = downPaymentFils + closingCostsFils;
    const totalOutlayFils = priceFils + closingCostsFils;
    const closingPct = priceFils > 0 ? (closingCostsFils / priceFils) * 100 : 0;

    // Contextual statutory notes
    const notes = [];
    if (hasPrice && cfg.financing === 'mortgage' && !cfg.offPlan && cfg.purpose === 'first' && cfg.priceAed > LTV_CLIFF_AED) {
      notes.push('over5m_ltv_drop');
    }
    if (hasPrice && !cfg.offPlan && priceFils < TRUSTEE_THRESHOLD_FILS) {
      notes.push('under500k_trustee');
    }
    if (cfg.offPlan) {
      notes.push('offplan_50_ltv');
    }
    if (cfg.financing === 'mortgage' && hasPrice) {
      notes.push('cbuae_upfront_costs');
    }

    return {
      config: cfg,
      priceFils,
      dldFeeFils,
      titleDeedFils,
      trusteeBaseFils,
      trusteeVatFils,
      trusteeTotalFils,
      trusteeTier,
      brokerBaseFils,
      brokerVatFils,
      brokerTotalFils,
      downPaymentFils,
      loanFils,
      actualDownPct,
      actualLtvPct,
      mortgageRegFils,
      mortgageAdminFils,
      mortgageTotalFils,
      closingCostsFils,
      totalCashNeededFils,
      totalOutlayFils,
      closingPct,
      notes,
      // AED convenience fields
      priceAed: fromFils(priceFils),
      dldFeeAed: fromFils(dldFeeFils),
      titleDeedAed: fromFils(titleDeedFils),
      trusteeBaseAed: fromFils(trusteeBaseFils),
      trusteeVatAed: fromFils(trusteeVatFils),
      trusteeTotalAed: fromFils(trusteeTotalFils),
      brokerBaseAed: fromFils(brokerBaseFils),
      brokerVatAed: fromFils(brokerVatFils),
      brokerTotalAed: fromFils(brokerTotalFils),
      downPaymentAed: fromFils(downPaymentFils),
      loanAed: fromFils(loanFils),
      mortgageRegAed: fromFils(mortgageRegFils),
      mortgageAdminAed: fromFils(mortgageAdminFils),
      mortgageTotalAed: fromFils(mortgageTotalFils),
      closingCostsAed: fromFils(closingCostsFils),
      totalCashNeededAed: fromFils(totalCashNeededFils),
      totalOutlayAed: fromFils(totalOutlayFils)
    };
  }

  const api = {
    LAW_META,
    MAX_PRICE_AED,
    DEFAULT_PRICE_AED,
    LTV_CLIFF_AED,
    isLawReviewDue,
    clampPriceAed,
    toFils,
    fromFils,
    getMaxLtvPct,
    normalizeInput,
    calculateDubaiClosingCosts
  };

  if (typeof module !== 'undefined' && module.exports) {
    module.exports = api;
  }
  root.DubaiDLD = api;
})(typeof globalThis !== 'undefined' ? globalThis : window);
