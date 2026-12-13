# Google Drive Edge Cases & Templates

Supporting reference for `google-drive-organizer`. Load when auditing Drive API/CLI parameters, comparing Google Workspace native files, handling permission/cross-drive restrictions, or generating Rollback Manifests and Progress Logs.

## 1. Inventory Query Checklist

Missing any of these parameters is the top cause of under-counted inventories and phantom duplicates:

| Parameter / Field | Why It Matters |
| --- | --- |
| `q: "... and trashed = false"` | Prevents already-trashed items from inflating counts or appearing as duplicates. |
| `nextPageToken` loop & `incompleteSearch` | Drive API/CLI default page sizes (often 100) silently truncate results unless every page is fetched. Also inspect `incompleteSearch` in every response: with `corpora=allDrives`, Drive may omit results and return `incompleteSearch=true` even when no `nextPageToken` remains — narrow `corpora` to `user` or a specific `drive` and re-query instead of treating results as complete. |
| `supportsAllDrives=true` + `includeItemsFromAllDrives=true` | Required to list and mutate items inside Shared Drives (and Shared Drive folders visible in search). |
| `corpora=drive` + `driveId=<id>` | Scopes queries strictly to one Shared Drive without mixing unrelated My Drive results. |
| `id, name, mimeType, size, md5Checksum, sha256Checksum` | Core identity and exact binary deduplication fields (`md5Checksum`/`sha256Checksum` only exist on binary/uploaded files). |
| `parents, webViewLink, modifiedTime` | Hierarchy tracking, direct clickable links for every report row, and recency context. |
| `shared, owners, capabilities` & `permissions.list` | Detects non-movable/non-trashable items (`canMoveItemWithinDrive`, `canRename`, `canTrash`) before planning. Note that Shared Drive items do **not** populate `shared`, `owners`, or inline `permissions`, and two `shared: true` My Drive folders can still have different collaborators — use paginated `permissions.list` (`supportsAllDrives=true`) to inspect actual effective permissions. |
| `shortcutDetails` | Identifies `application/vnd.google-apps.shortcut` items and their `targetId` / `targetMimeType`. |

**Direct link templates** (when `webViewLink` is absent):
- Folder: `https://drive.google.com/drive/folders/<id>`
- File: `https://drive.google.com/file/d/<id>/view`

## 2. Google Workspace Native Files: Export & Comparison Matrix

Google Workspace native files have **no** `md5Checksum` or `sha256Checksum`. Additionally, `files.export` enforces a **10 MB exported-content limit**. Never treat exported text/CSV parity as equivalent to binary checksum identity.

| Native Type (`mimeType`) | Export / Comparison Trap | Safe Handling Rule |
| --- | --- | --- |
| **Google Sheets** (`application/vnd.google-apps.spreadsheet`) | `text/csv` and `text/tab-separated-values` export the **first sheet only** and strip formulas, hidden sheets, charts, comments, and Apps Script. Raw `.xlsx` zip bytes can also vary in metadata timestamps. | Compare **all sheets** (via Sheets API values + formulas, or by exporting `.xlsx` and parsing every sheet). If only CSV export is available, label as **Unverified (first-sheet CSV only — user review required)**. |
| **Google Docs** (`application/vnd.google-apps.document`) | Plain-text (`.txt`) or Markdown (`.md`) export omits comments, suggestions, embedded images, formatting, and potentially multiple document tabs. | Even if exported text matches byte-for-byte, label as **Text-identical (verify tabs, formatting, comments, and links before trashing)** — never auto-classify as binary exact duplicate. |
| **Google Slides** (`application/vnd.google-apps.presentation`) | `.txt` drops layouts, images, charts, and speaker notes. | Label as **Near-duplicate / manual review** unless visually or structurally verified by the user. |
| **Google Drawings** (`application/vnd.google-apps.drawing`) | Exportable to `.svg` / `.png` / `.pdf`, but rendering differences can occur. | Treat as **manual review**. |
| **Google Forms, Sites, My Maps, Jamboard, Google Vids, Client-Side Encrypted** (`*.form`, `*.site`, `*.map`, `*.vid`, `google-gsuite.encrypted`) | Not exportable via `files.export` (e.g., Google Vids returns `fileNotExportable`). | Mark as **Cannot auto-compare — user decides**. |
| **Any export > 10 MB** | `files.export` fails over 10 MB. | Mark as **Exceeds 10 MB export limit — user decides**. |

