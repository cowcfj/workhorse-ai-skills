# 🐎 Workhorse AI Skills（牛馬技能）

> Practical, general-purpose AI Agent skills by **cow chan** — covering software engineering, file & media organization, and everyday automation workflows.

一組自製、實戰導向的通用 AI Agent 技能庫，相容 Antigravity、Claude Code、Codex 和 Muse AI 等支援 `SKILL.md` 規範的現代 AI Agent。

## 📦 Skills 目錄

| Skill | 類別 | 說明 | 入口 |
| :--- | :--- | :--- | :--- |
| `check-api-docs-first` | Development | 強制 AI 在撰寫第三方 API / 框架整合程式碼前，先核對專案版本並查閱官方文件，避免幻覺與過時語法（不強制依賴特定 MCP，可選配 Context7）。 | [SKILL.md](./skills/check-api-docs-first/SKILL.md) · [INSTALL.md](./skills/check-api-docs-first/INSTALL.md) |
| `ci-readiness` | Development | 僅在明確點名 `$ci-readiness` 時觸發：唯讀審查倉庫 CI 完整性、PR 標題與合併門檻、release-please 發布流程，以及最小 CI 初始化與效能優化建議。 | [SKILL.md](./skills/ci-readiness/SKILL.md) |
| `complexity-reduction` | Development | 測量驅動的程式碼複雜度重構工作流（支援指定行號 / Top-N / 整模組、逐函數測試與量測、反膨脹護欄與 Blocker 回滾），附帶零依賴 JS/TS fallback 腳本。 | [SKILL.md](./skills/complexity-reduction/SKILL.md) · [README.md](./skills/complexity-reduction/README.md) |
| `general-transport-planner` | Life & Travel | 規劃及比較點對點交通路線（含大眾運輸、駕車、渡輪、跨境），以一致口徑核實時間、費用、轉乘與來源日期。 | [SKILL.md](./skills/general-transport-planner/SKILL.md) |
| `google-drive-organizer` | File & Media | 保守、可復原地整理 Google Drive（我的雲端硬碟或共用雲端硬碟）：完整遞迴盤點與總數對帳、跨層同名資料夾合併、校驗碼去重、權限外洩防護、分批計劃確認與逐項垃圾桶核准，永不修改檔案內容或永久刪除。 | [SKILL.md](./skills/google-drive-organizer/SKILL.md) |

## 🚀 安裝與使用

### 方式一：透過 Skills CLI（推薦）

```bash
npx skills add cowcfj/workhorse-ai-skills
```

### 方式二：手動複製到本機技能目錄

```bash
# Clone 倉庫
git clone https://github.com/cowcfj/workhorse-ai-skills.git

# 安裝單一技能到全域目錄（依你使用的 Agent 選擇對應路徑）
cp -r workhorse-ai-skills/skills/<skill-name> ~/.agents/skills/
```

### 方式三：專案專屬使用

將需要的技能資料夾複製到專案內的 `.agents/skills/`（或該 Agent 支援的專案技能目錄）即可僅在單一專案生效。

### 更新已安裝的技能

若透過 `npx skills` 安裝，預設不會自動推播更新，可隨時手動檢查與更新：

```bash
# 檢查是否有遠端更新
npx skills check

# 更新全部已安裝技能（或指定單一技能）
npx skills update
npx skills update <skill-name>
```

若為手動複製安裝，請在 clone 下來的倉庫執行 `git pull`，再重新複製對應的技能資料夾覆蓋本機目錄。

## 📐 收錄原則

- **扁平目錄結構**：所有技能統一放在 `skills/<skill-name>/SKILL.md`，確保與各類 skill 安裝工具相容。
- **開箱即用**：不硬編碼個人本機路徑或私人設定，讓任何人 clone 後都能直接使用。
- **統一 Metadata**：每個 `SKILL.md` 的 YAML frontmatter 皆包含 `license` 與 `metadata`（`author`、`repository`），方便追蹤來源。

## 🤝 Contributing

歡迎提出 Issue 或 Pull Request 分享改進建議或修補問題。

## 📄 License

[MIT License](./LICENSE) — Copyright (c) cow chan
