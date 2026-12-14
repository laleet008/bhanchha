#!/usr/bin/env node
/**
 * Counts hand-written code lines with cloc, applying the project rules:
 * only .ts, .tsx and .css files (tests included); no JSON, recipe data,
 * translations, Markdown, config, generated files, build output or
 * node_modules. Blank and comment lines are not counted.
 *
 * Usage: npm run count:loc [-- --min 25000]
 */
import { execFileSync } from 'node:child_process';

const CONFIG_FILES = [
  'vite.config.ts',
  'vitest.config.ts',
  'playwright.config.ts',
];

const args = process.argv.slice(2);
const minIndex = args.indexOf('--min');
const min = minIndex === -1 ? 0 : Number(args[minIndex + 1]);

let tracked;
try {
  tracked = execFileSync(
    'git',
    ['ls-files', '--cached', '--others', '--exclude-standard'],
    { encoding: 'utf8' },
  )
    .split('\n')
    .filter(Boolean);
} catch {
  console.error('count:loc needs git to list hand-written files.');
  process.exit(2);
}

const files = tracked.filter(
  (file) =>
    /\.(ts|tsx|css)$/.test(file) &&
    !file.endsWith('.d.ts') &&
    !file.startsWith('data/') &&
    !file.startsWith('public/') &&
    !CONFIG_FILES.includes(file),
);

let output;
try {
  output = execFileSync('cloc', ['--json', '--quiet', '--list-file=-'], {
    input: files.join('\n'),
    encoding: 'utf8',
  });
} catch {
  console.error('cloc is not installed. See https://github.com/AlDanial/cloc');
  process.exit(2);
}

const report = JSON.parse(output);
const languages = Object.entries(report).filter(
  ([name]) => name !== 'header' && name !== 'SUM',
);
const isTest = (file) => /\.test\.tsx?$|^tests\//.test(file);
const testFiles = files.filter(isTest);

console.log('Language     Files    Blank  Comment     Code');
for (const [name, stats] of languages) {
  console.log(
    name.padEnd(12),
    String(stats.nFiles).padStart(5),
    String(stats.blank).padStart(8),
    String(stats.comment).padStart(8),
    String(stats.code).padStart(8),
  );
}
const total = report.SUM.code;
console.log('-'.repeat(46));
console.log(
  'Total'.padEnd(12),
  String(report.SUM.nFiles).padStart(5),
  String(report.SUM.blank).padStart(8),
  String(report.SUM.comment).padStart(8),
  String(total).padStart(8),
);

if (testFiles.length > 0) {
  const testOutput = execFileSync(
    'cloc',
    ['--json', '--quiet', '--list-file=-'],
    {
      input: testFiles.join('\n'),
      encoding: 'utf8',
    },
  );
  const tests = JSON.parse(testOutput).SUM.code;
  console.log(`\nOf which tests: ${tests} (${testFiles.length} files)`);
}

if (min > 0 && total < min) {
  console.error(`\nCode lines ${total} are below the required ${min}.`);
  process.exit(1);
}
