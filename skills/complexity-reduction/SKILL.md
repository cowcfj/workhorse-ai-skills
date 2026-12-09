---
name: complexity-reduction
description: Use when CodeScene, SonarQube, SonarLint, ESLint complexity, radon, gocyclo, or RuboCop Metrics reports high cyclomatic or cognitive complexity that needs scoped refactoring.
license: MIT
metadata:
  author: cow chan
  repository: https://github.com/cowcfj/workhorse-ai-skills
---

# 複雜度降低技能

透過測量驅動的重構系統性降低 cyclomatic complexity。專注於 Top-N 最複雜函數，逐步驗證改善效果，避免過度重構。

**使用時宣告:** "I'm using the complexity-reduction skill to reduce code complexity."

## 使用時機

- CodeScene/SonarLint 報告平均複雜度上升
- 特定函數被標記為高複雜度
- 預防性品質維護（在複雜度成為痛點前處理）
- **不適用於**: 探索性重構、完全重寫、架構變更

## 核心原則

1. **測量驅動** — 絕不只信工具報告。用腳本測量以取得 ground truth。
2. **Top-N 範圍控制** — 只重構 N 個最複雜函數。抵抗範圍擴張。
3. **逐函數驗證** — 每個函數重構後立刻測量，不批次驗證。
4. **TDD 保護** — 每次重構都要保持測試通過。缺測試先寫測試。
5. **語言邊界** — 預設只確保準確支援 JavaScript/TypeScript。其他語言必須使用用戶提供或專案既有的可信測量工具。

## 代理執行規則

每次執行測試、lint、typecheck 或複雜度測量指令後，必須停止推進流程，等待終端機回傳實際輸出。取得真實輸出後，才可判斷下一步是修正 regression、再次抽取、進入 Step 5，或回報阻塞。

絕不可在未取得真實終端機輸出前自行推測、摘要或編造測試與測量結果。

## 前置條件

開始前確認：

- [ ] 目標函數有測試（**如果缺測試，先寫測試再開始重構**）
- [ ] 有測量工具（見下方測量章節）
- [ ] 知道目標檔案與目標函數
- [ ] 知道當前平均複雜度與 Top-N 函數分數

**如果目標函數缺少測試：**
1. 暫停重構流程
2. 根據當前函數行為撰寫單元測試
3. 確保測試覆蓋率足夠
4. 與用戶確認測試通過後，再開始 Step 1

## 執行流程

```dot
digraph complexity_reduction {
    "前置檢查" [shape=box];
    "確定目標檔案與函數" [shape=box];
    "定位測量腳本" [shape=box];
    "建立基準測量" [shape=box];
    "識別 Top-N 最複雜函數" [shape=box];
    "設計當前函數的重構策略" [shape=box];
    "重構一個函數" [shape=box];
    "執行測試" [shape=diamond];
    "測量新複雜度" [shape=box];
    "複雜度降低了嗎？" [shape=diamond];
    "Commit 這個函數" [shape=box];
    "詢問用戶是否繼續" [shape=diamond];
    "驗證整體平均值" [shape=box];
    "完成" [shape=doublecircle];

    "前置檢查" -> "確定目標檔案與函數";
    "確定目標檔案與函數" -> "定位測量腳本";
    "定位測量腳本" -> "建立基準測量";
    "建立基準測量" -> "識別 Top-N 最複雜函數";
    "識別 Top-N 最複雜函數" -> "設計當前函數的重構策略";
    "設計當前函數的重構策略" -> "重構一個函數";
    "重構一個函數" -> "執行測試";
    "執行測試" -> "重構一個函數" [label="失敗 - 修測試"];
    "執行測試" -> "測量新複雜度" [label="通過"];
    "測量新複雜度" -> "複雜度降低了嗎？";
    "複雜度降低了嗎？" -> "重構一個函數" [label="否 - 調整策略"];
    "複雜度降低了嗎？" -> "Commit 這個函數" [label="是"];
    "Commit 這個函數" -> "詢問用戶是否繼續";
    "詢問用戶是否繼續" -> "設計當前函數的重構策略" [label="繼續下一個"];
    "詢問用戶是否繼續" -> "驗證整體平均值" [label="全部完成"];
    "驗證整體平均值" -> "完成";
}
```

## 逐步 Workflow

### Step 0: 前置檢查

**重構前必須先做：**

1. **驗證測試通過：**
   ```bash
   npm test -- path/to/test.js --runInBand
   # 或你的專案測試指令
   ```

