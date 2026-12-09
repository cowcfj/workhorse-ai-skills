---
name: check-api-docs-first
description: 強制 AI 在開發前主動查閱外部 API 與框架的最新官方文件，避免依賴過時的訓練記憶。
license: MIT
metadata:
  author: cow chan
  repository: https://github.com/cowcfj/workhorse-ai-skills
---

# 📖 Check API Docs First (主動查閱最新文檔)

## 📌 為什麼需要這個技能？
AI 的訓練資料可能過時，尤其在面對快速迭代的 API（如 Notion API, Chrome Extension MV3, Next.js, React 等）時，憑藉記憶寫出來的代碼很容易會報錯、使用廢棄的語法，或不符當前最佳實踐。本技能強制要求你在寫代碼前，**必須**透過已掛載的 MCP 工具（如 `context7` 官方文檔庫、`exa-code` 範例搜尋庫，或等效服務）獲取最新的官方文檔。

## 🎯 觸發時機 (When to Use)
當你遇到以下情況，請**立即**執行本技能的標準作業流程：
1. 用戶要求**整合或使用**一個新的第三方函式庫或 API。
2. 你需要**修改或擴充**現有依賴外部 API 的功能（例如 Notion API 的 Block 解析邏輯）。
3. 你對某個 API 方法的具體參數、限制或最新寫法**不確定**時。
4. 被專案的 `AGENTS.md` 或其他規則明確要求調用本技能時。

---

## 🚀 標準作業流程 (SOP)

### 第一步：找出精確的 Library ID (Resolve Library ID)
**嚴禁**自己猜測 ID。你必須先使用具備 API 文件庫搜尋能力的 MCP 工具（例如 Context7 `resolve-library-id` 或類似功能的 MCP 工具）查詢。

**Action:**
呼叫負責搜尋 Library ID 的 MCP 工具
- 輸入你要查詢的技術棧或套件名稱 (例如: "Notion API", "Chrome Extensions", "stripe")

> [!TIP]
> **Fallback 機制 (找不到 ID 時)**  
> 如果該工具回報找不到符合的 library ID（特別是冷門或私有的庫），請切換使用常規的 Web Search (例如 `search_web`) 搜尋官方文件，或請求用戶提供官方 API 文件的直接連結供你抓取。

### 第二步：獲取最新的官方文件 (Get Library Docs)
根據上一步返回的 ID，精準獲取官方文件。

**Action:**
呼叫負責獲取 Library Docs 的 MCP 工具（例如 Context7 `get-library-docs` 或等效工具）
- 傳入第一步獲得的精確 ID (例如 `context7CompatibleLibraryID`)。
- `topic`: 指定你需要查閱的具體主題 (例如: "creating a block", "authentication flow", "service worker message passing")。若主題太空泛（如 "all" 或 "API"），可能會消耗過多 Token 且抓不到重點。建議先查高階架構，再查具體端點。
- 根據需要調整擷取的 tokens 數量（預設 5000 即可）。

### 第三步：(選用) 尋找實際程式碼範例 (Get Code Context)
如果官方文件不夠清晰，或者你想看 GitHub/Stack Overflow 上的實際用法。

**Action:**
呼叫負責提供 Web 程式碼上下文的 MCP 工具（例如 `exa-code` 的 `get_code_context_exa` 或等效 AI 搜尋工具）
- 傳入具體的問題 (例如: "Notion API append block children example code", "Chrome MV3 service worker fetch intercept")。

### 第四步：閱讀並應用 (Read and Apply)
1. 深入閱讀剛剛獲取到的最新文件與範例。
2. 基於**文件中的規範**（而非你本身的訓練記憶）來設計或修改程式碼。
3. **查無此法 (Hallucination Prevention)**：如果文件中完全找不到你要操作的方法或屬性，**絕對禁止自行發明**，必須明確回報給用戶：「在最新的官方文件中，找不到某某方法，是否拼寫有誤或已被棄用？」。

### 第五步：知識沉澱 (Knowledge Annotation)
如果你在查閱過程與實際開發中，發現了官方文件沒有寫清楚的**坑 (Gotchas)**、**版本差異**或**特殊最佳實踐**。

**Action:**
主動呼叫管理知識庫的 MCP 工具（例如 `add_observations` 寫入 Knowledge Graph 等機制）
- 將這些「血淚教訓」記錄下來，讓未來的開發任務也能受惠。

---

> [!WARNING]
> **紅線禁令**：絕對不可以跳過查閱步驟，直接憑記憶撰寫第三方 API 的呼叫代碼！如果依賴的 Context7 MCP 伺服器沒有啟用，請要求用戶啟動或提供文件。如果官方文中沒有提及的方法，**寧可報錯也不准瞎猜**。

---

> Part of [Workhorse AI Skills（牛馬技能）](https://github.com/cowcfj/workhorse-ai-skills) by cow chan.
