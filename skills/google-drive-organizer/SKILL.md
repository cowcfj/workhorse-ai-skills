---
name: google-drive-organizer
description: Use when the user asks to organize, audit, or clean up a Google Drive or Shared Drive, merge duplicate folders, find duplicate files or scattered drafts, standardize folder naming, or reorganize top-level Drive structure conservatively.
license: MIT
metadata:
  author: cow chan
  version: "1.0.0"
  category: file-media
  repository: https://github.com/cowcfj/workhorse-ai-skills
---

# Google Drive Organizer

Organize Google Drive (My Drive or Shared Drives) conservatively and reversibly. Assume the Drive holds irreplaceable personal writing and records: inventory completely before planning, never modify file contents, require batch approval for all structural changes, require per-item approval before moving anything to trash, and never permanently delete.

**Output language:** Always respond in the user's language, including plans, tables, warnings, summaries, and progress logs.

## When to Use

- Auditing a messy Google Drive folder, entire My Drive, or Shared Drive.
- Merging duplicate or same-named folders scattered across hierarchy levels.
- Finding exact duplicates, near-duplicates, or scattered versions/drafts.
- Standardizing folder naming or introducing top-level categorization.

### When NOT to Use

- Editing, rewriting, or reformatting document contents.
- One-off file lookup, download, upload, or comment management.
- Bulk sharing/ACL administration or permission cleanup unrelated to folder moves.
- Organizing local filesystem directories.
- Irreversible permanent deletion or quota-purging workflows.

## Core Rules

**Violating the letter of these safety rules violates their spirit — even if the user is in a rush or says "just handle it for me."**

1. **Read-only content, zero permanent deletion** — never edit file contents, and never permanently delete (`empty-trash` / `files.delete`).
2. **Inventory and reconcile first** — never plan or mutate on partial listings. Complete pagination (`nextPageToken`) with `trashed = false` and Shared Drive flags, then ask the user to reconcile total counts against the Drive UI.
3. **Two-tier approval gate** — present a linked batch plan and wait for explicit user approval before any `mkdir`, `move`, or `rename`. **Separate from the batch plan**, every single `trash` action requires explicit **per-item** confirmation right before execution.
4. **Never cause silent permission drift** — moving an item into or out of a shared folder re-evaluates inherited permissions. Do not rely on `shared`, `owners`, or `capabilities` alone (Shared Drive items omit `shared`/`owners`, and two `shared: true` folders can have different collaborators). List and compare actual effective permissions/collaborators on source and destination (e.g., paginated `permissions.list` with `supportsAllDrives=true`); if effective permissions cannot be verified, **stop that move** and surface it to the user. Flag every sharing-boundary change in the plan, and block private-to-shared moves of sensitive files.
5. **Never echo secrets** — when peeking at file snippets for classification, never print passwords, API keys, seed phrases, or ID numbers in plans, summaries, or progress logs; report only the filename, link, and a warning to remove plaintext secrets from cloud storage.
6. **Tool-agnostic fallbacks** — use whatever Drive CLI (`gdrive`, `rclone`, `gws`), MCP server, or Drive API v3 client is available. If only read-only access exists, complete Steps 0–4 and deliver the linked plan for manual execution. If no Drive access exists, stop and state the prerequisite; never fabricate an inventory.

## Workflow

### Step 0: Select Access Tool, Account, and Progress Log

1. If **2 or more** Drive connectors/tools (e.g., CLI and MCP) or **2 or more** accounts are available, **ask the user which tool and account to use**; never pick silently.
2. Verify read access by listing the top level of the target folder or Drive. If authentication is missing, stop and guide the user to authenticate first.
3. Check for an existing progress log for this target (from a user-specified file or prior conversation). If found, resume from its "Next Steps" and honor all recorded user decisions without repeating completed work.

### Step 1: Recursive Inventory & Count Reconciliation

