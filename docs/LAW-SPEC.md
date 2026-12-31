# LAW-SPEC: Spain Beckham Law Special Expat Tax Regime (24% Up to €600k / 47% Above) (`es-beckham-law`)

## 1. Metadata & Effective Window
- **App Slug**: `es-beckham-law`
- **Jurisdiction**: Spain (ES — Agencia Tributaria / AEAT)
- **Statute / Scheme**: Ley del IRPF Art. 93 (amended by Ley de Startups 28/2022) — Flat 24% Tax on Spanish-Source Employment Income Up to €600,000, 47% Above €600,000; 6 Tax Years (Arrival Year + 5); 5-Year Prior Non-Residency Rule; Modelo 149 Within 6 Months
- **Active Law Window**: `2023-01-01` to `2026-12-31`
- **Review Due (`reviewDue`)**: `2027-01-15`
- **Currency & Rounding**: EUR (€); rounded half-up to 2 decimal places (`r2`).
- **R0 Status**: `DRAFT`

## 2. Official Primary Sources
| ID | Authority | Document / Page | Official URL |
|---|---|---|---|
| S1 | Agencia Tributaria (AEAT / agenciatributaria.es) | Régimen especial aplicable a trabajadores desplazados a territorio español (Art. 93 LIRPF — 24 % hasta €600.000, 47 % exceso; 6 ejercicios; Modelo 149 en 6 meses) | https://sede.agenciatributaria.gob.es/Sede/irpf/regimen-especial-trabajadores-desplazados.html |
| S2 | Boletín Oficial del Estado (BOE.es) | Ley 35/2006 del IRPF, Artículo 93 (modificado por Ley 28/2022 — 5 años no residencia previa) | https://www.boe.es/buscar/act.php?id=BOE-A-2006-20764 |

## 3. Statutory Parameters, Rules & Exact Formula

### 3.1 Input Fields & Cross-Field Guards
| Field | Type | Range / Enum | Default | Guard / Validation Rule |
|---|---|---|---|---|
| `grossEmploymentIncomeEur` | number | `>= 0` | `100000` | Annual gross employment income taxed under Beckham Law (no personal/family deductions). |
| `yearsNonResidentPrior` | integer | `>= 0` | `5` | Must be `>= 5` prior tax years non-resident in Spain to qualify. |

### 3.2 Core Statutory Constants (Art. 93 LIRPF, S1, S2)
1. **Bracket 1 (`€0 – €600,000`)**: Flat **`24%`** (`0.24`).
2. **Bracket 2 (`> €600,000`)**: Flat **`47%`** (`0.47`).
3. **Duration**: **`6 tax years`** (year of arrival + 5 subsequent years); Modelo 149 filing window **`6 months`**.
4. **Eligibility**: **`>= 5`** prior tax years non-resident in Spain.

### 3.3 Exact Calculation Algorithm
```text
eligible = (yearsNonResidentPrior >= 5)
beckhamTaxEur = round2(min(grossEmploymentIncomeEur, 600000) * 0.24 + max(0, grossEmploymentIncomeEur - 600000) * 0.47)
effectiveRatePct = (grossEmploymentIncomeEur > 0) ? round2((beckhamTaxEur / grossEmploymentIncomeEur) * 100) : 0
```

## 4. Independent Ground-Truth Spot Checks (5 Cases)
1. **Case 1 (Gross €100,000 -> flat 24% = €24,000.00 tax)**: `grossEmploymentIncomeEur=100000, yearsNonResidentPrior=5, eligible=true, beckhamTaxEur=24000, effectiveRatePct=24` (S1).
2. **Case 2 (Gross €600,000 exact ceiling -> flat 24% = €144,000.00 tax)**: `grossEmploymentIncomeEur=600000, yearsNonResidentPrior=5, beckhamTaxEur=144000` (S1).
3. **Case 3 (Gross €700,000 spanning €600k -> €144,000 + €47,000 = €191,000.00 tax, 27.29% eff.)**: `grossEmploymentIncomeEur=700000, yearsNonResidentPrior=5, beckhamTaxEur=191000, effectiveRatePct=27.29` (S1, S2).
4. **Case 4 (Gross €80,000 -> flat 24% = €19,200.00 tax)**: `grossEmploymentIncomeEur=80000, yearsNonResidentPrior=6, beckhamTaxEur=19200` (S1).
5. **Case 5 (Prior non-residency 4 years < 5 -> ineligible false)**: `yearsNonResidentPrior=4, eligible=false` (S2).

## 5. Uncertainties & Open Questions
- Runtime discrepancy (`MISMATCH`, `MED`): `calc.js` matches Cases 1–4 (`24%` up to `€600k`, `47%` above), but Case 5 diverges because `calc.js`, `app.js`, and `index.html` omit the `yearsNonResidentPrior` input and `>= 5` eligibility check (`eligible=false` for 4 years), and `evaluateRegime` rounds taxes to whole euros.

## 6. Change Verification Gate Log
| Date | Verified By | Status | Summary | Sources Checked |
|---|---|---|---|---|
| 2026-12-31 | codex-law-backfill | `verified-enacted-in-force` | Verified Spain Beckham Law Art. 93 LIRPF (24% up to €600k, 47% above, 5-year prior non-residency, 6-year duration) across 5 independent spot checks before runtime audit. | S1, S2 |
| 2026-12-31 | R0 Auditor P2-T4-B3 ES | `implementation-bug` | MISMATCH (MED): calc.js matches 24%/47% tax on Cases 1-4, but omits yearsNonResidentPrior >= 5 eligibility check (Case 5 fails). | S1, S2 |
