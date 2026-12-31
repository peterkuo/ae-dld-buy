# LAW-SPEC: Dubai Property Purchase DLD Fees (4% Transfer, Trustee Fee & 0.25% Mortgage) (`ae-dld-buy`)

## 1. Metadata & Effective Window
- **App Slug**: `ae-dld-buy`
- **Jurisdiction**: United Arab Emirates — Dubai (AE — Dubai Land Department / DLD)
- **Statute / Scheme**: Dubai Land Department (DLD) Schedule of Fees — 4% Transfer Fee, Trustee Registration Fee (AED 2,000 <= AED 500k / AED 4,000 > AED 500k + 5% VAT), Title Deed Fee (AED 250 + Knowledge/Innovation), & 0.25% Mortgage Registration + AED 290
- **Active Law Window**: `2026-01-01` to `2026-12-31`
- **Review Due (`reviewDue`)**: `2027-01-15`
- **Currency & Rounding**: AED; rounded half-up to 2 decimal places (`r2`).
- **R0 Status**: `DRAFT`

## 2. Official Primary Sources
| ID | Authority | Document / Page | Official URL |
|---|---|---|---|
| S1 | Dubai Land Department (DLD) | Real Estate Sale Registration & Transfer Fees (4% Transfer Fee, Trustee AED 2,000 / AED 4,000 + 5% VAT, Title Deed Issuance) | https://dubailand.gov.ae/en/eservices/request-for-register-real-estate-sale/ |
| S2 | Dubai Land Department (DLD) | Mortgage Registration Service Fees (0.25% of Mortgage Value + AED 290 Admin/Knowledge/Innovation) | https://dubailand.gov.ae/en/eservices/request-for-register-mortgage/ |

## 3. Statutory Parameters, Rules & Exact Formula

### 3.1 Input Fields & Cross-Field Guards
| Field | Type | Range / Enum | Default | Guard / Validation Rule |
|---|---|---|---|---|
| `purchasePriceAed` | number | `> 0` | `2000000` | Property purchase price (or DLD valuation if higher) in AED. |
| `mortgageLoanAed` | number | `>= 0` | `0` | Bank mortgage principal (`0` for cash purchase). |

### 3.2 Core Statutory Constants (2026 DLD, S1, S2)
1. **DLD Transfer Fee**: **`4%`** (`0.04`) of `purchasePriceAed`.
2. **Registration Trustee Fee (incl. 5% VAT)**:
   - `purchasePriceAed <= AED 500,000`: **`AED 2,000 + 5% VAT = AED 2,100`**.
   - `purchasePriceAed > AED 500,000`: **`AED 4,000 + 5% VAT = AED 4,200`**.
3. **Title Deed / Admin Fees**: `AED 250` title deed (+ knowledge/innovation `AED 10 + AED 10` per fee line, standard DLD total `AED 580` for apartment/villa transfer).
4. **Mortgage Registration Fee (if financed)**: **`0.25%`** (`0.0025`) of `mortgageLoanAed` + **`AED 290`**.

### 3.3 Exact Calculation Algorithm
```text
dldTransferFeeAed = round2(purchasePriceAed * 0.04)
trusteeFeeInclVatAed = (purchasePriceAed <= 500000) ? 2100 : 4200
mortgageRegFeeAed = (mortgageLoanAed > 0) ? round2(mortgageLoanAed * 0.0025 + 290) : 0
```

## 4. Independent Ground-Truth Spot Checks (5 Cases)
1. **Case 1 (Cash purchase AED 2,000,000 -> 4% DLD AED 80,000, trustee incl. VAT AED 4,200, mortgage fee AED 0)**: `purchasePriceAed=2000000, mortgageLoanAed=0, dldTransferFeeAed=80000, trusteeFeeInclVatAed=4200, mortgageRegFeeAed=0` (S1).
2. **Case 2 (Low-value cash purchase AED 500,000 exact -> 4% DLD AED 20,000, lower trustee tier AED 2,100 incl. VAT)**: `purchasePriceAed=500000, mortgageLoanAed=0, dldTransferFeeAed=20000, trusteeFeeInclVatAed=2100` (S1).
3. **Case 3 (Just above tier boundary AED 500,001 -> higher trustee tier AED 4,200 incl. VAT)**: `purchasePriceAed=500001, trusteeFeeInclVatAed=4200` (S1).
4. **Case 4 (Financed purchase AED 2,000,000 with AED 1,600,000 mortgage -> mortgage reg fee 1,600,000 × 0.0025 + 290 = AED 4,290)**: `purchasePriceAed=2000000, mortgageLoanAed=1600000, dldTransferFeeAed=80000, mortgageRegFeeAed=4290` (S1, S2).
5. **Case 5 (Cash purchase AED 1,000,000 -> 4% DLD AED 40,000, trustee AED 4,200)**: `purchasePriceAed=1000000, mortgageLoanAed=0, dldTransferFeeAed=40000, trusteeFeeInclVatAed=4200` (S1).

## 5. Uncertainties & Open Questions
- Runtime discrepancy (`MISMATCH`, `HIGH`): `calc.js` matches Cases 1, 3, and 5 (`4%` DLD and `AED 4,200` trustee), but Case 2 diverges because `priceFils < TRUSTEE_THRESHOLD_FILS` uses strict `<` at `AED 500,000` exact (`4,200` vs `2,100`), and Case 4 diverges because `includeMortgageAdmin` defaults to `false` (`4,000` vs `4,290`).

## 6. Change Verification Gate Log
| Date | Verified By | Status | Summary | Sources Checked |
|---|---|---|---|---|
| 2026-12-31 | codex-law-backfill | `verified-enacted-in-force` | Verified Dubai DLD property purchase fees (4% transfer, AED 2,100/4,200 trustee incl. VAT, 0.25% + AED 290 mortgage registration) across 5 independent spot checks before runtime audit. | S1, S2 |
| 2026-12-31 | R0 Auditor P2-T4-B1 AE | `implementation-bug` | MISMATCH (HIGH): calc.js uses strict < 500,000 for trustee tier (Case 2 returns 4,200 vs 2,100) and defaults includeMortgageAdmin=false (Case 4 returns 4,000 vs 4,290). | S1, S2 |
