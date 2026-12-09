---
name: check-api-docs-first
description: Check up-to-date official documentation and project-pinned versions before writing code that integrates third-party APIs, SDKs, or frameworks, avoiding outdated training memory and hallucinated methods. Trigger when integrating a new library or API, modifying API-dependent code, upgrading or debugging deprecated calls, or whenever uncertain about parameters, syntax, or constraints.
license: MIT
metadata:
  author: cow chan
  repository: https://github.com/cowcfj/workhorse-ai-skills
---

# 📖 Check API Docs First（開發前查閱官方文件）

## 📌 為什麼需要這個技能？

AI 的訓練資料容易過時，面對快速迭代的外部 API 與框架（如 Notion API、Chrome Extension MV3、Next.js、React、Stripe、Cloudflare Workers 等），僅憑記憶撰寫程式碼常會產生已棄用語法、錯誤參數或不存在的方法。

本技能要求在動手寫碼前，**先核對專案實際鎖定的版本，再查閱對應版本的官方文件或型別定義**。

## 🎯 觸發與略過邊界

### 應該觸發（When to Use）
1. **新增整合**：首次在專案中使用第三方函式庫、SDK、REST/GraphQL API 或 CLI。
2. **修改或擴充**：調整既有的外部 API 整合邏輯、改用新端點或新參數。
3. **版本升級／除錯**：遇到棄用警告、型別錯誤、參數不符或跨大版本升級。
4. **任何不確定時**：對某個 API 的參數名稱、回傳結構、限制或最佳實踐沒有百分之百把握。

### 可直接略過（Skip Conditions）
以下情況不需重複查閱外部文件，避免浪費查詢成本：
- 用戶已在對話中貼出完整的官方文件或 API 規格。
- 僅對專案內**既有且運作正常**的呼叫做局部重構（未更換 API、參數或版本）。
- 僅使用基礎語言標準語法或專案內部自定義工具函式。

---

## 🚀 標準作業流程（SOP）

### Step 1：先確認專案鎖定的版本（Version Pinning）

查文件前，先看專案實際安裝的版本，避免套用新版 API 導致 breaking changes：
- 檢查專案 manifest / lockfile（如 `package.json`、`pyproject.toml`、`Cargo.toml`、`go.mod`、`composer.json` 等）。
- 若套件已安裝於本地（如 `node_modules/`、`site-packages/`），可直接核對其型別定義（`.d.ts`）或原始碼簽名作為 ground truth。
- 若為新引入套件或無版本限制的遠端 REST API，才查閱最新穩定版官方文件。

### Step 2：依優先順序查閱官方文件（Docs Lookup Ladder）

依目前環境可用工具由上往下選擇，**不要因缺少某個 MCP 就卡住任務**：

1. **官方專屬文件工具／MCP**（若有掛載，如平台官方文件 MCP）。
2. **通用文件 MCP（例如 Context7）**：
   - 先呼叫 library 搜尋工具（如 `resolve-library-id`）取得精確 ID，**禁止猜測 ID**。
   - 再呼叫文件查詢工具（如 `query-docs`，實際名稱與參數以當前掛載工具的 schema 為準），傳入精確 ID、具體單一主題的查詢，以及 Step 1 確認的 `version`（若工具支援）。
   - 查詢要聚焦具體概念（如 `"creating a block"`、`"service worker message passing"`），避免傳入 `"all"` 或 `"API"` 這類空泛詞。
3. **Web Search / 官方文件頁抓取**：
   - 若環境未掛載文件 MCP，或 MCP 查無冷門／私有套件，改用瀏覽或搜尋工具查閱官方文件（優先官方網站、`llms.txt`、官方 GitHub README / release notes）。
4. **查無可用來源時停手**：
   - 若無網路、無文件工具且本地無型別可查，停手向用戶說明受限原因，請用戶提供文件連結或貼上規格。

> [!TIP]
> **查詢上限**：單一概念最多嘗試 2–3 次不同關鍵字；若仍找不到，停止反覆查詢，直接向用戶回報找不到對應文件。

### Step 3：（選用）查閱實際程式碼範例

若官方文件對實際串接流程不夠清楚，可使用程式碼搜尋工具（如 `exa-code` 或等效搜尋工具）查詢真實用法範例。

> [!IMPORTANT]
> **權威性優先順序**：GitHub / Stack Overflow 範例常停留在舊版本，僅作結構參考。若範例與官方文件或本地型別定義衝突，**一律以 Step 1–2 的官方文件與實際安裝版本為準**。

### Step 4：依據文件實作並杜絕幻覺

1. 嚴格依照查閱到的文件與版本規範撰寫程式碼，覆蓋訓練記憶中的舊習慣。
2. **查無此法（Hallucination Prevention）**：若官方文件與本地型別中完全找不到某個方法、參數或屬性，**絕對禁止自行編造**。必須明確回報用戶：「在 `<library>@<version>` 官方文件中找不到 `<method/option>`，請確認是否拼寫有誤、已棄用或屬於其他版本。」
3. **可追溯性**：回覆或修改說明中，簡短標註所依據的套件與版本（例如「依據 `zod@3.23` 官方文件」）。

### Step 5：（選用）記錄踩坑與版本差異

若在查閱與實作中發現文件未明寫的踩坑（gotchas）或版本差異：
- 若環境掛載了知識庫／記憶 MCP（如 Knowledge Graph），可將重點沉澱其中。
- 若無此類工具，直接在回覆中簡短提醒用戶即可，**不要嘗試呼叫不存在的 MCP 工具**。

---

## ⚠️ 紅線與環境邊界

- **不憑記憶猜第三方 API**：未經核對不得直接寫出不確定的方法簽名或端點參數。
- **不在任務中途擅自安裝 MCP**：若目前環境沒有掛載 Context7 等文件 MCP，直接走 Step 2 的降級路徑完成任務；僅可在回覆末尾附上一句非阻塞提醒（例如：「可選配 Context7 MCP 提升查閱效率，設定方式見同目錄 `INSTALL.md`」），不得擅自修改使用者的全域 Agent 設定檔。

---

> Part of [Workhorse AI Skills（牛馬技能）](https://github.com/cowcfj/workhorse-ai-skills) by cow chan.