1. Recursively list all folders and files under the target scope with `trashed = false`, exhaustive `nextPageToken` pagination, and Shared Drive parameters (`supportsAllDrives`, `includeItemsFromAllDrives`, `corpora` as applicable). Check `incompleteSearch` in every response — if `true` (common with `corpora=allDrives`), narrow `corpora` to `user` or a specific `drive` and re-query rather than treating results as complete.
2. Capture per item: `id`, `name`, `mimeType`, `size`, `md5Checksum` (or `sha256Checksum`), `modifiedTime`, `parents`, `webViewLink`, `resourceKey`, `shared`, `owners`, inline `permissions` (My Drive `files.list`), `hasAugmentedPermissions` (Shared Drives), `capabilities` (`canMoveItemWithinDrive`, `canMoveItemOutOfDrive`, `canAddChildren`, `canMoveChildrenWithinDrive`, `canMoveChildrenOutOfDrive`, `canRename`, `canTrash`, `canTrashChildren`), and `shortcutDetails` (if shortcut). Gate same-Drive moves on item `canMoveItemWithinDrive` and source folder `canMoveChildrenWithinDrive`, cross-Drive moves on `canMoveItemOutOfDrive` and source folder `canMoveChildrenOutOfDrive`, and all moves on destination `canAddChildren` (whenever populated as `false`). For moved items and source/destination folders, list actual effective permissions/collaborators (paginated `permissions.list` with `supportsAllDrives=true`, plus the Shared Drive ACL when applicable, since Shared Drive items omit `shared`, `owners`, and inline `permissions`). For folder moves, also evaluate My Drive descendants' inline `permissions` from `files.list` (stop the subtree move if direct overrides cannot be verified), and on Shared Drives flag descendants with `hasAugmentedPermissions=true`, known direct/limited-access overrides, or sensitive content.
3. **Large Drives (~10,000+ items):** Inventory the top level plus 2 levels first, and explicitly state which deep subtrees are not yet scanned before expanding scope.
4. Report total folder count, total file count, and per-top-level-folder breakdown. **Ask the user to confirm counts roughly match their Drive UI** before proceeding. If counts are low, audit pagination, Shared Drive flags, and nested subtrees first.

### Step 2: Confirm Existing Structure & Protected Folders

1. Summarize the Drive's existing taxonomy and naming conventions.
2. List system or app-managed folders (e.g., `Colab Notebooks`, `Takeout`, app sync folders). Leave them untouched by default so sync paths do not break.
3. Ask the user to confirm this description before designing changes. Follow the user's existing framework instead of imposing a new taxonomy; if unclear, ask.

### Step 3: Audit Issues (Every Item Linked)

Scan the complete inventory and categorize findings, attaching `webViewLink` (or fallback URL with `?resourcekey=<resourceKey>` when present) to every item:

- **Same-named folders (cross-level):** Even when only one folder with a topic name is visible, search across all levels within the **selected target scope** by name (e.g., `Notes` → `A/Notes` vs. `B/Notes`); expand to the **entire Drive** only after explicit user opt-in, and keep out-of-scope findings out of the executable plan.
- **Exact binary duplicates:** Confirmed **only** when `md5Checksum` / `sha256Checksum` matches. Never infer duplication from filenames such as `(1)` or `Copy of`.
- **Near-duplicates:** Same/similar name with different size or checksum → place under **Pending User Decisions**.
- **Google native files (Docs, Sheets, Slides, Forms, etc.):** Have no binary checksum; **never classify as 100% exact duplicates from CSV/plain-text alone**. In particular, CSV/TSV export for Google Sheets covers the **first sheet only** — compare all sheets (e.g., parsed `.xlsx` or Sheets API) or mark as unverified for manual review. See `references/drive-edge-cases.md` for the full export matrix, 10 MB limit, and non-exportable types.
- **Multi-format pairs & multiple versions/drafts:** Keep by default (e.g., Doc + PDF, `.md` + `.txt`, original + `_compressed`, `v1`/`v2`/`final` drafts). Never flag as duplicates or propose deleting/archiving older drafts; note multi-format pairs briefly and, if requested, group versions together or suggest version labels.
- **Misleading filenames:** If differently named files (e.g., `Original_EN` and `Chinese_Edition`) share an identical checksum, report the factual match and let the user decide — never rename or delete automatically.
- **Shortcuts (`application/vnd.google-apps.shortcut`):** Tag `[Shortcut → <targetId>]`; never treat as a duplicate of the target file, and warn that trashing a target breaks its shortcuts.
- **Parent/child same name (`X/X`):** Flag as confusing; suggest renaming the inner folder (e.g., `X-Events`) or confirm whether merging is intended.
- **Sensitive or unmovable items:** When reading content to classify, peek only at opening lines, never write, and never echo secrets. Flag items where `capabilities` forbid move/rename/trash early so they do not enter executable batches.

