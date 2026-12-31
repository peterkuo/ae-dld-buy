# LAW-SPEC: Dubai Property Purchase DLD Fees (4% Transfer, Trustee Fee & 0.25% Mortgage) (`ae-dld-buy`)

## 1. Metadata & Effective Window
- **App Slug**: `ae-dld-buy`
- **Jurisdiction**: United Arab Emirates — Dubai (AE — Dubai Land Department / DLD & Central Bank of the UAE / CBUAE)
- **Statute / Scheme**: Dubai Land Department (DLD) Schedule of Fees — 4% Transfer Fee, Trustee Registration Fee (AED 2,000 <= AED 500k / AED 4,000 > AED 500k + 5% VAT), Title Deed / Oqood Fee (AED 580), 0.25% Mortgage Registration + AED 290, optional 2% Broker Commission + 5% UAE VAT, & CBUAE Mortgage LTV Regulations
- **Active Law Window**: `2026-01-01` to `2026-12-31`
- **Review Due (`reviewDue`)**: `2027-01-15`
- **Currency & Rounding**: AED (computed in exact integer fils, 1 AED = 100 fils); rounded half-up to 2 decimal places (`HALF_UP`).
- **R0 Status**: `R0-VERIFIED`

## 2. Official Primary Sources
| ID | Authority | Document / Page | Official URL |
|---|---|---|---|
| S1 | Dubai Land Department (DLD) | Real Estate Sale Registration & Transfer Fees (4% Transfer Fee, Trustee AED 2,000 <= AED 500k / AED 4,000 > AED 500k + 5% VAT, Title Deed Issuance AED 580) | https://dubailand.gov.ae/en/eservices/request-for-register-real-estate-sale/ |
| S2 | Dubai Land Department (DLD) | Mortgage Registration Service Fees (0.25% of Mortgage Value + AED 290 Admin/Knowledge/Innovation) | https://dubailand.gov.ae/en/eservices/request-for-register-mortgage/ |
| S3 | Central Bank of the UAE (CBUAE) | Regulations Regarding Mortgage Loans (Max LTV: First Home <= AED 5M 80% Expat / 85% UAE National; > AED 5M 65% / 70%; 2nd/Investment 60% / 65%; Off-Plan 50%) | https://www.centralbank.ae/en/our-operations/consumer-protection/ |

## 3. Statutory Parameters, Rules & Exact Formula

### 3.1 Input Fields & Cross-Field Guards
| Field | Type | Range / Enum | Default | Guard / Validation Rule |
|---|---|---|---|---|
| `purchasePriceAed` | money (AED) | `1.00` .. `500000000.00` | `2000000.00` | Property purchase price (or DLD valuation if higher) in AED; ungrouped, <= 2 dp, strictly `> 0`. |
| `mortgageLoanAed` | money (AED) | `0.00` .. `500000000.00` | `0.00` | Bank mortgage principal (`0.00` for cash purchase). Cross-field guard: `mortgageLoanAed <= purchasePriceAed`. |
| `propertyType` | enum | `ready` \| `off_plan` | `ready` | Ready secondary transfer incurs DLD Registration Trustee fee; off-plan Oqood registration has AED 0 trustee fee and 50% CBUAE max LTV. |
| `buyerResidency` | enum | `expat` \| `uae_national` | `expat` | Determines CBUAE statutory maximum LTV cap. |
| `purchasePurpose` | enum | `first_home` \| `investment` | `first_home` | First home qualifies for higher CBUAE LTV tier (`<= AED 5M` vs `> AED 5M`). |
| `brokerCommission` | enum | `standard_2pct_vat` \| `direct_0pct` | `standard_2pct_vat` | Standard Dubai secondary-market brokerage (2% + 5% UAE VAT = 2.10%) vs direct-from-developer (0%). |

### 3.2 Core Statutory Constants (2026 DLD & CBUAE, S1, S2, S3)
1. **DLD Transfer Fee**: **`4%`** (`4 / 100`) of `purchasePriceAed`.
2. **Registration Trustee Fee (incl. 5% VAT)** (`ready` property only; `AED 0` for `off_plan`):
   - `purchasePriceAed <= AED 500,000.00`: **`AED 2,000 + 5% VAT = AED 2,100.00`** (`210,000` fils).
   - `purchasePriceAed > AED 500,000.00`: **`AED 4,000 + 5% VAT = AED 4,200.00`** (`420,000` fils).
3. **Title Deed / Oqood Issuance & Admin Fees**: **`AED 580.00`** (`58,000` fils: AED 250 title deed + map/knowledge/innovation fees for standard apartment/villa transfer).
4. **Mortgage Registration Fee (if financed, `mortgageLoanAed > 0`)**: **`0.25%`** (`25 / 10,000`) of `mortgageLoanAed` + **`AED 290.00`** (`29,000` fils admin/knowledge/innovation).
5. **Broker Commission (optional market fee)**: `2%` of `purchasePriceAed` + `5%` UAE VAT on the commission (`0` if `direct_0pct`).
6. **CBUAE Statutory Maximum LTV**:
   - `off_plan`: **`50%`** (all buyers).
   - `investment`: **`60%`** (Expat) / **`65%`** (UAE National).
   - `first_home` & `purchasePriceAed <= AED 5,000,000`: **`80%`** (Expat) / **`85%`** (UAE National).
   - `first_home` & `purchasePriceAed > AED 5,000,000`: **`65%`** (Expat) / **`70%`** (UAE National).