2. **如果基準測試失敗：**
   - 立刻 STOP
   - 向用戶報告失敗的測試
   - 在基準測試通過前不得進行重構

### Step 0.5: 確定目標檔案與函數

若用戶只提供「平均複雜度上升」、專案層級報告，或沒有點名具體檔案，先停止並要求以下其中一項：

- 具體目標檔案路徑
- CodeScene/SonarLint/SonarQube/CI 報告點名的高複雜度函數清單
- 可重現的 complexity report 指令與實際輸出

未確認 target file/function 前，不得進入 Step 1。

### Step 1: 建立基準測量

**建立或使用測量腳本：**

JavaScript/TypeScript 專案使用本技能附帶的 `measure-js.js`。

**語言支援邊界：**

- 本技能預設只保證 JavaScript/TypeScript 測量準確性。
- 針對其他語言，先要求用戶提供該語言已信任的 complexity 測量工具、CI 指令或專案既有腳本。
- 若沒有可用工具，停止重構並回報無法建立可靠基準。
- 不得臨時改寫 `measure-js.js` 作為其他語言 analyzer，除非用戶明確要求建立新工具，且該工具本身有測試驗證。

**先定位測量腳本：**

執行測量前，必須先檢查候選路徑是否存在：

```bash
ls skills/complexity-reduction/measure-js.js
ls .agents/skills/complexity-reduction/measure-js.js
ls ~/.agents/skills/complexity-reduction/measure-js.js
ls scripts/measure-complexity.js
```

只使用已確認存在的路徑，並記錄為 `MEASURE_SCRIPT`。若某個 path 不存在，記錄為不存在，不要盲目執行該 path。若都不存在，停止並回報缺少測量工具。

下方命令中的 `MEASURE_SCRIPT` 是已確認存在的實際路徑占位；執行時必須替換成真實路徑，或在同一個 shell session 先明確設定 shell variable。

**執行基準測量：**

```bash
node MEASURE_SCRIPT path/to/target/file.js --all
```

**記錄你實際使用的腳本路徑，後續步驟必須使用同一路徑。**

**記錄基準：**

- 當前平均複雜度: X.XX
- Top-N 函數及其分數
- 總函數數量

**範例輸出：**

```
Average complexity: 4.12
Top 3 functions:
  Line 135: reconcileRemotePageMissing - complexity 7
  Line 88: resolveSavedPageForHighlightUpdate - complexity 6
  Line 379: acceptContentScriptInjectionContext - complexity 6
```

### Step 2: 識別 Top-N 目標

**選擇 N 的依據：**

- 如果尚不知道目標門檻，**請明確詢問用戶並暫停執行**。
- 取得回覆後，計算基準平均值超出門檻多少：
  - 輕微超標（< 0.5）：Top 3
  - 中度超標（0.5-1.0）：Top 5
  - 嚴重超標（> 1.0）：Top 10

**建立函數清單：**

記錄你將重構的 Top-N 函數，依複雜度從高到低排序。這份清單是你的工作佇列。

**範例：**
```
Top 3 targets:
1. reconcileRemotePageMissing (complexity 7, target ≤4)
2. resolveSavedPageForHighlightUpdate (complexity 6, target ≤4)
3. acceptContentScriptInjectionContext (complexity 6, target ≤4)
```

**重要：** 一次只處理一個函數。完整完成每個函數（設計 → 重構 → 測試 → 測量 → commit）再進入下一個。

### Step 3: 設計重構策略（針對當前函數）

**只針對當前函數，識別抽取機會：**

讀取函數本體並記錄：
- 當前複雜度分數
- 為何複雜（參考下方複雜度來源）
- 適用哪些抽取模式（見 patterns.md）

**目標複雜度公式：**

- 若當前複雜度 `>= 7`：目標為 `min(4, current - 3)`
- 若當前複雜度為 `5-6`：目標為 `current - 2`
- 若當前複雜度 `<= 4`：除非用戶明確要求，否則不列為重構目標
- 達到目標後立刻停止，不為追求更低分數繼續抽取

**a) 條件守衛** — 多子句條件判斷

```javascript
// 重構前 (complexity +3 from &&)
if (!result.success && result.error === 'NOT_FOUND' && result.details?.phase === 'fetch') {
  // ...
}

// 重構後 (complexity +1)
function shouldReconcile(result) {
  return !result.success && result.error === 'NOT_FOUND' && result.details?.phase === 'fetch';
}
if (shouldReconcile(result)) {
  // ...
}
```

