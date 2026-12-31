'use strict';
// Auto-generated calculator-kit descriptor payload for classic script & CommonJS adapters.
(function (root) {
  const descriptor = Object.freeze({
  "schemaVersion": "1.0.0",
  "id": "ae-dld-buy",
  "revision": "1.1.0",
  "mode": "production",
  "templates": [
    "A",
    "B",
    "D"
  ],
  "crossPeriodPolicy": "eventDate",
  "LAW_META": {
    "region": "AE",
    "jurisdiction": "United Arab Emirates — Dubai (DLD & CBUAE)",
    "taxYear": 2026,
    "effectiveFrom": "2026-01-01",
    "effectiveTo": "2026-12-31",
    "reviewDue": "2027-01-15",
    "authority": "Dubai Land Department (DLD) & Central Bank of the UAE (CBUAE)",
    "officialUrl": "https://dubailand.gov.ae/en/eservices/request-for-register-real-estate-sale/",
    "checkedAt": "2026-12-31",
    "timeZone": "Asia/Dubai",
    "sources": [
      "Dubai Land Department (DLD) — Real Estate Sale Registration & Transfer Fees: 4% Transfer Fee, Registration Trustee Fee AED 2,000 (<= AED 500,000) / AED 4,000 (> AED 500,000) + 5% VAT, Title Deed Issuance AED 580.",
      "Dubai Land Department (DLD) — Mortgage Registration Service Fees: 0.25% of Mortgage Principal + AED 290 Admin/Knowledge/Innovation.",
      "Central Bank of the UAE (CBUAE) — Regulations Regarding Mortgage Loans: Max LTV 80%/85% (<= AED 5M first home), 65%/70% (> AED 5M first home), 60%/65% (2nd/investment), 50% (off-plan)."
    ],
    "exclusions": [
      "Does not include bank mortgage arrangement fees (typically 0.5%–1% + VAT), property valuation fees (AED 2,500–3,500 + VAT), developer NOC fees (AED 500–5,000), or pro-rata service charges.",
      "Does not cover commercial land plots with different title deed map fees or gifted/family transfer reduced 0.125% DLD fee schedules."
    ],
    "assumptions": [
      "All AED amounts are computed in exact integer fils (1 AED = 100 fils) with HALF_UP rounding to 2 decimal places.",
      "DLD transfer fee (4%) and trustee fee are calculated on the purchase price (or DLD valuation if higher); 5% UAE VAT applies to trustee and brokerage fees."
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
      "id": "ae-dld-buy-2026",
      "from": "2026-01-01",
      "toExclusive": "2027-01-01",
      "paramsRef": "ae2026"
    }
  ],
  "format": {
    "currency": "AED",
    "moneyDigits": 2,
    "decimal": ".",
    "group": ",",
    "date": "YYYY-MM-DD",
    "rounding": "HALF_UP"
  },
  "inputs": [
    {
      "id": "purchasePriceAed",
      "type": "money",
      "min": "100",
      "max": "50000000000",
      "default": "2000000.00",
      "allowGrouping": false,
      "privacy": "private",
      "required": true
    },
    {
      "id": "mortgageLoanAed",
      "type": "money",
      "min": "0",
      "max": "50000000000",
      "default": "0.00",
      "allowGrouping": false,
      "privacy": "private",
      "required": true
    },
    {
      "id": "propertyType",
      "type": "enum",
      "options": [
        "ready",
        "off_plan"
      ],
      "default": "ready",
      "privacy": "private",
      "required": true
    },
    {
      "id": "buyerResidency",
      "type": "enum",
      "options": [
        "expat",
        "uae_national"
      ],
      "default": "expat",
      "privacy": "private",
      "required": true
    },
    {
      "id": "purchasePurpose",
      "type": "enum",
      "options": [
        "first_home",
        "investment"
      ],
      "default": "first_home",
      "privacy": "private",
      "required": true
    },
    {
      "id": "brokerCommission",
      "type": "enum",
      "options": [
        "standard_2pct_vat",
        "direct_0pct"
      ],
      "default": "standard_2pct_vat",
      "privacy": "private",
      "required": true
    }
  ],
  "params": {
    "ae2026": {
      "zero": "0",
      "one": "1",
      "two": "2",
      "four": "4",
      "five": "5",
      "twentyFive": "25",
      "fifty": "50",
      "sixty": "60",
      "sixtyFive": "65",
      "seventy": "70",
      "eighty": "80",
      "eightyFive": "85",
      "hundred": "100",
      "tenThousand": "10000",
      "trusteeCliffFils": "50000000",
      "trusteeLowInclVatFils": "210000",
      "trusteeHighInclVatFils": "420000",
      "titleDeedFils": "58000",
      "mortgageAdminFils": "29000",
      "ltvCliffFils": "500000000",
      "validPropertyTypeTable": {
        "ready": "1",
        "off_plan": "1"
      },
      "isOffPlanTable": {
        "ready": "0",
        "off_plan": "1"
      },
      "validResidencyTable": {
        "expat": "1",
        "uae_national": "1"
      },
      "isUaeNationalTable": {
        "expat": "0",
        "uae_national": "1"
      },
      "validPurposeTable": {
        "first_home": "1",
        "investment": "1"
      },
      "isInvestmentTable": {
        "first_home": "0",
        "investment": "1"
      },
      "validBrokerTable": {
        "standard_2pct_vat": "1",
        "direct_0pct": "1"
      },
      "hasBrokerTable": {
        "standard_2pct_vat": "1",
        "direct_0pct": "0"
      }
    }
  },
  "nodes": [
    {
      "id": "guardPrice",
      "op": "round.clamp",
      "args": [
        "$in.purchasePriceAed"
      ],
      "hardMin": "100",
      "hardMax": "50000000000",
      "errorField": "purchasePriceAed"
    },
    {
      "id": "guardLoan",
      "op": "round.clamp",
      "args": [
        "$in.mortgageLoanAed"
      ],
      "hardMin": "0",
      "hardMax": "50000000000",
      "errorField": "mortgageLoanAed"
    },
    {
      "id": "loanExcess",
      "op": "math.sub",
      "args": [
        "$in.mortgageLoanAed",
        "$in.purchasePriceAed"
      ],
      "requires": [
        "$n.guardPrice",
        "$n.guardLoan"
      ]
    },
    {
      "id": "guardLoanWithinPrice",
      "op": "round.clamp",
      "args": [
        "$n.loanExcess"
      ],
      "hardMin": "-50000000000",
      "hardMax": "0",
      "errorField": "mortgageLoanAed"
    },
    {
      "id": "propValidRaw",
      "op": "lookup.exact",
      "args": [
        "$p.validPropertyTypeTable",
        "$in.propertyType"
      ]
    },
    {
      "id": "guardPropertyType",
      "op": "round.clamp",
      "args": [
        "$n.propValidRaw"
      ],
      "hardMin": "1",
      "hardMax": "1",
      "errorField": "propertyType"
    },
    {
      "id": "resValidRaw",
      "op": "lookup.exact",
      "args": [
        "$p.validResidencyTable",
        "$in.buyerResidency"
      ]
    },
    {
      "id": "guardResidency",
      "op": "round.clamp",
      "args": [
        "$n.resValidRaw"
      ],
      "hardMin": "1",
      "hardMax": "1",
      "errorField": "buyerResidency"
    },
    {
      "id": "purpValidRaw",
      "op": "lookup.exact",
      "args": [
        "$p.validPurposeTable",
        "$in.purchasePurpose"
      ]
    },
    {
      "id": "guardPurpose",
      "op": "round.clamp",
      "args": [
        "$n.purpValidRaw"
      ],
      "hardMin": "1",
      "hardMax": "1",
      "errorField": "purchasePurpose"
    },
    {
      "id": "brokerValidRaw",
      "op": "lookup.exact",
      "args": [
        "$p.validBrokerTable",
        "$in.brokerCommission"
      ]
    },
    {
      "id": "guardBroker",
      "op": "round.clamp",
      "args": [
        "$n.brokerValidRaw"
      ],
      "hardMin": "1",
      "hardMax": "1",
      "errorField": "brokerCommission"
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
      "id": "isOffPlanNum",
      "op": "lookup.exact",
      "args": [
        "$p.isOffPlanTable",
        "$in.propertyType"
      ],
      "requires": [
        "$n.guardPropertyType"
      ]
    },
    {
      "id": "isOffPlan",
      "op": "logic.eq",
      "args": [
        "$n.isOffPlanNum",
        "$p.one"
      ]
    },
    {
      "id": "isUaeNum",
      "op": "lookup.exact",
      "args": [
        "$p.isUaeNationalTable",
        "$in.buyerResidency"
      ],
      "requires": [
        "$n.guardResidency"
      ]
    },
    {
      "id": "isUaeNational",
      "op": "logic.eq",
      "args": [
        "$n.isUaeNum",
        "$p.one"
      ]
    },
    {
      "id": "isInvestNum",
      "op": "lookup.exact",
      "args": [
        "$p.isInvestmentTable",
        "$in.purchasePurpose"
      ],
      "requires": [
        "$n.guardPurpose"
      ]
    },
    {
      "id": "isInvestment",
      "op": "logic.eq",
      "args": [
        "$n.isInvestNum",
        "$p.one"
      ]
    },
    {
      "id": "hasBrokerNum",
      "op": "lookup.exact",
      "args": [
        "$p.hasBrokerTable",
        "$in.brokerCommission"
      ],
      "requires": [
        "$n.guardBroker"
      ]
    },
    {
      "id": "hasBroker",
      "op": "logic.eq",
      "args": [
        "$n.hasBrokerNum",
        "$p.one"
      ]
    },
    {
      "id": "dldTransferFeeAed",
      "op": "math.mulDivRound",
      "args": [
        "$in.purchasePriceAed",
        "$p.four",
        "$p.hundred"
      ],
      "requires": [
        "$n.guardPrice",
        "$n.guardLoanWithinPrice"
      ]
    },
    {
      "id": "priceAtOrBelow500k",
      "op": "logic.lte",
      "args": [
        "$in.purchasePriceAed",
        "$p.trusteeCliffFils"
      ],
      "requires": [
        "$n.guardPrice"
      ]
    },
    {
      "id": "isReady",
      "op": "logic.not",
      "args": [
        "$n.isOffPlan"
      ]
    },
    {
      "id": "isLowerTrusteeTier",
      "op": "logic.and",
      "args": [
        "$n.isReady",
        "$n.priceAtOrBelow500k"
      ]
    },
    {
      "id": "readyTrusteeFee",
      "op": "logic.if",
      "args": [
        "$n.priceAtOrBelow500k",
        "$p.trusteeLowInclVatFils",
        "$p.trusteeHighInclVatFils"
      ]
    },
    {
      "id": "trusteeFeeRaw",
      "op": "logic.if",
      "args": [
        "$n.isOffPlan",
        "$n.zeroVal",
        "$n.readyTrusteeFee"
      ]
    },
    {
      "id": "trusteeFeeInclVatAed",
      "op": "math.add",
      "args": [
        "$n.trusteeFeeRaw",
        "$p.zero"
      ]
    },
    {
      "id": "titleDeedFeeAed",
      "op": "math.add",
      "args": [
        "$p.titleDeedFils",
        "$p.zero"
      ],
      "requires": [
        "$n.guardPrice"
      ]
    },
    {
      "id": "hasMortgage",
      "op": "logic.gt",
      "args": [
        "$in.mortgageLoanAed",
        "$p.zero"
      ],
      "requires": [
        "$n.guardLoanWithinPrice"
      ]
    },
    {
      "id": "mortgagePctFee",
      "op": "math.mulDivRound",
      "args": [
        "$in.mortgageLoanAed",
        "$p.twentyFive",
        "$p.tenThousand"
      ],
      "requires": [
        "$n.guardLoanWithinPrice"
      ]
    },
    {
      "id": "mortgageFeeWithAdmin",
      "op": "math.add",
      "args": [
        "$n.mortgagePctFee",
        "$p.mortgageAdminFils"
      ]
    },
    {
      "id": "mortgageRegFeeAed",
      "op": "logic.if",
      "args": [
        "$n.hasMortgage",
        "$n.mortgageFeeWithAdmin",
        "$n.zeroVal"
      ]
    },
    {
      "id": "dldPlusTrustee",
      "op": "math.add",
      "args": [
        "$n.dldTransferFeeAed",
        "$n.trusteeFeeInclVatAed"
      ]
    },
    {
      "id": "dldPlusTitle",
      "op": "math.add",
      "args": [
        "$n.dldPlusTrustee",
        "$n.titleDeedFeeAed"
      ]
    },
    {
      "id": "totalDldGovtFeesAed",
      "op": "math.add",
      "args": [
        "$n.dldPlusTitle",
        "$n.mortgageRegFeeAed"
      ]
    },
    {
      "id": "brokerBaseRaw",
      "op": "math.mulDivRound",
      "args": [
        "$in.purchasePriceAed",
        "$p.two",
        "$p.hundred"
      ],
      "requires": [
        "$n.guardPrice"
      ]
    },
    {
      "id": "brokerVatRaw",
      "op": "math.mulDivRound",
      "args": [
        "$n.brokerBaseRaw",
        "$p.five",
        "$p.hundred"
      ]
    },
    {
      "id": "brokerWithVat",
      "op": "math.add",
      "args": [
        "$n.brokerBaseRaw",
        "$n.brokerVatRaw"
      ]
    },
    {
      "id": "brokerFeeInclVatAed",
      "op": "logic.if",
      "args": [
        "$n.hasBroker",
        "$n.brokerWithVat",
        "$n.zeroVal"
      ]
    },
    {
      "id": "totalClosingCostsAed",
      "op": "math.add",
      "args": [
        "$n.totalDldGovtFeesAed",
        "$n.brokerFeeInclVatAed"
      ]
    },
    {
      "id": "downPaymentAed",
      "op": "math.sub",
      "args": [
        "$in.purchasePriceAed",
        "$in.mortgageLoanAed"
      ],
      "requires": [
        "$n.guardLoanWithinPrice"
      ]
    },
    {
      "id": "totalUpfrontCashAed",
      "op": "math.add",
      "args": [
        "$n.downPaymentAed",
        "$n.totalClosingCostsAed"
      ]
    },
    {
      "id": "priceAtOrBelow5M",
      "op": "logic.lte",
      "args": [
        "$in.purchasePriceAed",
        "$p.ltvCliffFils"
      ],
      "requires": [
        "$n.guardPrice"
      ]
    },
    {
      "id": "ltvFirstLow",
      "op": "logic.if",
      "args": [
        "$n.isUaeNational",
        "$p.eightyFive",
        "$p.eighty"
      ]
    },
    {
      "id": "ltvFirstHigh",
      "op": "logic.if",
      "args": [
        "$n.isUaeNational",
        "$p.seventy",
        "$p.sixtyFive"
      ]
    },
    {
      "id": "ltvFirst",
      "op": "logic.if",
      "args": [
        "$n.priceAtOrBelow5M",
        "$n.ltvFirstLow",
        "$n.ltvFirstHigh"
      ]
    },
    {
      "id": "ltvInvest",
      "op": "logic.if",
      "args": [
        "$n.isUaeNational",
        "$p.sixtyFive",
        "$p.sixty"
      ]
    },
    {
      "id": "ltvReady",
      "op": "logic.if",
      "args": [
        "$n.isInvestment",
        "$n.ltvInvest",
        "$n.ltvFirst"
      ]
    },
    {
      "id": "cbuaeMaxLtvRaw",
      "op": "logic.if",
      "args": [
        "$n.isOffPlan",
        "$p.fifty",
        "$n.ltvReady"
      ]
    },
    {
      "id": "cbuaeMaxLtvPct",
      "op": "math.add",
      "args": [
        "$n.cbuaeMaxLtvRaw",
        "$p.zero"
      ]
    },
    {
      "id": "cbuaeMaxLoanAed",
      "op": "math.mulDivRound",
      "args": [
        "$in.purchasePriceAed",
        "$n.cbuaeMaxLtvPct",
        "$p.hundred"
      ]
    },
    {
      "id": "actualLtvBps",
      "op": "math.mulDivRound",
      "args": [
        "$in.mortgageLoanAed",
        "$p.tenThousand",
        "$in.purchasePriceAed"
      ],
      "requires": [
        "$n.guardLoanWithinPrice"
      ]
    },
    {
      "id": "closingPctBps",
      "op": "math.mulDivRound",
      "args": [
        "$n.totalClosingCostsAed",
        "$p.tenThousand",
        "$in.purchasePriceAed"
      ],
      "requires": [
        "$n.guardPrice"
      ]
    },
    {
      "id": "exceedsCbuaeLtv",
      "op": "logic.gt",
      "args": [
        "$in.mortgageLoanAed",
        "$n.cbuaeMaxLoanAed"
      ],
      "requires": [
        "$n.guardLoanWithinPrice"
      ]
    }
  ],
  "outputs": [
    {
      "id": "dldTransferFeeAed",
      "ref": "$n.dldTransferFeeAed",
      "type": "money",
      "primary": false
    },
    {
      "id": "trusteeFeeInclVatAed",
      "ref": "$n.trusteeFeeInclVatAed",
      "type": "money",
      "primary": false
    },
    {
      "id": "titleDeedFeeAed",
      "ref": "$n.titleDeedFeeAed",
      "type": "money",
      "primary": false
    },
    {
      "id": "mortgageRegFeeAed",
      "ref": "$n.mortgageRegFeeAed",
      "type": "money",
      "primary": false
    },
    {
      "id": "totalDldGovtFeesAed",
      "ref": "$n.totalDldGovtFeesAed",
      "type": "money",
      "primary": false
    },
    {
      "id": "brokerFeeInclVatAed",
      "ref": "$n.brokerFeeInclVatAed",
      "type": "money",
      "primary": false
    },
    {
      "id": "totalClosingCostsAed",
      "ref": "$n.totalClosingCostsAed",
      "type": "money",
      "primary": true
    },
    {
      "id": "downPaymentAed",
      "ref": "$n.downPaymentAed",
      "type": "money",
      "primary": false
    },
    {
      "id": "totalUpfrontCashAed",
      "ref": "$n.totalUpfrontCashAed",
      "type": "money",
      "primary": false
    },
    {
      "id": "cbuaeMaxLtvPct",
      "ref": "$n.cbuaeMaxLtvPct",
      "type": "integer",
      "primary": false
    },
    {
      "id": "cbuaeMaxLoanAed",
      "ref": "$n.cbuaeMaxLoanAed",
      "type": "money",
      "primary": false
    },
    {
      "id": "actualLtvBps",
      "ref": "$n.actualLtvBps",
      "type": "integer",
      "primary": false
    },
    {
      "id": "closingPctBps",
      "ref": "$n.closingPctBps",
      "type": "integer",
      "primary": false
    },
    {
      "id": "exceedsCbuaeLtv",
      "ref": "$n.exceedsCbuaeLtv",
      "type": "boolean",
      "primary": false
    },
    {
      "id": "isLowerTrusteeTier",
      "ref": "$n.isLowerTrusteeTier",
      "type": "boolean",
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
