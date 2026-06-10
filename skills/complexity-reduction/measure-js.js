#!/usr/bin/env node
/**
 * JavaScript Cyclomatic Complexity Analyzer
 *
 * Usage:
 *   node measure-js.js [file-path] [--all] [--breakdown]
 *
 * Options:
 *   --all         Show all functions, not just complexity >= 5
 *   --breakdown   Show complexity breakdown per function
 *
 * Output:
 *   - Per-function complexity scores
 *   - Average complexity across all functions
 *   - Total function count
 *   - Count of high-complexity functions
 */

const fs = require('fs');

function analyzeComplexity(content) {
  // eslint-disable-next-line security/detect-unsafe-regex -- regex is bounded by line start anchor
  const functionRegex = /^(?:async\s+)?function\s+(\w+)/gm;
  // eslint-disable-next-line security/detect-unsafe-regex -- regex is bounded by line start anchor
  const arrowRegex = /^const\s+(\w+)\s*=\s*(?:async\s*)?\(/gm;

  return [
    ...collectComplexityMatches(content, functionRegex),
    ...collectComplexityMatches(content, arrowRegex),
  ];
}

function collectComplexityMatches(content, regex) {
  const results = [];
  let match = regex.exec(content);

  while (match !== null) {
    appendComplexityResult(content, match, results);
    match = regex.exec(content);
  }

  return results;
}

function appendComplexityResult(content, match, results) {
  const result = extractComplexity(content, match[1], match.index);

  if (!result) {
    return;
  }

  results.push(result);
}

function extractComplexity(content, funcName, startIdx) {
  const bodyStart = content.indexOf('{', startIdx);
  if (bodyStart === -1) {
    return null;
  }

  let braceCount = 1;
  let bodyEnd = bodyStart + 1;
  while (braceCount > 0 && bodyEnd < content.length) {
    if (content[bodyEnd] === '{') {
      braceCount++;
    } else if (content[bodyEnd] === '}') {
      braceCount--;
    }
    bodyEnd++;
  }

  const funcBody = content.slice(bodyStart, bodyEnd);

  let complexity = 1;
  const patterns = [
    { regex: /\bif\s*\(/gu, name: 'if' },
    { regex: /\belse\s+if\s*\(/gu, name: 'else if' },
    // eslint-disable-next-line sonarjs/slow-regex -- ternary pattern is necessary for complexity analysis
    { regex: /\?[^:]*:/gu, name: 'ternary' },
    { regex: /\bcatch\s*\(/gu, name: 'catch' },
    { regex: /\|\|/gu, name: '||' },
    { regex: /&&/gu, name: '&&' },
    { regex: /\bfor\s*\(/gu, name: 'for' },
    { regex: /\bwhile\s*\(/gu, name: 'while' },
    { regex: /\bcase\s+/gu, name: 'case' },
    { regex: /\?\./gu, name: '?.' },
  ];

  const breakdown = {};
  for (const { regex, name } of patterns) {
    const matches = funcBody.match(regex);
    if (matches) {
      complexity += matches.length;
      breakdown[name] = matches.length;
    }
  }

  const lineNum = content.slice(0, Math.max(0, startIdx)).split('\n').length;
  return { line: lineNum, name: funcName, complexity, breakdown };
}

function analyzeFile(filePath) {
  try {
    // eslint-disable-next-line security/detect-non-literal-fs-filename -- filePath is from CLI argument
    const content = fs.readFileSync(filePath, 'utf8');
    return analyzeComplexity(content);
  } catch (error_) {
    process.stderr.write(`Error reading file: ${error_.message}\n`);
    return [];
  }
}

function printResults(results, filePath, options = {}) {
  const printOptions = normalizePrintOptions(options);
  process.stdout.write(`\nComplexity Analysis: ${filePath}\n`);
  process.stdout.write(`${'='.repeat(70)}\n`);

  printFilteredResults(results, printOptions);
  process.stdout.write(`\n${'='.repeat(70)}\n`);
  printSummary(results, printOptions.minComplexity);
}

function normalizePrintOptions(options) {
  const { showAll = false, minComplexity = 5, showBreakdown = false } = options;

  return { showAll, minComplexity, showBreakdown };
}

function printFilteredResults(results, options) {
  const filtered = options.showAll
    ? results
    : results.filter(result => result.complexity >= options.minComplexity);

  if (filtered.length === 0) {
    process.stdout.write('No functions found with complexity >= 5\n');
    return;
  }

  for (const result of filtered) {
    printResult(result, options.showBreakdown);
  }
}

function printResult(result, showBreakdown) {
  process.stdout.write(`Line ${result.line}: ${result.name} - complexity ${result.complexity}\n`);

  const breakdownString = formatBreakdown(result.breakdown, showBreakdown);
  if (!breakdownString) {
    return;
  }

  process.stdout.write(`  └─ [${breakdownString}]\n`);
}

function formatBreakdown(breakdown, showBreakdown) {
  if (!showBreakdown || Object.keys(breakdown).length === 0) {
    return '';
  }

  return Object.entries(breakdown)
    .map(([key, value]) => `${key}:${value}`)
    .join(', ');
}

function printSummary(results, minComplexity) {
  if (results.length === 0) {
    process.stdout.write('No functions found in file\n');
    return;
  }

  const avgComplexity =
    results.reduce((sum, result) => sum + result.complexity, 0) / results.length;
  const highComplexityCount = results.filter(result => result.complexity >= minComplexity).length;

  process.stdout.write(`Total functions: ${results.length}\n`);
  process.stdout.write(`Average complexity: ${avgComplexity.toFixed(2)}\n`);
  process.stdout.write(`Functions with complexity >= ${minComplexity}: ${highComplexityCount}\n`);
  printAverageWarning(avgComplexity);
}

function printAverageWarning(avgComplexity) {
  if (avgComplexity < 4.0) {
    return;
  }

  process.stdout.write(
    `\n⚠️  Average complexity (${avgComplexity.toFixed(2)}) exceeds recommended threshold (4.0)\n`
  );
}

// CLI
const filePath = process.argv[2];
const showAll = process.argv.includes('--all');
const showBreakdown = process.argv.includes('--breakdown');

if (!filePath) {
  process.stderr.write('Usage: node measure-js.js <file-path> [--all] [--breakdown]\n');
  process.stderr.write('  --all         Show all functions, not just complexity >= 5\n');
  process.stderr.write('  --breakdown   Show complexity breakdown per function\n');
  process.exit(1);
}

// eslint-disable-next-line security/detect-non-literal-fs-filename -- filePath is from CLI argument
if (!fs.existsSync(filePath)) {
  process.stderr.write(`Error: File not found: ${filePath}\n`);
  process.exit(1);
}

const results = analyzeFile(filePath);
printResults(results, filePath, {
  showAll,
  showBreakdown,
  minComplexity: 5,
});