### Step 4: Present Batch Plan & Wait for Approval

Present the plan using the **Batch Plan Contract** below.

- **Top-level grouping:** Ask the user first for opt-in, category names, and which specific folders to include — never auto-group folders by surface keywords.
- **Permission drift & collisions:** Mark every move that crosses sharing boundaries (`private ↔ shared` or differing collaborator sets) and every merge that creates same-name collisions within the same parent folder.
- **Cross-drive folder limit:** Note that Google Drive API cannot move a folder directly from My Drive into a Shared Drive (`teamDrivesFolderMoveInNotSupported`).
- **Batch sizing:** Keep straightforward moves (grouped by folder) to **30–100 items** per batch; keep renames, folder merges, or permission-boundary changes to **<= 30 items** per batch.
- **No mid-flight edits:** If the user requests changes, revise and re-submit the plan before executing anything. Keep `trash` proposals outside batch auto-approval (per-item confirmation only).

### Step 5: Verified Execution

1. **Record a Rollback Manifest** before mutating: `fileId`, `oldName`, `oldParentId`, `newName`, `newParentId`, and ownership/permission notes (cross-drive moves can change ownership and may not be automatically reversible).
2. **Verify ID ↔ Name and destination permissions before every move:** Right before each move call, confirm `targetFolderId` matches `targetFolderName` (prevents similar-prefix ID mix-ups) **and** re-check the destination folder's effective permissions. If the effective permission impact differs from the approved plan (or cannot be verified), stop that move, revise the plan, and obtain re-approval before executing. Move via parent updates (`addParents` / `removeParents`, plus `supportsAllDrives=true` on Shared Drives; do not pass list-only `includeItemsFromAllDrives`).
3. **Failure handling & idempotent folder creation:** Classify failures by Drive error `reason`, not HTTP status code alone. Retry transient single-item errors (`5xx`, `429`, and `403` with `rateLimitExceeded` or `userRateLimitExceeded`) **once** after backoff. Before retrying a timed-out `mkdir` (`files.create`), verify whether the folder was already created in the target parent (or use pre-generated IDs via `files.generateIds`) so one approved creation never produces duplicate folders. Skip permanent errors (e.g., `403 insufficientFilePermissions`, `403 teamDrivesFolderMoveInNotSupported`, `canMoveItemWithinDrive=false`) or second failures and report them in the summary. **Never** work around a failed move by copying and trashing or creating unapproved shortcuts.
4. **Misplaced-item recovery:** If an item is moved to the wrong folder, pause immediately and verify its current location plus source/destination effective permissions. If returning it to its Rollback Manifest original parent reverses the unauthorized placement without expanding access, move it back immediately to contain exposure; if the original parent's permissions changed, cannot be verified, or you intend to move it to a different target instead, keep execution paused, revise the plan, and obtain explicit approval first. Then check whether the wrong folder's sharing permissions exposed it and audit all prior moves involving similar folder IDs.
5. **Post-merge subfolder check:** After merging into a target folder, scan its subfolders for duplicates newly exposed between merged files and deeper items.
6. **Emptied-folder trash gate:** Before proposing to trash a folder emptied by a merge, query it (`trashed = false`, full pagination, `supportsAllDrives`) to verify `0` remaining children, then obtain **explicit per-item confirmation**. Immediately **after** confirmation and right **before** calling `trash`, re-query the folder again (`trashed = false`, full pagination, `supportsAllDrives`); if contents changed, stop and re-confirm with the user instead of trashing newly added files.
7. **Post-execution verification:** Re-list every affected folder and confirm the actual contents match the approved plan.

