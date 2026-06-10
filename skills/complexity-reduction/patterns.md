# Refactoring Patterns for Complexity Reduction

This document catalogs proven patterns for reducing cyclomatic complexity. Each pattern shows the complexity reduction mechanism and when to apply it.

## Pattern Categories

1. [Condition Extraction](#condition-extraction)
2. [Response Builders](#response-builders)
3. [Cleanup Sequences](#cleanup-sequences)
4. [Early Returns](#early-returns)
5. [Dispatch Maps](#dispatch-maps)

---

## Condition Extraction

**Problem:** Multi-clause conditionals increase complexity by +1 per `&&` or `||`.

**Solution:** Extract compound conditions into named predicate functions.

### Example 1: Multi-Clause Guard

```javascript
// Before: complexity +3 (three &&)
if (
  !result.success &&
  result.error === 'OBJECT_NOT_FOUND' &&
  result.details?.phase === 'fetch_blocks'
) {
  handleNotFound();
}

// After: complexity +1 in main, +3 in helper
function shouldReconcilePageDeletion(result) {
  return (
    !result.success &&
    result.error === 'OBJECT_NOT_FOUND' &&
    result.details?.phase === 'fetch_blocks'
  );
}

if (shouldReconcilePageDeletion(result)) {
  handleNotFound();
}
```

**Complexity reduction:** Main function: 3 → 1 (net: -2 from extracted function)

**When to use:**

- Condition has ≥2 `&&` or `||` operators
- Condition expresses a business rule (not just `x === null`)
- Condition is reused or likely to be reused

**Naming convention:** `should*`, `is*`, `has*`, `can*`

### Example 2: Fallback Condition

```javascript
// Before: complexity +2
if (!migrated && normUrl !== originalUrl) {
  queryOriginalUrl();
}

// After: complexity +1 in main, +2 in helper
function shouldFallbackToOriginalUrl(migrated, normUrl, originalUrl) {
  return !migrated && normUrl !== originalUrl;
}

if (shouldFallbackToOriginalUrl(migrated, normUrl, originalUrl)) {
  queryOriginalUrl();
}
```

**When NOT to use:**

- Single-clause conditions (`if (x)` stays as-is)
- Obvious null checks (`if (!data)` is clearer inline)
- One-time conditions with no business meaning

---

## Response Builders

**Problem:** Repeated object construction with slight variations adds complexity per branch.

**Solution:** Extract construction into dedicated builder functions.

### Example 1: Error Response Variants

```javascript
// Before: complexity +4 (two if + two object spreads with conditions)
if (deletionCheck.pending) {
  return {
    ...result,
    errorCode: 'PAGE_DELETION_PENDING',
    error: BACKGROUND_MESSAGES.POPUP.DELETION_PENDING,
  };
}

if (deletionCheck.confirmed) {
  return {
    ...result,
    errorCode: 'PAGE_DELETED',
    error: BACKGROUND_MESSAGES.POPUP.DELETED_PAGE,
  };
}

// After: complexity +2 in main, +0 in builders (pure construction)
function buildPendingDeletionResponse(result) {
  return {
    ...result,
    errorCode: 'PAGE_DELETION_PENDING',
    error: BACKGROUND_MESSAGES.POPUP.DELETION_PENDING,
  };
}

function buildConfirmedDeletionResponse(result) {
  return {
    ...result,
    errorCode: 'PAGE_DELETED',
    error: BACKGROUND_MESSAGES.POPUP.DELETED_PAGE,
  };
}

if (deletionCheck.pending) {
  return buildPendingDeletionResponse(result);
}

if (deletionCheck.confirmed) {
  return buildConfirmedDeletionResponse(result);
}
```

**Complexity reduction:** Main function: 4 → 2

**When to use:**

- Object construction appears in ≥2 branches
- Objects have ≥3 properties
- Slight variations per branch (different error codes, states, etc.)

**Naming convention:** `build*`, `create*`, `make*`

---

## Cleanup Sequences

**Problem:** Multi-step logic with nested conditionals in cleanup/teardown sequences.

**Solution:** Extract entire sequence into a dedicated handler function.

### Example: Deletion Cleanup

```javascript
// Before: complexity +5 (nested if branches)
if (deletionCheck.shouldDelete) {
  Logger.warn('Deleting...');
  const clearResult = await storageService.clear(resolvedUrl);

  if (clearResult.skipped) {
    Logger.warn('Skipped', { reason: clearResult.reason });
    return { ...result, error: ERROR_MESSAGES.SKIPPED };
  }

  if (!clearResult.cleared) {
    Logger.error('Failed', { attempts: clearResult.attempts });
    tabService.rearm(pageId);
  }

  return buildConfirmedDeletionResponse(result);
}

// After: complexity +1 in main, +4 in handler
async function handleConfirmedDeletion({
  result,
  pageId,
  resolvedUrl,
  tabService,
  storageService,
}) {
  Logger.warn('Deleting...');
  const clearResult = await storageService.clear(resolvedUrl);

  if (clearResult.skipped) {
    Logger.warn('Skipped', { reason: clearResult.reason });
    return { ...result, error: ERROR_MESSAGES.SKIPPED };
  }

  if (!clearResult.cleared) {
    Logger.error('Failed', { attempts: clearResult.attempts });
    tabService.rearm(pageId);
  }

  return buildConfirmedDeletionResponse(result);
}

if (deletionCheck.shouldDelete) {
  return await handleConfirmedDeletion({ result, pageId, resolvedUrl, tabService, storageService });
}
```

**Complexity reduction:** Main function: 5 → 1

**When to use:**

- Sequential operations with ≥2 nested conditionals
- Cleanup/teardown/initialization sequences
- Multi-step error handling

**Naming convention:** `handle*`, `process*`, `execute*`

---

## Early Returns

**Problem:** Deep nesting from checking preconditions before main logic.

**Solution:** Invert conditions and return early, flattening the structure.

### Example: Guard Clauses

```javascript
// Before: complexity +3 (nested structure)
function processData(data) {
  if (data) {
    if (data.isValid) {
      if (data.items.length > 0) {
        return transformItems(data.items);
      }
    }
  }
  return null;
}

// After: complexity +3 (but flattened, easier to read)
function processData(data) {
  if (!data) return null;
  if (!data.isValid) return null;
  if (data.items.length === 0) return null;

  return transformItems(data.items);
}
```

**Complexity note:** This pattern does NOT reduce cyclomatic complexity numerically, but improves readability and often reveals further extraction opportunities.

**When to use:**

- ≥2 nested if statements
- Each inner branch handles only one case
- Main logic is buried in deepest branch

**Follow-up extraction:**
After flattening, if you have ≥3 guard clauses, consider extracting validation:

```javascript
function isValidData(data) {
  return data && data.isValid && data.items.length > 0;
}

function processData(data) {
  if (!isValidData(data)) return null;
  return transformItems(data.items);
}
```

Now: complexity +1 in main, +3 in validator

---

## Dispatch Maps

**Problem:** Long `if-else if` chains or `switch` statements with many cases.

**Solution:** Use object/Map lookup instead of branching.

### Example 1: Action Dispatcher

```javascript
// Before: complexity +4 (four cases)
function handleAction(action, data) {
  switch (action) {
    case 'CREATE':
      return createItem(data);
    case 'UPDATE':
      return updateItem(data);
    case 'DELETE':
      return deleteItem(data);
    case 'FETCH':
      return fetchItem(data);
    default:
      throw new Error(`Unknown action: ${action}`);
  }
}

// After: complexity +1
const ACTION_HANDLERS = {
  CREATE: createItem,
  UPDATE: updateItem,
  DELETE: deleteItem,
  FETCH: fetchItem,
};

function handleAction(action, data) {
  const handler = ACTION_HANDLERS[action];
  if (!handler) throw new Error(`Unknown action: ${action}`);
  return handler(data);
}
```

**Complexity reduction:** 4 → 1 (net: -3)

**When to use:**

- ≥4 cases in switch or if-else chain
- Each case calls a different function
- Cases are static (not computed at runtime)

**When NOT to use:**

- Cases have inline logic (extract functions first)
- Cases share setup/teardown code (keep switch, extract handlers)

---

## Anti-Patterns

### ❌ Over-Extraction: 1-Line Helpers

```javascript
// Bad: doesn't reduce complexity, just adds indirection
function isNull(x) {
  return x === null;
}
if (isNull(data)) return;
```

**Why bad:** Simple null checks are clearer inline.

### ❌ Premature Abstraction

```javascript
// Bad: extracting before understanding the pattern
function step1(data) {
  return validate(data);
}
function step2(data) {
  return transform(data);
}
function step3(data) {
  return save(data);
}
```

**Why bad:** If these steps are always sequential and never reused, keep them inline. Extract when you see reuse or when complexity is high.

### ❌ Naming Without Business Intent

```javascript
// Bad: technical names
function checkCondition1(result) {
  return !result.success && result.error === 'NOT_FOUND';
}

// Good: business names
function shouldReconcilePageDeletion(result) {
  return !result.success && result.error === 'NOT_FOUND';
}
```

**Why bad:** Future maintainers won't understand what "condition1" means.

---

## Choosing the Right Pattern

| Complexity Source                      | Pattern           | Priority |
| -------------------------------------- | ----------------- | -------- | -------------------- | ---- |
| Multi-clause `if` with `&&`/`          |                   | `        | Condition Extraction | High |
| Repeated object construction           | Response Builders | High     |
| Sequential operations with nested `if` | Cleanup Sequences | High     |
| Deep nesting (≥3 levels)               | Early Returns     | Medium   |
| Long `switch` or `if-else if` chain    | Dispatch Maps     | Medium   |

**Priority guide:**

- **High**: Almost always reduces complexity and improves readability
- **Medium**: Context-dependent; measure before/after to confirm improvement

---

## Verification Checklist

After applying a pattern:

- [ ] Complexity reduced (measure with script)
- [ ] Tests still pass
- [ ] Helper function name expresses business intent
- [ ] No new eslint violations
- [ ] Pattern didn't just move complexity elsewhere without net reduction
