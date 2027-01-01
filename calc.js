/* Auto-generated single-engine calc.js by webapp-kit/tools/compile-calc.mjs (v1.2).
 * Source of truth: tools/calculator-kit/descriptor.json -> calc-descriptor.js + calc-kit.js.
 */
(function (root, factory) {
  const api = factory(root);
  if (typeof module === 'object' && module.exports) {
    module.exports = api;
  }
  root.esBeckhamLawCalc = api;
})(typeof globalThis !== 'undefined' ? globalThis : this, (root) => {
  'use strict';

  const CK = (typeof module === 'object' && module.exports)
    ? require('./calc-kit.js')
    : root.CalculatorKit;
  const DESC = (typeof module === 'object' && module.exports)
    ? require('./calc-descriptor.js')
    : root.CalculatorDescriptor;

  if (!CK || !DESC) {
    throw new Error('es-beckham-law: calc-kit.js and calc-descriptor.js must be loaded before calc.js');
  }

  const engine = CK.createCalculatorEngine(DESC);

  const LAW_META = Object.freeze({
    ruleSetId: "es-beckham-law-art93-2026",
    region: "ES",
    taxYear: 2026,
    effectiveFrom: "2023-01-01",
    effectiveTo: "2026-12-31",
    reviewDue: "2027-01-15",
    authority: "Agencia Tributaria (AEAT) — Ley 35/2006 del IRPF Art. 93 (Ley 28/2022)",
    officialUrl: "https://sede.agenciatributaria.gob.es/Sede/irpf/regimen-especial-trabajadores-desplazados.html",
    currency: "EUR",
    timeZone: "Europe/Madrid"
  });

  const STORAGE_KEYS = Object.freeze({
    stateV2: 'es-beckham-law-state-v2',
    mirrorV2: 'es-beckham-law-mirror-v2',
    optIn: 'es-beckham-law-optin-v2',
    optInGen: 'es-beckham-law-optingen-v2',
    lang: 'es-beckham-law-lang-v1'
  });

  const DEFAULTS = Object.freeze({
  "grossEmploymentIncomeEur": "100000.00",
  "yearsNonResidentPrior": "5",
  "foreignPassiveIncomeEur": "0.00",
  "spanishSavingsIncomeEur": "0.00",
  "ssStatus": "standard"
});

  const PRESETS = Object.freeze({
  "expat100k": {
    "grossEmploymentIncomeEur": "100000.00",
    "yearsNonResidentPrior": "5",
    "foreignPassiveIncomeEur": "0.00",
    "spanishSavingsIncomeEur": "0.00",
    "ssStatus": "standard"
  },
  "ceiling600k": {
    "grossEmploymentIncomeEur": "600000.00",
    "yearsNonResidentPrior": "5",
    "foreignPassiveIncomeEur": "0.00",
    "spanishSavingsIncomeEur": "0.00",
    "ssStatus": "standard"
  },
  "exec700k": {
    "grossEmploymentIncomeEur": "700000.00",
    "yearsNonResidentPrior": "5",
    "foreignPassiveIncomeEur": "50000.00",
    "spanishSavingsIncomeEur": "0.00",
    "ssStatus": "standard"
  },
  "ineligible4y": {
    "grossEmploymentIncomeEur": "100000.00",
    "yearsNonResidentPrior": "4",
    "foreignPassiveIncomeEur": "0.00",
    "spanishSavingsIncomeEur": "0.00",
    "ssStatus": "standard"
  }
});

  const DEFAULT_EVAL_DATE = '2026-06-01';

  function createDefaultRuntimeState() {
    return { ...DEFAULTS };
  }

  function normalizeOutputVal(v) {
    if (typeof v === 'bigint') {
      const n = Number(v);
      return Number.isSafeInteger(n) ? n : v.toString();
    }
    return v;
  }

  function evaluate(input, options) {
    if (!input || typeof input !== 'object' || Array.isArray(input)) {
      return { ok: false, reason: 'invalid-input', errorField: null, errors: [] };
    }
    const evalDate = (options && Object.prototype.hasOwnProperty.call(options, 'evaluationDate') && options.evaluationDate !== undefined)
      ? options.evaluationDate
      : DEFAULT_EVAL_DATE;

    const res = engine.evaluate(input, { evaluationDate: evalDate });
    if (!res || !res.actionsAllowed) {
      const firstErr = Array.isArray(res?.errors) && res.errors.length ? res.errors[0] : null;
      return {
        ok: false,
        reason: res?.reason || firstErr?.code || 'validation-error',
        errorField: res?.errorField || firstErr?.field || (res?.reason === 'invalid-evaluation-date' ? 'evaluationDate' : null),
        errors: res?.errors || []
      };
    }

    const out = {
      ok: true,
      ruleSetId: res.snapshot.ruleSetId,
      evaluationDate: res.snapshot.evaluationDate
    };
    for (const [k, v] of Object.entries(res.snapshot.outputs || {})) {
      out[k] = normalizeOutputVal(v);
    }
    return out;
  }

  function evaluateRuntimeWithDrafts(state, drafts, options) {
    const merged = { ...(state || DEFAULTS), ...(drafts || {}) };
    return evaluate(merged, options);
  }

  function isValidStateV2(raw) {
    if (!raw || typeof raw !== 'object' || Array.isArray(raw)) return false;
    for (const k of Object.keys(DEFAULTS)) {
      if (!Object.prototype.hasOwnProperty.call(raw, k)) return false;
      if (typeof raw[k] !== 'string' && typeof raw[k] !== 'number') return false;
    }
    return evaluate(raw).ok === true;
  }

  return Object.freeze({
    LAW_META,
    STORAGE_KEYS,
    DEFAULTS,
    PRESETS,
    DEFAULT_EVAL_DATE,
    createDefaultRuntimeState,
    isValidStateV2,
    compute: evaluate,
    computeEsBeckhamLaw: evaluate,
    evaluateRuntimeWithDrafts
  });
});
