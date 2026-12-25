import assert from 'node:assert/strict';
import { analyzePageForWarnings } from './preflight.js';
import { MAX_PAGE_CHARS } from './text-processor.js';

const warningsFor = (chars) =>
  analyzePageForWarnings({
    text: 'x'.repeat(chars),
    wordCount: Math.ceil(chars / 5),
    extraction: { foundSemanticTag: true, method: 'article', selector: 'article' },
  }).warnings.map((w) => w.id);

assert.deepEqual(warningsFor(5_000), []);
assert.deepEqual(warningsFor(120_001), ['long_content']);
assert.deepEqual(warningsFor(MAX_PAGE_CHARS + 1), ['too_long']);

console.log('preflight.selfcheck: ok');
