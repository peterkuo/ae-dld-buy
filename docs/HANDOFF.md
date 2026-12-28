# ae-dld-buy 接手紀錄

## 施工前查核與產品定位

- **建立日期**：2026-12-28（第三期國家特化 App 產線首發）
- **地區分類**：**(A) 類硬法規／硬格式地區限定 App**，`data-region="AE"`（United Arab Emirates / Dubai）
- **當前版本**：`v001 · Beta`（`version.js`: `RELEASE = 'v001'`，頁首低調顯示 `v001 · Beta by TaiOne`）
- **語系範圍**：Beta 期支援雙語 `[ar, en]`（首選不支援時依 `languages.md` 自動回退 `en`；切換 `ar` 同步設定 `dir="rtl"` 並以 `\u2066...\u2069` Bidi 隔離保護 `%` 與 `AED` 數字）；#language 收折於 `<dialog>` 頂端（R127）。`tools/directory-names.json` 已填齊全部 18 語系名稱並註明 UAE／杜拜。
- **法定常數 `LAW_META`**（匯出於 `calc.js`）：
  - `region: 'AE'`、`taxYear: '2025-2026'`、`effectiveFrom: '2025-01-01'`、`reviewDue: '2027-06-30'`
  - `authority: 'Dubai Land Department (DLD) & Central Bank of the UAE (CBUAE)'`
  - 超過 `reviewDue` 自動顯示低調黃色警示條 `#lawReviewBanner` 但保持開放試算（R130）。

## 品質驗收與評審團 2.1 紀錄

- **獨立唯讀評審團 2.1 分數**：**`93 / 100`**（**零 P0 / 零 P1**）
- **合規底線燈號**：R105 Pass / R110 Pass / R099 Pass / R053 Pass / R127 Pass / R130 Pass
- **評審後順手修繕之 3 項 P2**：
  1. `buildSummaryText()`（`app.js`）補入選配 `AED 290` 抵押管理費標註，使複製／分享明細與總計完全吻合。
  2. `@media print`（`style.css`）加入 `#lawReviewBanner[hidden] { display: none !important; }` 保護，未逾期時列印不誤露警示條。
  3. 房價級距鈕與價格輸入框（`app.js`）跨過 `AED 5M` LTV 斷崖來回切換時，若原本為 `Min` 則同步跟隨 `prevMin → nextMin`；Trustee 說明改用不斷行空白 `\u00A0`。
- **自動化硬防線**（終版修繕後全量重跑全綠）：
  - `node tools/prepare-preview.mjs`：`v001`（重建 `offline.html`）
  - `node --test tools/verify.mjs`：**20 / 20 pass**（含 `LAW_META`、`Date.UTC` 跨期測試、4% DLD / AED 580 / 2k-4k+VAT Trustee / 2%+VAT Broker / 0.25% Mortgage Reg / CBUAE LTV 斷崖與預售屋上限、整數 fils 零尾差守恆、18 語目錄驗證、離線白名單、SW 一致性、無孤兒控件）
  - `node C:\projects\webApp\webapp-kit\tools\stability-lint.mjs ae-dld-buy --strict`：**0 error(s), 0 warn(s)**
  - `node C:\projects\webApp\webapp-kit\tools\stability-smoke.mjs ae-dld-buy`：**8 / 8 gates PASS**
- **雙端與 RTL 實機無頭截圖實測（Edge CDP 隔離上下文）**：
  - 桌機 `1280×800`：`headerHeight: 44px`、`scrollWidth: 1280`、`shRatio: 1.00`（左輸入右結果一屏收盡）
  - 手機 `390×844`（英文 Inputs / Breakdown）：`headerHeight: 44px`、`scrollWidth: 390`、`shRatio: 1.00` / `1.31`（雙語意分頁＋吸頂即時摘要條）
  - 手機 `390×844`（`?lang=ar` 阿拉伯文 RTL）：`dir="rtl"`、`headerHeight: 44px`、`scrollWidth: 390`、`shRatio: 1.00`（RTL 鏡像與數字排版清晰無溢位）
  - 實機 iPhone / iPad Safari、Android Chrome 仍屬 `pending` 待線上發布後補驗。

