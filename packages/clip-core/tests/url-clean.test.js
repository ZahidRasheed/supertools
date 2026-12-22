import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import test from 'node:test';
import { cleanUrl } from '../src/url-clean.js';

const read = (path) => readFileSync(new URL(path, import.meta.url), 'utf8');

// The Mac clipper's ClipFormatterTests.swift runs these same cases.
test('cleanUrl strips tracking and keeps what the page needs', () => {
  for (const [input, expected] of JSON.parse(read('./url-clean.cases.json'))) {
    assert.equal(cleanUrl(input), expected);
  }
});

// Chrome can't load files from outside an extension's folder, so each extension has its own copy.
for (const copy of ['apps/chrome-summary/lib/url-clean.js', 'apps/chrome-supertools/tools/url-clean.js']) {
  test(`${copy} matches clip-core`, () => {
    assert.ok(
      read(`../../../${copy}`) === read('../src/url-clean.js'),
      `Copies differ. Edit clip-core, then run: cp packages/clip-core/src/url-clean.js ${copy}`
    );
  });
}
