'use strict';

// Spain Beckham Law (Art. 93 LIRPF) vs Standard Progressive IRPF (2025-2026) engine.
// All monetary values are in EUR internally.
const REGIONS = ['madrid', 'catalunya', 'general'];
const BECKHAM_CAP = 600000;
const BECKHAM_LOW_RATE = 0.24;
const BECKHAM_HIGH_RATE = 0.47;

// 2025-2026 employee Social Security rate (~6.50% incl. MEI) & max contribution base.
const SS_RATE = 0.065;
const SS_MAX_BASE = 61214;

// State (Estatal) 50% general scale (Ley 35/2006 / 2025-2026).
const STATE_SCALE = [
  [12450, 0.095],
  [20200, 0.120],
  [35200, 0.150],
  [60000, 0.185],
  [300000, 0.225],
  [Infinity, 0.245]
];

// Regional (Autonómica) 50% general scales (2025-2026 benchmarks).
const REGION_SCALES = {
  madrid: [
    [12960.45, 0.085],
    [18433.20, 0.107],
    [34350.45, 0.128],
    [55601.85, 0.174],
    [Infinity, 0.205]
  ],
  catalunya: [
    [12500, 0.095],
    [22000, 0.125],
    [33000, 0.160],
    [53407.20, 0.190],
    [90000, 0.215],
    [120000, 0.235],
    [175000, 0.245],
    [Infinity, 0.255]
  ],
  general: [
    [12450, 0.095],
    [20200, 0.120],
    [35200, 0.150],
    [60000, 0.185],
    [300000, 0.225],
    [Infinity, 0.245]
  ]
};

// 2025-2026 Spanish savings / passive income scale (Base del Ahorro).
const SAVINGS_SCALE = [
  [6000, 0.19],
  [50000, 0.21],
  [200000, 0.23],
  [300000, 0.27],
  [Infinity, 0.30]
];

function clampNumber(val, min, max, fallback) {
  const n = Number(val);
  if (!Number.isFinite(n)) return fallback;
  return Math.min(max, Math.max(min, n));
}

function normalizeConfig(input = {}) {
  const grossSalary = Math.round(clampNumber(input.grossSalary, 15000, 2000000, 90000));
  const foreignPassive = Math.round(clampNumber(input.foreignPassive, 0, 1000000, 0));
  const region = REGIONS.includes(input.region) ? input.region : 'madrid';
  const hasChild = Boolean(input.hasChild);
  const ssExempt = Boolean(input.ssExempt);
  const chartMax = grossSalary > 200000 ? 750000 : 200000;
  const inspectGross = Math.round(clampNumber(input.inspectGross, 25000, chartMax, Math.min(chartMax, Math.max(25000, grossSalary))));
  return { grossSalary, foreignPassive, region, hasChild, ssExempt, inspectGross };
}

function calcBracketTax(amount, brackets) {
  let remaining = Math.max(0, amount);
  let prev = 0;
  let tax = 0;
  for (const [cap, rate] of brackets) {
    if (remaining <= prev) break;
    const slice = Math.min(remaining, cap) - prev;
    if (slice > 0) tax += slice * rate;
    prev = cap;
  }
  return tax;
}

function calcSocialSecurity(gross, ssExempt) {
  if (ssExempt || gross <= 0) return 0;
  return Math.round(Math.min(gross, SS_MAX_BASE) * SS_RATE);
}

// Low-income earned work reduction (Art. 20 LIRPF, 2024-2026 thresholds).
function workIncomeReduction(rnt) {
  if (rnt <= 0) return 0;
  if (rnt <= 14852) return 7302;
  if (rnt <= 17673.52) return Math.max(0, 7302 - 1.75 * (rnt - 14852));
  if (rnt <= 19747.50) return Math.max(0, 2364.34 - 1.14 * (rnt - 17673.52));
  return 0;
}