## 3. Permissions, Shortcuts & Cross-Drive Constraints

### Permission Drift on Move
Moving a file or folder updates its `parents`, which immediately re-evaluates inherited ACLs from the new parent. Never rely on `shared`, `owners`, or `capabilities` alone (Shared Drive items omit `shared`, `owners`, and inline `permissions`, and two `shared: true` folders can have completely different collaborators):
- **Always compare effective permissions/collaborators** on source and destination (via paginated `permissions.list` with `supportsAllDrives=true`) during planning **and** re-verify destination permissions immediately before executing each move. If effective permissions cannot be verified — or changed after approval — stop the move and revise/re-confirm the plan.
- **Private → Shared**: Silently grants every collaborator on the destination folder access to the moved item (and all children of a moved folder). **Always flag loudly; block moves of sensitive files.**
- **Shared → Private**: Silently strips access for collaborators who only had inherited access through the old parent folder. **Always flag loudly.**
- **Shared A → Shared B (differing ACLs)**: Collaborator sets may differ (exposing files to B's members while revoking A's members). Flag every effective collaborator diff.
- **Alternative when navigation is wanted without exposing data**: Suggest keeping the private folder in place and creating a **Shortcut** inside the shared folder (shortcuts never grant access to users who lack permission on the target).

### Shortcuts (`application/vnd.google-apps.shortcut`)
- Always display `[Shortcut → <targetId>]` in audits and plans.
- Never flag a shortcut as a duplicate of its target file.
- Trashing a shortcut removes only the pointer; trashing the target file leaves dangling shortcuts elsewhere in Drive.

### Cross-Drive & Ownership Constraints
- **My Drive folder → Shared Drive**: Updating `addParents` fails with `teamDrivesFolderMoveInNotSupported`. Do not queue this as a single folder move; report the restriction and offer explicit user-approved options (e.g., recreate folder structure in the Shared Drive and move eligible files, or handle in Drive UI).
- **Non-owned files (`canMoveItemWithinDrive: false`)**: Exclude from executable move batches during planning; report under Pending User Decisions with options (create shortcut, ask owner to move, or leave in place).
- **Same-folder duplicate names**: Google Drive allows multiple items with the exact same name under one parent folder. When planning a folder merge, explicitly check for name collisions at both the target root and its subfolders.

## 4. Rollback Manifest Template

Save or print before running Step 5 mutations so any mistake can be reversed cleanly:

```markdown
## Rollback Manifest — Batch <N> (<YYYY-MM-DD>)

| # | Item ID | Old Name | Old Parent ID (Name) | New Name | New Parent ID (Name) | Action |
| --- | --- | --- | --- | --- | --- | --- |
| 1 | `<fileId>` | `Old.pdf` | `<oldParentId>` (`Source`) | `Old.pdf` | `<newParentId>` (`Target`) | `move` |
```

## 5. Progress Log Template

Save to a user-confirmed workspace file if persistent storage is available; otherwise output inline at the end of Step 6 so the user can paste it into the next session:

```markdown
# Google Drive Organization Progress

- **Target Scope:** `<folder/drive name>` (`<id>`, `<direct link>`)
- **Tool & Account:** `<tool/CLI/MCP>` / `<account email>`
- **Last Updated:** `<YYYY-MM-DD>`
- **Inventory Status:** `<Complete | Partial: top + 2 levels (unaudited: ...)>` — `<N>` folders, `<M>` files (UI count reconciled: `<Yes/No>`)

## Key Folder IDs & Current Structure
- `<Folder Name>` — `<id>` — `<link>` (effective sharing / key collaborators: `<private | collaborator summary>`)

## Completed Batches
- **Batch 1 (`<YYYY-MM-DD>`):** `<summary of verified moves/renames/mkdirs>` (Rollback Manifest: `<path or inline ref>`)

## Confirmed User Decisions (Do Not Re-Ask)
- Keep both `<File A>` (`<id>`) and `<File B>` (`<id>`) — user confirmed intentional.
- Leave `<Folder X>` (`<id>`) independent outside `<Category>`.

## Pending User Decisions
- [ ] `<Item>` ([link](<url>)) — `<question / options>`

## Next Step
1. `<exact next batch or subtree to audit>`
```
