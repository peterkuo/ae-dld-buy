# Dubai DLD 4% & LTV Calc (`ae-dld-buy`)

An offline-first Dubai residential property closing cost and UAE Central Bank (CBUAE) Loan-to-Value (LTV) calculator (`data-region="AE"`, `v001 · Beta`), running 100% locally in the browser with zero tracking or uploads.

Part of the [TaiOne Web Apps](https://peterkuo.github.io/webApps/) collection.

## What it calculates

- **DLD Transfer Fee**: 4.00% of property purchase price.
- **Title Deed / Oqood Issuance**: AED 580 fixed fee.
- **Registration Trustee Fee**: AED 2,000 + 5% VAT (below AED 500,000) or AED 4,000 + 5% VAT (AED 500,000 and above); waived in off-plan developer registration mode.
- **Real Estate Broker Commission**: Standard 2.00% + 5% UAE VAT (2.10% total), with optional toggles for 0% direct developer or pre-VAT comparison.
- **Mortgage Registration**: 0.25% of the loan amount (plus optional AED 290 DLD admin/knowledge fee), or AED 0 for cash buyers.
- **UAE Central Bank (CBUAE) LTV Caps**:
  - First Home (`≤ AED 5M`): **80%** Expat Resident / **85%** UAE National
  - First Home (`> AED 5M`): **65%** Expat Resident / **70%** UAE National
  - 2nd / Investment Property: **60%** Expat Resident / **65%** UAE National
  - Off-Plan Property: **50%** cap across all buyers

All monetary calculations use integer fils (`1 AED = 100 fils`) for exact zero-tail-error conservation (`downPaymentFils + loanFils === priceFils`).

## Page views

On the official site, [GoatCounter](https://www.goatcounter.com/help/privacy) counts online page visits under the fixed path `/ae-dld-buy/`. The request uses a fixed title and a random cache buster. It excludes URL parameters, fragments, user input and actions. Local previews, offline launches and downloaded files skip counting.

## Updates and offline use

Browser tabs check for a new release each time you open or reload the page. An installed app keeps a separate copy. Use **? → Check for updates and install** in the installed app to upgrade it.

With the page focused, use Ctrl+S, ⌘S or **? → Download offline HTML** to save a standalone portable `ae-dld-buy.html` copy.

## Development

Use Node.js 22.15+ or 24+ and Git. Run from the project root:

```sh
node tools/prepare-preview.mjs
node --test tools/verify.mjs
node tools/preview.mjs
```

Currently in `v001 · Beta` with bilingual **English (`en`)** and **Arabic (`ar`, RTL)** UI (`[ar, en]`, falling back to `en` for unsupported primary languages).

## Author and license

I write under the pen name TaiOne, which sounds like Taiwan. If these little tools make your day a bit easier, I hope they’ll bring Taiwan a little closer to your heart.

[MIT License](LICENSE) · [Handoff](docs/HANDOFF.md)