## 公開清單 18 語系一句話自然簡介草稿（R040）

- `en`: Estimate Dubai property DLD 4% transfer fees, trustee & broker costs, and UAE Central Bank LTV limits offline (UAE).
- `zh-TW`: 離線試算杜拜買房 DLD 4% 過戶費、託管與仲介費及阿聯酋央行首購 LTV 成數上限（阿聯酋適用）。
- `zh-CN`: 离线测算迪拜买房 DLD 4% 过户费、托管与中介费及阿联酋央行首套 LTV 成数上限（阿联酋适用）。
- `ja`: ドバイ不動産のDLD 4%登記料・信託手数料・仲介料とUAE中央銀行LTV上限をオフライン試算（UAE向け）。
- `ko`: 두바이 부동산 DLD 4% 이전비·수탁·중개 수수료 및 UAE 중앙은행 LTV 한도 오프라인 계산기(UAE).
- `es`: Calcula sin conexión la tasa DLD del 4 %, honorarios de fideicomiso y corredor y límites LTV en Dubái (EAU).
- `pt`: Calcule offline a taxa DLD de 4%, custos de registro e corretagem e limites de LTV em Dubai (EAU).
- `fr`: Estimez hors ligne les frais DLD de 4 %, frais de fiducie et courtage et plafonds LTV à Dubaï (ÉAU).
- `de`: Berechnet offline 4 % DLD-Gebühr, Treuhand- & Maklerkosten sowie VAE-Zentralbank-LTV-Limits für Dubai (VAE).
- `it`: Calcola offline l'imposta DLD del 4%, costi di trustee e agenzia e limiti LTV a Dubai (EAU).
- `ru`: Офлайн-расчёт сбора DLD 4%, комиссий трасти и брокера и лимитов LTV ЦБ ОАЭ при покупке в Дубае (ОАЭ).
- `tr`: Dubai konut alımında %4 DLD devir harcı, mütevelli, komisyon ve BAE Merkez Bankası LTV sınırlarını çevrimdışı hesaplayın (BAE).
- `ar`: احسب دون إنترنت رسوم دائرة الأراضي 4% وأمين التسجيل والوسيط وسقف التمويل العقاري في دبي (الإمارات).
- `hi`: दुबई प्रॉपर्टी खरीद पर 4% DLD शुल्क, ट्रस्टी व ब्रोकर खर्च और UAE सेंट्रल बैंक LTV सीमा ऑफ़लाइन आंकें (UAE)।
- `bn`: দুবাই সম্পত্তি ক্রয়ে ৪% DLD ফি, ট্রাস্টি ও ব্রোকার খরচ এবং UAE কেন্দ্রীয় ব্যাংকের LTV সীমা অফলাইনে হিসাব করুন (UAE)।
- `id`: Hitung luring/luring biaya DLD 4%, wali amanat, broker, dan batas LTV Bank Sentral UEA untuk properti Dubai (UEA).
- `vi`: Ước tính ngoại tuyến phí DLD 4%, phí ủy thác, môi giới và hạn mức LTV ngân hàng trung ương tại Dubai (UAE).
- `th`: คำนวณค่าโอน DLD 4% ค่าทรัสตี นายหน้า และเพดานสินเชื่อ LTV ในดูไบแบบออฟไลน์ (UAE)

## 發布狀態（GH 單線解耦 R181）

- **目前狀態**：已完成乾淨本機 Git 提交（`main`）並登記 Local 清單（`catalog.mjs`），**無遠端倉、未推送**。
- **後續交辦**：**待 GH 發布員統一建倉、推送、啟用 Pages 與投遞 `directory-queue`**。

## GitHub 發布紀錄（GH 發布員）
- **發布時間**：2026-12-28T02:10:04.385Z
- **GitHub 儲存庫**：https://github.com/peterkuo/ae-dld-buy（Public，分支 `main`）
- **Pages 來源**：`main` 根目錄（`/`）
- **正式網址**：https://peterkuo.github.io/ae-dld-buy/
- **發布版號**：v001
- **公關佇列**：已透過 `publish-app.mjs ae-dld-buy --sync --queue` 投遞至 `webApps` 待合批收錄。