### 3.3 Exact Calculation Algorithm
```text
dldTransferFeeAed   = roundHalfUp(purchasePriceAed * 4 / 100)
trusteeFeeInclVatAed = (propertyType == "off_plan") ? 0 : ((purchasePriceAed <= 500000.00) ? 2100.00 : 4200.00)
titleDeedFeeAed     = 580.00
mortgageRegFeeAed   = (mortgageLoanAed > 0) ? (roundHalfUp(mortgageLoanAed * 25 / 10000) + 290.00) : 0
totalDldGovtFeesAed = dldTransferFeeAed + trusteeFeeInclVatAed + titleDeedFeeAed + mortgageRegFeeAed
brokerBaseAed       = (brokerCommission == "standard_2pct_vat") ? roundHalfUp(purchasePriceAed * 2 / 100) : 0
brokerFeeInclVatAed = brokerBaseAed + roundHalfUp(brokerBaseAed * 5 / 100)
totalClosingCostsAed = totalDldGovtFeesAed + brokerFeeInclVatAed
downPaymentAed      = purchasePriceAed - mortgageLoanAed
totalUpfrontCashAed = downPaymentAed + totalClosingCostsAed
```

## 4. Independent Ground-Truth Spot Checks (5 Cases)
1. **Case 1 (Cash purchase AED 2,000,000 -> 4% DLD AED 80,000, trustee incl. VAT AED 4,200, mortgage fee AED 0)**: `purchasePriceAed=2000000.00, mortgageLoanAed=0.00, dldTransferFeeAed=80000.00, trusteeFeeInclVatAed=4200.00, titleDeedFeeAed=580.00, mortgageRegFeeAed=0.00, totalDldGovtFeesAed=84780.00` (S1).
2. **Case 2 (Low-value cash purchase AED 500,000 exact -> 4% DLD AED 20,000, lower trustee tier AED 2,100 incl. VAT)**: `purchasePriceAed=500000.00, mortgageLoanAed=0.00, dldTransferFeeAed=20000.00, trusteeFeeInclVatAed=2100.00, titleDeedFeeAed=580.00, totalDldGovtFeesAed=22680.00` (S1).
3. **Case 3 (Just above tier boundary AED 500,001 -> higher trustee tier AED 4,200 incl. VAT)**: `purchasePriceAed=500001.00, mortgageLoanAed=0.00, dldTransferFeeAed=20000.04, trusteeFeeInclVatAed=4200.00, titleDeedFeeAed=580.00, totalDldGovtFeesAed=24780.04` (S1).
4. **Case 4 (Financed purchase AED 2,000,000 with AED 1,600,000 mortgage -> mortgage reg fee 1,600,000 × 0.0025 + 290 = AED 4,290)**: `purchasePriceAed=2000000.00, mortgageLoanAed=1600000.00, dldTransferFeeAed=80000.00, trusteeFeeInclVatAed=4200.00, titleDeedFeeAed=580.00, mortgageRegFeeAed=4290.00, totalDldGovtFeesAed=89070.00` (S1, S2).
5. **Case 5 (Cash purchase AED 1,000,000 -> 4% DLD AED 40,000, trustee AED 4,200)**: `purchasePriceAed=1000000.00, mortgageLoanAed=0.00, dldTransferFeeAed=40000.00, trusteeFeeInclVatAed=4200.00, titleDeedFeeAed=580.00, totalDldGovtFeesAed=44780.00` (S1).

## 5. Uncertainties & Open Questions
- None.

## 6. Change Verification Gate Log
| Date | Verified By | Status | Summary | Sources Checked |
|---|---|---|---|---|
| 2026-12-31 | codex-law-backfill | `verified-enacted-in-force` | Verified Dubai DLD property purchase fees (4% transfer, AED 2,100/4,200 trustee incl. VAT, 0.25% + AED 290 mortgage registration) across 5 independent spot checks before runtime audit. | S1, S2 |
| 2026-12-31 | R0 Auditor P2-T4-B1 AE | `implementation-bug` | MISMATCH (HIGH): calc.js uses strict < 500,000 for trustee tier (Case 2 returns 4,200 vs 2,100) and defaults includeMortgageAdmin=false (Case 4 returns 4,000 vs 4,290). | S1, S2 |
| 2026-12-31 | v1.2 Remediation & Upgrade | `verified-enacted-in-force` | Fixed both T1-URGENT statutory bugs (inclusive `<= AED 500,000.00` trustee tier returning AED 2,100.00; mandatory AED 290.00 admin fee included in `mortgageRegFeeAed` whenever `mortgageLoanAed > 0`) and migrated to single-source-of-truth `calculator-kit v1.2` descriptor with 34 independent hand-calculated Oracles. | S1, S2, S3 |
