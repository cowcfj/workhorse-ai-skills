# 複雜度降低技能 - 安裝指南

## 關於此技能

此技能提供系統化的 workflow 來降低程式碼的 cyclomatic complexity：

- **測量驅動重構** — 使用腳本取得 ground truth，不只信工具報告
- **Top-N 範圍控制** — 只專注於最複雜的函數
- **逐函數驗證** — 每次重構後立刻測量，不批次驗證
- **TDD 保護** — 整個過程保持測試通過

## 包含內容

```
complexity-reduction/
├── SKILL.md           # 主 workflow（透過 Skill tool 使用）
├── measure-js.js      # JavaScript 複雜度測量腳本
├── patterns.md        # 重構模式目錄
└── INSTALL.md         # 本檔案
```

## 安裝方式

### 選項 1: 安裝到用戶全域目錄

讓技能在所有專案中可用：

```bash
# 複製到全域 skills 目錄
cp -r complexity-reduction ~/.agents/skills/

# 驗證安裝
ls ~/.agents/skills/complexity-reduction/
# 應顯示: SKILL.md  measure-js.js  patterns.md  INSTALL.md
```

**使用：**
```
使用 complexity-reduction 技能降低程式碼複雜度
```

### 選項 2: 安裝到專案內

只在當前專案使用：

```bash
# 複製到專案的 .agents/skills/ 目錄
mkdir -p .agents/skills
cp -r complexity-reduction .agents/skills/

# 確保 .agents/skills/ 在 .gitignore 中（通常已包含）
```

**使用：**
```
使用 complexity-reduction 技能
```

### 選項 3: 只使用測量腳本

如果只需要複雜度測量功能：

```bash
# 複製腳本到專案內
cp complexity-reduction/measure-js.js scripts/measure-complexity.js

# 使用
node scripts/measure-complexity.js path/to/file.js
node scripts/measure-complexity.js path/to/file.js --all --breakdown
```

## 測量腳本使用

### 基本用法

```bash
# 分析檔案（顯示複雜度 >= 5 的函數）
node measure-js.js path/to/file.js

# 顯示所有函數（不只 >= 5）
node measure-js.js path/to/file.js --all

# 顯示複雜度細分
node measure-js.js path/to/file.js --breakdown

# 組合選項
node measure-js.js path/to/file.js --all --breakdown
```

### 範例輸出

```
Complexity Analysis: src/handlers.js
======================================================================
Line 622: extractContentScriptSyncTab - complexity 9
  └─ [if:2, ternary:2, ||:1, ?.:3]
Line 660: validateClearRequest - complexity 8
  └─ [if:2, ternary:1, ||:1, ?.:3]
Line 46: ensureBundleReady - complexity 7
  └─ [if:3, ternary:1, for:1, ?.:1]

======================================================================
Total functions: 47
Average complexity: 3.11
Functions with complexity >= 5: 13
```

### 為其他語言調整

當前腳本支援 **JavaScript/TypeScript**。針對其他語言：

1. 複製 `measure-js.js` 為 `measure-py.js`、`measure-go.js` 等
2. 調整 `functionRegex` 以符合該語言的函數語法
3. 調整複雜度 patterns（例如 Python 用 `elif`，Go 用 `select`）
4. 更新 CLI 章節的檔案副檔名檢查

## 技能 Workflow 快速參考

1. **建立基準** → 執行 `measure-js.js` 取得當前分數
2. **識別 Top-N** → 挑選 3-10 個最複雜函數
3. **設計策略** → 使用 patterns.md 規劃抽取
4. **重構一個函數** → TDD 迴圈：測試 → 抽取 → 測試 → 測量
5. **逐函數 commit** → 一個函數重構 = 一個 commit
6. **重複** → 繼續處理所有 Top-N 函數
7. **驗證整體** → 確認平均值低於目標

## 與其他技能整合

此技能與以下技能配合良好：
- `test-driven-development` — 用測試保護重構
- `subagent-driven-development` — 若 Top-N > 5，每個函數分派 subagent
- `brainstorming` + `writing-plans` — 大型重構工作（Top-N > 10）

## 疑難排解

### 測量腳本顯示 "No functions found"

檢查：
- 檔案路徑正確
- 檔案包含 `function` 或 `const X = (` 宣告
- 函數有 `{...}` 函數體（沒有大括號的箭頭函數偵測不到）

### 技能在 Claude Code 載入失敗

驗證：
- SKILL.md 有正確的 frontmatter (`---\nname: complexity-reduction\n...`)
- 技能目錄在 `~/.claude/skills/` 或 `~/.agents/skills/`
- 安裝後重啟 Claude Code

## 授權

本技能衍生自 notion-chrome 專案的複雜度降低工作（2026-06-09），提供為可重用與調整的技能。
