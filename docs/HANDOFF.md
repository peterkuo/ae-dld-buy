# HANDOFF — ae-dld-buy

- **Status**: `PUBLISHED_AND_UPGRADED` (`v003`, pushed to `origin/main` at `https://github.com/peterkuo/ae-dld-buy`)
- **Updated**: `2026-12-31`
- **Shell**: `calculator-kit v1.2` / locked `v1.1.0-shell` (`SHELL_VERIFIED: true`)
- **Law Spec**: [docs/LAW-SPEC.md](LAW-SPEC.md) — `R0-VERIFIED` (`check-law-spec.mjs --require-r0-verified` PASS)
- **Test Profile**: [tools/test-profile.json](../tools/test-profile.json) (`R219 confirmed v003`)
- **Hard Gates**: All 8/8 gates verified via `run-all-gates.mjs ae-dld-buy` (`34` independent hand-calculated Oracles + `10` R230 checks + `0` lint errors/warnings + CDP desktop/mobile/print `validMetrics: true, overflow: false`)
- **Independent Jury 2.2 Focused Audit**: **PASS — 95 / 100** (`0 P0 / 0 P1`, `2 P2` minor polish notes: mobile summary strip ellipsis on 7-digit AED values, untranslated `Max` token in cash LTV status line).

## T1-URGENT Statutory Remediation Summary (`v002` → `v003`)
1. **AED 500,000 Registration Trustee Fee Boundary Fixed**: Changed strict `< 500,000` to statutory inclusive `<= AED 500,000.00` (`50,000,000` fils), so exact `AED 500,000.00` correctly charges `AED 2,000 + 5% VAT = AED 2,100.00` (`210,000` fils) and `AED 500,000.01+` charges `AED 4,000 + 5% VAT = AED 4,200.00` (`420,000` fils).
2. **Mandatory AED 290 DLD Mortgage Admin Fee Fixed**: Included `AED 290.00` (`29,000` fils) by default in `mortgageRegFeeAed = roundHalfUp(mortgageLoanAed * 25 / 10000) + 290` whenever `mortgageLoanAed > 0` (`0` for cash), resolving the legacy `includeMortgageAdmin=false` under-calculation.
3. **Single-Source-of-Truth `calculator-kit v1.2` Upgrade**: Migrated from hand-written `calc.js` to `tools/calculator-kit/descriptor.json` + compiled `calc.js`, `tools/oracles/compact.json` (34 independent Oracles + 3 boundary probes), trilingual `en` / `ar` (RTL) / `zh-TW`, SHA-256 CSP `offline.html`, and Dubai architectural icon set (`tools/icons.mjs`).
