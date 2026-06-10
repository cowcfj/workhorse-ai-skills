# Complexity Reduction Skill

A systematic workflow for reducing cyclomatic complexity through measurement-driven refactoring.

## Features

- **Measurement-Driven** — Use scripts for ground truth, not tool reports alone
- **Top-N Scope Control** — Focus on the most complex functions only
- **Per-Function Verification** — Measure after each refactor, not batch
- **TDD Protection** — Keep tests passing throughout

## Installation

### User-Global Installation

```bash
cp -r complexity-reduction ~/.agents/skills/
```

### Project-Local Installation

```bash
mkdir -p .agents/skills
cp -r complexity-reduction .agents/skills/
```

## Quick Start

1. **Measure baseline:**
   ```bash
   node measure-js.js path/to/file.js
   ```

2. **Identify Top-N most complex functions**

3. **Refactor one function at a time:**
   - Design strategy (see patterns.md)
   - Extract helpers
   - Test → Measure → Commit
   - Ask user before continuing to next function

4. **Verify overall improvement**

## What's Included

- `SKILL.md` — Full workflow documentation (Traditional Chinese)
- `measure-js.js` — JavaScript complexity analyzer with breakdown mode
- `patterns.md` — 5 refactoring pattern categories with examples
- `INSTALL.md` — Installation and usage guide (Traditional Chinese)

## Language Support

Currently supports **JavaScript/TypeScript**. For other languages, copy `measure-js.js` and adapt the regex patterns.

## License

Derived from the notion-chrome project complexity reduction work (2026-06-09). Provided as-is for reuse and adaptation.
