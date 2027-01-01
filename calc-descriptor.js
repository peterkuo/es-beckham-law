'use strict';
// Auto-generated calculator-kit descriptor payload for classic script & CommonJS adapters.
(function (root) {
  const descriptor = Object.freeze({
  "schemaVersion": "1.0.0",
  "id": "es-beckham-law",
  "revision": "1.2.0",
  "mode": "production",
  "templates": [
    "A",
    "B",
    "D"
  ],
  "crossPeriodPolicy": "eventDate",
  "LAW_META": {
    "region": "ES",
    "jurisdiction": "Spain (AEAT — Agencia Tributaria)",
    "taxYear": 2026,
    "effectiveFrom": "2023-01-01",
    "effectiveTo": "2026-12-31",
    "reviewDue": "2027-01-15",
    "authority": "Agencia Tributaria (AEAT) — Ley 35/2006 del IRPF Art. 93 (Ley 28/2022)",
    "officialUrl": "https://sede.agenciatributaria.gob.es/Sede/irpf/regimen-especial-trabajadores-desplazados.html",
    "checkedAt": "2027-01-01",
    "timeZone": "Europe/Madrid",
    "sources": [
      "Agencia Tributaria (AEAT) — Régimen especial aplicable a trabajadores desplazados a territorio español (Art. 93 LIRPF: 24% hasta €600.000, 47% exceso; 6 ejercicios fiscales; Modelo 149 en 6 meses).",
      "Boletín Oficial del Estado (BOE) — Ley 35/2006 del IRPF, Art. 93 (modificado por Ley 28/2022: 5 años previos sin residencia fiscal en España; Base del Ahorro 19%–30% según Ley 7/2024)."
    ],
    "exclusions": [
      "Ordinary IRPF comparison uses the 2026 State + General Reference scale (19%–47%) without autonomous community surcharges/deductions, Art. 20 low-income reductions (<€19,747.50), family/disability allowances, or wealth tax (Impuesto sobre el Patrimonio).",
      "Does not model non-employment Spanish-source income outside savings (e.g., Spanish rental real estate) or double-taxation treaty credits."
    ],
    "assumptions": [
      "All EUR amounts use exact integer euro cents with HALF_UP rounding to 2 decimal places.",
      "Under Beckham Law, worldwide employment income is taxed at 24% up to €600,000 and 47% above €600,000 with no personal/family or SS tax deductions; foreign passive income is exempt (0% Spanish tax); Spanish-source savings income is taxed on the 2026 19%–30% savings scale."
    ]
  },
  "privacy": {
    "storage": "optIn",
    "share": "none",
    "shareFields": [],
    "allowSensitiveShare": false
  },
  "ruleSets": [
    {
      "id": "es-beckham-law-art93-2026",
      "from": "2023-01-01",
      "toExclusive": "2027-01-01",
      "paramsRef": "es2026"
    }
  ],
  "format": {
    "currency": "EUR",
    "moneyDigits": 2,
    "decimal": ".",
    "group": ",",
    "date": "YYYY-MM-DD",
    "rounding": "HALF_UP"
  },
  "inputs": [
    {
      "id": "grossEmploymentIncomeEur",
      "type": "money",
      "min": "0",
      "max": "1000000000",
      "default": "100000.00",
      "allowGrouping": false,
      "privacy": "private",
      "required": true
    },
    {
      "id": "yearsNonResidentPrior",
      "type": "integer",
      "min": "0",
      "max": "50",
      "default": "5",
      "allowGrouping": false,
      "privacy": "private",
      "required": true
    },
    {
      "id": "foreignPassiveIncomeEur",
      "type": "money",
      "min": "0",
      "max": "1000000000",
      "default": "0.00",
      "allowGrouping": false,
      "privacy": "private",
      "required": true
    },
    {
      "id": "spanishSavingsIncomeEur",
      "type": "money",
      "min": "0",
      "max": "1000000000",
      "default": "0.00",
      "allowGrouping": false,
      "privacy": "private",
      "required": true
    },
    {
      "id": "ssStatus",
      "type": "enum",
      "options": [
        "standard",
        "exempt"
      ],
      "default": "standard",
      "privacy": "private",
      "required": true
    }
  ],
  "params": {
    "es2026": {
      "zero": "0",
      "one": "1",
      "five": "5",
      "six": "6",
      "hundred": "100",
      "tenThousand": "10000",
      "beckhamCapCents": "60000000",
      "beckhamLowRateBps": "2400",
      "beckhamHighRateBps": "4700",
      "ssMaxBaseCents": "6121440",
      "ssRateBps": "650",
      "workExpenseCapCents": "200000",
      "personalMinBaseCents": "555000",
      "validSsStatusTable": {
        "standard": "1",
        "exempt": "1"
      },
      "isStandardSsTable": {
        "standard": "1",
        "exempt": "0"
      },
      "irpfGeneralScale": [
        {
          "upTo": "12450",
          "rateNum": "1900"
        },
        {
          "upTo": "20200",
          "rateNum": "2400"
        },
        {
          "upTo": "35200",
          "rateNum": "3000"
        },
        {
          "upTo": "60000",
          "rateNum": "3700"
        },
        {
          "upTo": "300000",
          "rateNum": "4500"
        },
        {
          "upTo": null,
          "rateNum": "4700"
        }
      ],
      "savingsScale": [
        {
          "upTo": "6000",
          "rateNum": "1900"
        },
        {
          "upTo": "50000",
          "rateNum": "2100"
        },
        {
          "upTo": "200000",
          "rateNum": "2300"
        },
        {
          "upTo": "300000",
          "rateNum": "2700"
        },
        {
          "upTo": null,
          "rateNum": "3000"
        }
      ]
    }
  },
  "nodes": [
    {
      "id": "guardGross",
      "op": "round.clamp",
      "args": [
        "$in.grossEmploymentIncomeEur"
      ],
      "hardMin": "0",
      "hardMax": "1000000000",
      "errorField": "grossEmploymentIncomeEur"
    },
    {
      "id": "guardYears",
      "op": "round.clamp",
      "args": [
        "$in.yearsNonResidentPrior"
      ],
      "hardMin": "0",
      "hardMax": "50",
      "errorField": "yearsNonResidentPrior"
    },
    {
      "id": "guardForeign",
      "op": "round.clamp",
      "args": [
        "$in.foreignPassiveIncomeEur"
      ],
      "hardMin": "0",
      "hardMax": "1000000000",
      "errorField": "foreignPassiveIncomeEur"
    },
    {
      "id": "guardSpanishSavings",
      "op": "round.clamp",
      "args": [
        "$in.spanishSavingsIncomeEur"
      ],
      "hardMin": "0",
      "hardMax": "1000000000",
      "errorField": "spanishSavingsIncomeEur"
    },
    {
      "id": "ssValidRaw",
      "op": "lookup.exact",
      "args": [
        "$p.validSsStatusTable",
        "$in.ssStatus"
      ]
    },
    {
      "id": "guardSsStatus",
      "op": "round.clamp",
      "args": [
        "$n.ssValidRaw"
      ],
      "hardMin": "1",
      "hardMax": "1",
      "errorField": "ssStatus"
    },
    {
      "id": "zeroVal",
      "op": "math.add",
      "args": [
        "$p.zero",
        "$p.zero"
      ]
    },
    {
      "id": "eligible",
      "op": "logic.gte",
      "args": [
        "$in.yearsNonResidentPrior",
        "$p.five"
      ],
      "requires": [
        "$n.guardYears"
      ]
    },
    {
      "id": "beckhamBracket1Base",
      "op": "math.min",
      "args": [
        "$in.grossEmploymentIncomeEur",
        "$p.beckhamCapCents"
      ],
      "requires": [
        "$n.guardGross",
        "$n.guardYears",
        "$n.guardForeign",
        "$n.guardSpanishSavings",
        "$n.guardSsStatus"
      ]
    },
    {
      "id": "beckhamBracket2Raw",
      "op": "math.sub",
      "args": [
        "$in.grossEmploymentIncomeEur",
        "$p.beckhamCapCents"
      ]
    },
    {
      "id": "beckhamBracket2Base",
      "op": "math.max",
      "args": [
        "$n.zeroVal",
        "$n.beckhamBracket2Raw"
      ]
    },
    {
      "id": "beckhamBracket1TaxEur",
      "op": "math.mulDivRound",
      "args": [
        "$n.beckhamBracket1Base",
        "$p.beckhamLowRateBps",
        "$p.tenThousand"
      ],
      "rounding": "HALF_UP"
    },
    {
      "id": "beckhamBracket2TaxEur",
      "op": "math.mulDivRound",
      "args": [
        "$n.beckhamBracket2Base",
        "$p.beckhamHighRateBps",
        "$p.tenThousand"
      ],
      "rounding": "HALF_UP"
    },
    {
      "id": "beckhamEmploymentTaxEur",
      "op": "math.add",
      "args": [
        "$n.beckhamBracket1TaxEur",
        "$n.beckhamBracket2TaxEur"
      ]
    },
    {
      "id": "spanishSavingsTaxNode",
      "op": "tier.progressive",
      "args": [
        "$in.spanishSavingsIncomeEur",
        "$p.savingsScale"
      ],
      "thresholdScale": "$p.hundred",
      "rateDenominator": "10000",
      "roundAt": "total",
      "rounding": "HALF_UP",
      "requires": [
        "$n.guardSpanishSavings"
      ]
    },
    {
      "id": "spanishSavingsTaxEur",
      "op": "math.add",
      "args": [
        "$n.spanishSavingsTaxNode",
        "$n.zeroVal"
      ]
    },
    {
      "id": "beckhamTaxEur",
      "op": "math.add",
      "args": [
        "$n.beckhamEmploymentTaxEur",
        "$n.spanishSavingsTaxEur"
      ]
    },
    {
      "id": "taxableBeckhamIncome",
      "op": "math.add",
      "args": [
        "$in.grossEmploymentIncomeEur",
        "$in.spanishSavingsIncomeEur"
      ]
    },
    {
      "id": "hasTaxableBeckham",
      "op": "logic.gt",
      "args": [
        "$n.taxableBeckhamIncome",
        "$p.zero"
      ]
    },
    {
      "id": "safeDenomBeckham",
      "op": "logic.if",
      "args": [
        "$n.hasTaxableBeckham",
        "$n.taxableBeckhamIncome",
        "$p.one"
      ]
    },
    {
      "id": "rawEffRateBps",
      "op": "math.mulDivRound",
      "args": [
        "$n.beckhamTaxEur",
        "$p.tenThousand",
        "$n.safeDenomBeckham"
      ],
      "rounding": "HALF_UP"
    },
    {
      "id": "effectiveRateBps",
      "op": "logic.if",
      "args": [
        "$n.hasTaxableBeckham",
        "$n.rawEffRateBps",
        "$n.zeroVal"
      ]
    },
    {
      "id": "isStandardSsNum",
      "op": "lookup.exact",
      "args": [
        "$p.isStandardSsTable",
        "$in.ssStatus"
      ],
      "requires": [
        "$n.guardSsStatus"
      ]
    },
    {
      "id": "isStandardSs",
      "op": "logic.eq",
      "args": [
        "$n.isStandardSsNum",
        "$p.one"
      ]
    },
    {
      "id": "ssBaseCents",
      "op": "math.min",
      "args": [
        "$in.grossEmploymentIncomeEur",
        "$p.ssMaxBaseCents"
      ]
    },
    {
      "id": "rawEmployeeSs",
      "op": "math.mulDivRound",
      "args": [
        "$n.ssBaseCents",
        "$p.ssRateBps",
        "$p.tenThousand"
      ],
      "rounding": "HALF_UP"
    },
    {
      "id": "employeeSsEur",
      "op": "logic.if",
      "args": [
        "$n.isStandardSs",
        "$n.rawEmployeeSs",
        "$n.zeroVal"
      ]
    },
    {
      "id": "afterSsRaw",
      "op": "math.sub",
      "args": [
        "$in.grossEmploymentIncomeEur",
        "$n.employeeSsEur"
      ]
    },
    {
      "id": "afterSs",
      "op": "math.max",
      "args": [
        "$n.zeroVal",
        "$n.afterSsRaw"
      ]
    },
    {
      "id": "workExpenseEur",
      "op": "math.min",
      "args": [
        "$n.afterSs",
        "$p.workExpenseCapCents"
      ]
    },
    {
      "id": "ordinaryBaseRaw",
      "op": "math.sub",
      "args": [
        "$n.afterSs",
        "$n.workExpenseEur"
      ]
    },
    {
      "id": "ordinaryGeneralBaseEur",
      "op": "math.max",
      "args": [
        "$n.zeroVal",
        "$n.ordinaryBaseRaw"
      ]
    },
    {
      "id": "minimoAppliedEur",
      "op": "math.min",
      "args": [
        "$n.ordinaryGeneralBaseEur",
        "$p.personalMinBaseCents"
      ]
    },
    {
      "id": "ordinaryScaleTaxNode",
      "op": "tier.progressive",
      "args": [
        "$n.ordinaryGeneralBaseEur",
        "$p.irpfGeneralScale"
      ],
      "thresholdScale": "$p.hundred",
      "rateDenominator": "10000",
      "roundAt": "total",
      "rounding": "HALF_UP"
    },
    {
      "id": "minimoCreditNode",
      "op": "tier.progressive",
      "args": [
        "$n.minimoAppliedEur",
        "$p.irpfGeneralScale"
      ],
      "thresholdScale": "$p.hundred",
      "rateDenominator": "10000",
      "roundAt": "total",
      "rounding": "HALF_UP"
    },
    {
      "id": "ordinaryGenTaxRaw",
      "op": "math.sub",
      "args": [
        "$n.ordinaryScaleTaxNode",
        "$n.minimoCreditNode"
      ]
    },
    {
      "id": "ordinaryGeneralTaxEur",
      "op": "math.max",
      "args": [
        "$n.zeroVal",
        "$n.ordinaryGenTaxRaw"
      ]
    },
    {
      "id": "totalSavingsIncome",
      "op": "math.add",
      "args": [
        "$in.foreignPassiveIncomeEur",
        "$in.spanishSavingsIncomeEur"
      ]
    },
    {
      "id": "ordinarySavingsTaxNode",
      "op": "tier.progressive",
      "args": [
        "$n.totalSavingsIncome",
        "$p.savingsScale"
      ],
      "thresholdScale": "$p.hundred",
      "rateDenominator": "10000",
      "roundAt": "total",
      "rounding": "HALF_UP"
    },
    {
      "id": "ordinarySavingsTaxEur",
      "op": "math.add",
      "args": [
        "$n.ordinarySavingsTaxNode",
        "$n.zeroVal"
      ]
    },
    {
      "id": "ordinaryIrpfTaxEur",
      "op": "math.add",
      "args": [
        "$n.ordinaryGeneralTaxEur",
        "$n.ordinarySavingsTaxEur"
      ]
    },
    {
      "id": "rawAnnualDiff",
      "op": "math.sub",
      "args": [
        "$n.ordinaryIrpfTaxEur",
        "$n.beckhamTaxEur"
      ]
    },
    {
      "id": "annualSavingsEur",
      "op": "logic.if",
      "args": [
        "$n.eligible",
        "$n.rawAnnualDiff",
        "$n.zeroVal"
      ]
    },
    {
      "id": "sixYearSavingsEur",
      "op": "math.mul",
      "args": [
        "$n.annualSavingsEur",
        "$p.six"
      ]
    },
    {
      "id": "totalIncomeAll",
      "op": "math.add",
      "args": [
        "$in.grossEmploymentIncomeEur",
        "$n.totalSavingsIncome"
      ]
    },
    {
      "id": "beckhamNetPre",
      "op": "math.sub",
      "args": [
        "$n.totalIncomeAll",
        "$n.beckhamTaxEur"
      ]
    },
    {
      "id": "beckhamNetRaw",
      "op": "math.sub",
      "args": [
        "$n.beckhamNetPre",
        "$n.employeeSsEur"
      ]
    },
    {
      "id": "beckhamNetAnnualEur",
      "op": "math.max",
      "args": [
        "$n.zeroVal",
        "$n.beckhamNetRaw"
      ]
    },
    {
      "id": "ordinaryNetPre",
      "op": "math.sub",
      "args": [
        "$n.totalIncomeAll",
        "$n.ordinaryIrpfTaxEur"
      ]
    },
    {
      "id": "ordinaryNetRaw",
      "op": "math.sub",
      "args": [
        "$n.ordinaryNetPre",
        "$n.employeeSsEur"
      ]
    },
    {
      "id": "ordinaryNetAnnualEur",
      "op": "math.max",
      "args": [
        "$n.zeroVal",
        "$n.ordinaryNetRaw"
      ]
    }
  ],
  "outputs": [
    {
      "id": "beckhamTaxEur",
      "ref": "$n.beckhamTaxEur",
      "type": "money",
      "primary": true
    },
    {
      "id": "eligible",
      "ref": "$n.eligible",
      "type": "boolean",
      "primary": false
    },
    {
      "id": "effectiveRateBps",
      "ref": "$n.effectiveRateBps",
      "type": "integer",
      "primary": false
    },
    {
      "id": "beckhamBracket1TaxEur",
      "ref": "$n.beckhamBracket1TaxEur",
      "type": "money",
      "primary": false
    },
    {
      "id": "beckhamBracket2TaxEur",
      "ref": "$n.beckhamBracket2TaxEur",
      "type": "money",
      "primary": false
    },
    {
      "id": "spanishSavingsTaxEur",
      "ref": "$n.spanishSavingsTaxEur",
      "type": "money",
      "primary": false
    },
    {
      "id": "employeeSsEur",
      "ref": "$n.employeeSsEur",
      "type": "money",
      "primary": false
    },
    {
      "id": "ordinaryGeneralTaxEur",
      "ref": "$n.ordinaryGeneralTaxEur",
      "type": "money",
      "primary": false
    },
    {
      "id": "ordinarySavingsTaxEur",
      "ref": "$n.ordinarySavingsTaxEur",
      "type": "money",
      "primary": false
    },
    {
      "id": "ordinaryIrpfTaxEur",
      "ref": "$n.ordinaryIrpfTaxEur",
      "type": "money",
      "primary": false
    },
    {
      "id": "annualSavingsEur",
      "ref": "$n.annualSavingsEur",
      "type": "money",
      "primary": false
    },
    {
      "id": "sixYearSavingsEur",
      "ref": "$n.sixYearSavingsEur",
      "type": "money",
      "primary": false
    },
    {
      "id": "beckhamNetAnnualEur",
      "ref": "$n.beckhamNetAnnualEur",
      "type": "money",
      "primary": false
    },
    {
      "id": "ordinaryNetAnnualEur",
      "ref": "$n.ordinaryNetAnnualEur",
      "type": "money",
      "primary": false
    }
  ],
  "layout": {
    "blocks": [
      {
        "type": "header"
      },
      {
        "type": "quickInputs"
      },
      {
        "type": "advanced"
      },
      {
        "type": "kpi"
      },
      {
        "type": "breakdown"
      },
      {
        "type": "actions"
      },
      {
        "type": "sources"
      }
    ]
  },
  "oracles": {
    "file": "tools/oracles/index.json"
  },
  "acceptance": {
    "desktopMaxWidth": 1280,
    "mobileMinWidth": 360,
    "capabilities": [
      "amount",
      "boundary",
      "field"
    ]
  }
});
  if (typeof module !== 'undefined' && module.exports) {
    module.exports = descriptor;
  } else {
    root.CalculatorDescriptor = descriptor;
  }
})(typeof globalThis !== 'undefined' ? globalThis : (typeof self !== 'undefined' ? self : this));
