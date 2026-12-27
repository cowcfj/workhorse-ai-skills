# Workhorse AI Skills — Repository Instructions

> 本倉庫為公開的通用 AI Agent 技能庫，相容 Antigravity、Claude Code、Cursor、Cline 等支援 `SKILL.md` 規範的工具。

## 目錄結構

- 所有技能統一採扁平結構：`skills/<skill-name>/SKILL.md`
- 輔助資源依用途置於該技能目錄下：`references/`、`templates/`、`scripts/`、或補充說明（`README.md` / `INSTALL.md`）
- `<skill-name>` 使用小寫 `kebab-case`，並與 `SKILL.md` frontmatter 中的 `name` 完全一致

## `SKILL.md` 規範

每個 `skills/<skill-name>/SKILL.md` 必須包含以下 YAML frontmatter：

```yaml
---
name: <skill-name>
description: <清楚說明技能用途與觸發時機；建議使用英文以提升跨語系觸發準確度>
license: MIT
metadata:
  author: cow chan
  version: "1.0.0"
  category: <development | file-media | life-travel | ...>
  repository: https://github.com/cowcfj/workhorse-ai-skills
---
```

- **版本追蹤（`metadata.version`）**：新技能一律從 `"1.0.0"` 開始，採 SemVer 格式（字串）；修正錯字／微調說明升 patch、新增功能或相容擴充升 minor、破壞性變更或調整觸發邊界升 major。重大變更建議同步建立 GitHub Release / Tag 標記重點。
- **分類欄位（`metadata.category`）**：統一放在 `metadata` 內（小寫 `kebab-case` 字串），供目錄索引與人類辨識使用，避免新增非標準的頂層 `category` / `tags` 欄位以維持跨工具相容性。
- 明確定義「何時觸發（When to Use）」與「不適用範圍（When NOT to Use）」，避免過度觸發。
- **撰寫語言與輸出語言**：所有 `SKILL.md`（以及供 Agent 讀取的 `references/`、`templates/`）一律以**英文**撰寫，以確保指令遵循度與跨語系相容性；同時須在 `SKILL.md` 中註明回覆與產出預設**跟隨使用者語言**（Respond in the user's language）。面向人類的根目錄 `README.md` 與技能補充說明檔（`README.md` / `INSTALL.md`）不限語言。

## 公開倉庫與跨 Agent 相容原則

- **禁止硬編碼本機資訊**：不得在任何追蹤檔案中寫入個人本機絕對路徑、使用者名稱、私有環境設定、API key 或內部專案細節。
- **工具無關（Tool-Agnostic）**：不得假設使用者已安裝特定 Agent、特定 IDE 路徑或特定 MCP server；若有進階整合（如 Context7），必須提供無依賴的通用 fallback。
- **腳本輕量化**：`scripts/` 下的輔助腳本優先採零外部依賴設計；若需額外 runtime 或套件，須在該技能文件中明確標示前置需求。

## 變更同步與提交前檢查

1. **同步索引**：新增、更名、移除或大幅修改 skill 定位時，須同步更新根目錄 `README.md` 的 Skills 目錄表與相對連結。
2. **連結與格式檢查**：確認 `SKILL.md` 內引用的 `references/`、`templates/`、`scripts/` 相對路徑皆存在，且 YAML frontmatter 語法有效。
3. **腳本驗證**：若修改 `scripts/` 內的程式碼，提交前須實際執行驗證，確認無執行錯誤與殘留除錯輸出。
4. **暫存範圍檢查**：提交前確認未誤將 `.DS_Store` 或本機設定檔納入 Git。