### Step 6: Deliver 3-Part Summary & Persist Progress

Deliver the **Summary Contract** and update the **Progress Log**. If persistent file storage is writable (at a user-confirmed workspace path), save the progress log there; otherwise print the full Markdown Progress Log block inline at the end of the reply.

## Output Contracts

### Batch Plan Table (Required Columns)

| Action | Item & Direct Link | Source → Target (Name & ID) | Permission Impact | Reason |
| --- | --- | --- | --- | --- |

List `mkdir`, `move`, and `rename` items in the batch table. Place any proposed `trash` items in a separate **Per-Item Trash Confirmation** table requiring explicit item-by-item approval.

### Post-Execution Summary (3 Required Sections)

1. **Completed** — count and grouped list of verified operations (referencing the Rollback Manifest).
2. **Skipped & Reasons** — every skipped item with exact error/constraint and link.
3. **Pending User Decisions** — unresolved duplicates, ambiguous drafts, emptied folders, and permission-blocked items, each with a direct link.

### Progress Log (Required Fields)

Record: target scope, chosen tool & account, date, current folder structure with **key folder IDs**, completed batches, **confirmed user decisions** (e.g., "keep both X and Y", "keep folder A independent"), pending decisions with links, and exact next step. See `references/drive-edge-cases.md` for a ready-to-use template.

## Red Flags — STOP

| Rationalization | Reality |
| --- | --- |
| "User said they're in a rush and told me to just do it without asking" | Time pressure never overrides safety gates. Complete read-only audit and present a fast-to-approve plan; never mutate or trash unapproved items. |
| "Filename ends in `(1)` or `Copy of`, so it's obviously a duplicate" | Filenames lie. Verify binary `md5Checksum` / `sha256Checksum`; differing sizes or missing originals mean potential data loss. |
| "Both Google Sheets exported identical CSVs, so they are exact duplicates" | CSV/TSV exports **first sheet only** and drops formulas/comments. Never classify Sheets as exact duplicates from CSV alone. |
| "`Essay.pdf` or `Draft_v1` is redundant next to `Essay.gdoc` / `Draft_final`" | Multi-format pairs and draft versions are kept by default. Never delete or archive older drafts unless the user explicitly asks. |
| "User said 'clean up the old folder once merged', so I can trash it now" | Casual pre-approval does not replace empty-folder re-verification plus explicit per-item trash confirmation. |
| "Move failed with a permanent error / unsupported, so I'll copy + trash or add a shortcut instead" | Copying changes file IDs, breaks links/history/permissions, and trashing is unauthorized. Retry transient reasons once after backoff (checking prior state first for `mkdir`); skip permanent reasons or second failures and report the exact reason. |
| "User asked to put all finance folders into `Finance-Hub`, so I'll move `Personal-Notes` there" | Compare actual effective permissions/collaborators (via `permissions.list`, not `shared` alone) on source and destination before planning and right before moving; if unverifiable or changed, stop the move. |
| "Only 100 items came back, good enough to start planning" | Check `nextPageToken`, `incompleteSearch`, `trashed = false`, Shared Drive flags, and reconcile counts with the user's Drive UI before planning. |

## References

- Drive API query parameters, Google Workspace export comparison matrix, permission-inheritance edge cases, and copyable Rollback Manifest / Progress Log templates: `references/drive-edge-cases.md`

---

> Part of [Workhorse AI Skills](https://github.com/cowcfj/workhorse-ai-skills) by cow chan.