**b) Response Builders** — 重複的物件建構

```javascript
// 重構前 (complexity +2 per branch)
if (pending) {
  return { ...result, errorCode: 'PENDING', error: MESSAGES.PENDING };
}
if (confirmed) {
  return { ...result, errorCode: 'CONFIRMED', error: MESSAGES.CONFIRMED };
}

// 重構後 (complexity +2 total, but extracted)
function buildPendingResponse(result) {
  return { ...result, errorCode: 'PENDING', error: MESSAGES.PENDING };
}
function buildConfirmedResponse(result) {
  return { ...result, errorCode: 'CONFIRMED', error: MESSAGES.CONFIRMED };
}
if (pending) return buildPendingResponse(result);
if (confirmed) return buildConfirmedResponse(result);
```

**c) 清理邏輯** — 多步驟連續操作

```javascript
// 重構前 (complexity +4 from nested ifs)
if (shouldCleanup) {
  const clearResult = await storage.clear(url);
  if (clearResult.skipped) {
    Logger.warn('Skipped', { reason: clearResult.reason });
    return { ...result, error: MESSAGES.SKIPPED };
  }
  if (!clearResult.cleared) {
    Logger.error('Failed', { attempts: clearResult.attempts });
    retryService.rearm(pageId);
  }
  return buildSuccess(result);
}

// 重構後 (complexity +1 in main, +3 in extracted function)
async function handleCleanup(result, url, pageId) {
  const clearResult = await storage.clear(url);
  if (clearResult.skipped) {
    Logger.warn('Skipped', { reason: clearResult.reason });
    return { ...result, error: MESSAGES.SKIPPED };
  }
  if (!clearResult.cleared) {
    Logger.error('Failed', { attempts: clearResult.attempts });
    retryService.rearm(pageId);
  }
  return buildSuccess(result);
}
if (shouldCleanup) {
  return await handleCleanup(result, url, pageId);
}
```

**輔助函數命名規則：**

- `should*` / `is*` / `has*` — 布林條件檢查
- `build*` — 物件建構
- `handle*` — 多步驟邏輯序列
- 名稱必須表達業務意圖，不是實作細節

### Step 4: 重構一個函數

**重要：** 一次只處理一個函數。完成該函數的完整 TDD 迴圈再進入下一個。

**當前函數的 turn-based TDD 迴圈：**

1. **先執行測試** — 確保當前測試通過

   ```bash
   npm test -- path/to/test.js --runInBand
   ```

   等待終端機回傳實際輸出。若測試失敗，立刻停止重構並處理失敗；不得假設測試通過。

2. **抽取輔助函數** — 在主函數上方新增

3. **更新主函數** — 用輔助函數呼叫取代內聯程式碼

4. **再次執行測試** — 確保行為不變

   - **如果測試失敗：** 立刻修正引入的 regression，確保測試通過後再測量複雜度或繼續。
   - **如果測試通過：** 使用真實輸出確認後，才進入下一步測量。

5. **測量複雜度** — 執行測量腳本（使用 Step 1 記錄的路徑）

   ```bash
   node MEASURE_SCRIPT path/to/file.js --all
   ```

   - **如果測量腳本執行失敗或無法解析檔案：** 立刻停止，向用戶報告錯誤內容，等待修復後再繼續。
   - **如果測量成功：** 根據真實輸出中的目標函數分數進行比較；不得自行估算分數。

6. **分析複雜度降低效果** — 比較新分數與目標

   輸出你的分析，然後根據結果採取下列行動之一：
   
   - **如果達標：** 宣告此函數重構完成，進入 Step 5（Commit）
   - **如果未達標且仍有合理抽取空間：** 說明你將進行另一輪抽取，並在下一輪回到 Step 4 的 step 2
   - **如果未達標但已無法再抽取：** 向用戶報告已達極限，詢問是否接受當前結果或跳過此函數

每一輪 Step 4 都必須重新執行測試與測量，並等待實際終端機輸出後再判斷是否繼續。

### Step 5: Commit 這個函數

**在這個函數達到目標後：**

```bash
git add path/to/file.js
git commit -m "refactor: reduce functionName complexity from X to Y

- Extract helperA for condition check
- Extract helperB for response building
- Extract helperC for cleanup logic
- Simplify main function to N-stage structure"
```