function evaluateRegime(grossInput, options = {}) {
  const gross = Math.max(0, Math.round(Number(grossInput) || 0));
  const foreignPassive = Math.max(0, Math.round(Number(options.foreignPassive) || 0));
  const region = REGIONS.includes(options.region) ? options.region : 'madrid';
  const hasChild = Boolean(options.hasChild);
  const ssExempt = Boolean(options.ssExempt);

  const socialSec = calcSocialSecurity(gross, ssExempt);
  const totalIncome = gross + foreignPassive;

  // 1. Beckham Law (Art. 93 LIRPF): flat 24% <= 600k, 47% > 600k; 0% on foreign passive; no SS/personal deductions.
  const beckhamTax = Math.round(
    Math.min(gross, BECKHAM_CAP) * BECKHAM_LOW_RATE +
    Math.max(0, gross - BECKHAM_CAP) * BECKHAM_HIGH_RATE
  );
  const beckhamNet = Math.max(0, totalIncome - beckhamTax - socialSec);
  const beckhamEffRate = totalIncome > 0 ? (beckhamTax / totalIncome) * 100 : 0;

  // 2. Standard Progressive IRPF (2025-2026)
  const workExpenses = Math.min(gross, socialSec + 2000);
  const rnt = Math.max(0, gross - workExpenses);
  const reduction = workIncomeReduction(rnt);
  const baseGeneral = Math.max(0, rnt - reduction);
  const minimoPersonal = hasChild ? 7950 : 5550;

  const stateScale = STATE_SCALE;
  const regScale = REGION_SCALES[region];

  const stateTax = Math.max(0, calcBracketTax(baseGeneral, stateScale) - calcBracketTax(minimoPersonal, stateScale));
  const regionTax = Math.max(0, calcBracketTax(baseGeneral, regScale) - calcBracketTax(minimoPersonal, regScale));
  const savingsTax = calcBracketTax(foreignPassive, SAVINGS_SCALE);

  const irpfTax = Math.round(stateTax + regionTax + savingsTax);
  const irpfNet = Math.max(0, totalIncome - irpfTax - socialSec);
  const irpfEffRate = totalIncome > 0 ? (irpfTax / totalIncome) * 100 : 0;

  // Positive annualDiff means Beckham saves money vs Standard IRPF.
  const annualDiff = irpfTax - beckhamTax;
  const sixYearDiff = annualDiff * 6;

  return {
    gross,
    foreignPassive,
    totalIncome,
    socialSec,
    beckhamTax,
    beckhamNet,
    beckhamEffRate,
    irpfTax,
    irpfNet,
    irpfEffRate,
    annualDiff,
    sixYearDiff
  };
}

function findBreakEven(options = {}) {
  const opts = {
    foreignPassive: Math.max(0, Math.round(Number(options.foreignPassive) || 0)),
    region: REGIONS.includes(options.region) ? options.region : 'madrid',
    hasChild: Boolean(options.hasChild),
    ssExempt: Boolean(options.ssExempt)
  };

  const atMin = evaluateRegime(15000, opts);
  if (atMin.annualDiff > 0) return 0; // Beckham wins immediately (e.g. high foreign passive income)

  let cross = null;
  for (let g = 16000; g <= 600000; g += 1000) {
    if (evaluateRegime(g, opts).annualDiff >= 0) {
      cross = g;
      break;
    }
  }
  if (cross === null) return null;

  // Refine to €100 resolution
  for (let g = Math.max(15000, cross - 1000); g <= cross; g += 100) {
    if (evaluateRegime(g, opts).annualDiff >= 0) {
      return g;
    }
  }
  return cross;
}

function computeComparison(config) {
  const cfg = normalizeConfig(config);
  const current = evaluateRegime(cfg.grossSalary, cfg);
  const breakEvenGross = findBreakEven(cfg);

  const chartMin = 25000;
  const chartMax = cfg.grossSalary > 200000 ? 750000 : 200000;
  const chartStep = chartMax > 200000 ? 15000 : 5000;

  const points = [];
  for (let g = chartMin; g <= chartMax; g += chartStep) {
    points.push(evaluateRegime(g, cfg));
  }
  if (points[points.length - 1].gross !== chartMax) {
    points.push(evaluateRegime(chartMax, cfg));
  }

  let status = 'even';
  if (current.annualDiff > 500) status = 'beckham';
  else if (current.annualDiff < -500) status = 'irpf';

  const inspected = evaluateRegime(cfg.inspectGross, cfg);

  return {
    config: cfg,
    current,
    inspected,
    breakEvenGross,
    status,
    chartMin,
    chartMax,
    points
  };
}

if (typeof module !== 'undefined') {
  module.exports = {
    REGIONS,
    BECKHAM_CAP,
    normalizeConfig,
    evaluateRegime,
    findBreakEven,
    computeComparison
  };
}