**不可批次 commit。** 一個函數重構 = 一個 commit。

**Commit 後：** 詢問用戶是否應繼續 Top-N 清單中的下一個函數，或在此停止。

### Step 6: 對下一個函數重複

**只在用戶確認後才繼續。**

回到 Step 3（設計重構策略）處理 Top-N 清單中的下一個函數。

除非某個函數在重構後進入 Top-N，否則不要在過程中新增函數。

### Step 7: 驗證整體平均值

**所有 Top-N 函數完成後：**

```bash
node MEASURE_SCRIPT path/to/file.js --all
```

**檢查：**

- [ ] 平均複雜度低於目標門檻
- [ ] 所有測試通過
- [ ] 沒有新增 eslint 違規
- [ ] 輔助函數名稱清楚表達意圖

## 複雜度來源參考

Cyclomatic complexity 每遇到以下模式 +1：

| 模式              | 範例                          | 註記           |
| ----------------- | ----------------------------- | -------------- |
| `if` statement    | `if (x) { }`                  | +1 per if      |
| `else if`         | `else if (y) { }`             | +1 per else if |
| Ternary           | `x ? a : b`                   | +1 per ternary |
| `&&` logical AND  | `if (a && b)`                 | +1 per &&      |
| `\|\|` logical OR  | `if (a \|\| b)`                | +1 per \|\|     |
| `for` loop        | `for (let i = 0; i < n; i++)` | +1 per loop    |
| `while` loop      | `while (condition)`           | +1 per loop    |
| `case` in switch  | `case 'A':`                   | +1 per case    |
| `catch` block     | `catch (e) { }`               | +1 per catch   |
| Optional chaining | `obj?.prop`                   | +1 per `?.`    |

**基礎複雜度：** 每個函數起始值為 1。

## 紅旗警示

這些想法代表 STOP — 你正在合理化範圍擴張：

| 想法                             | 現實                           |
| -------------------------------- | ------------------------------ |
| "既然在這裡，順便重構另一個函數" | 堅守 Top-N。禁止範圍擴張。     |
| "所有重構後再一起測量"           | 每個函數重構後立刻測量。       |
| "測試通過，複雜度一定降了"       | 測試通過 ≠ 複雜度降低。顯式測量。 |
| "這個函數只有複雜度 5，可以跳過" | 如果在 Top-N 內，就要重構。    |
| "我可以再抽 10 個 helper 追求完美" | 達標就停。YAGNI。              |
| "CodeScene 還是顯示 4.12"        | CodeScene 用不同演算法。信你的腳本。 |
| "Helper 名稱是技術性的，沒關係"  | Helper 名稱必須表達業務意圖。  |

## 測量腳本

測量腳本已提供於本技能的 `measure-js.js`。

**使用方式：**
```bash
# 分析檔案，顯示複雜度 >= 5 的函數
node <skill-path>/measure-js.js path/to/file.js

# 顯示所有函數
node <skill-path>/measure-js.js path/to/file.js --all

# 顯示每個函數的複雜度細分
node <skill-path>/measure-js.js path/to/file.js --breakdown

# 組合選項
node <skill-path>/measure-js.js path/to/file.js --all --breakdown
```

**針對其他語言：**

請向用戶要求提供該語言對應的測量工具、CI 指令或專案既有腳本。本技能預設只確保能準確支援 JavaScript/TypeScript。若無可信外部工具，請告知用戶並中斷重構，避免測量失準。

## 成功標準

- ✅ 平均複雜度低於目標門檻
- ✅ 所有 Top-N 函數重構至目標分數
- ✅ 所有測試通過
- ✅ 沒有新增 eslint 違規
- ✅ 每次重構有獨立 commit
- ✅ 輔助函數有清晰、業務意圖的名稱

## 反模式

**過度抽取：**
- 建立 1 行 helper 但沒降低複雜度
- 為了避免 "magic numbers" 抽取，但它們其實不是 magic

**抽取不足：**
- 因為「測試通過」就在達標前停止
- 因為「只是多幾行」就保留複雜的巢狀結構

**批次驗證：**
- 只在最後才測量複雜度
- 把多個函數重構放在一起 commit

**範圍擴張：**
- 重構 Top-N 外的函數
- 新增無關的改善
- 在只需 Top-3 時重構整個檔案

---

> Part of [Workhorse AI Skills（牛馬技能）](https://github.com/cowcfj/workhorse-ai-skills) by cow chan.
