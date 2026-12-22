import assert from 'node:assert/strict';
import { cleanUrl } from './url-clean.js';

// Regression: these used to lose the parameter that identifies the page.
assert.equal(
  cleanUrl('https://www.youtube.com/watch?v=abc123&utm_source=x&si=share'),
  'https://www.youtube.com/watch?v=abc123'
);
assert.equal(cleanUrl('https://news.ycombinator.com/item?id=42'), 'https://news.ycombinator.com/item?id=42');
assert.equal(cleanUrl('https://www.google.com/search?q=hello&gclid=1'), 'https://www.google.com/search?q=hello');

assert.equal(
  cleanUrl('https://example.com/path?utm_source=x&id=42&fbclid=abc#frag'),
  'https://example.com/path?id=42'
);
assert.equal(cleanUrl('https://shop.example/item?sku=99&ref=email'), 'https://shop.example/item?sku=99');
assert.equal(cleanUrl('https://www.instagram.com/reel/abc/?igsh=xyz'), 'https://www.instagram.com/reel/abc');
assert.equal(cleanUrl('https://example.com/a?UTM_Medium=x&pk_campaign=y'), 'https://example.com/a');
assert.equal(cleanUrl('https://example.com/path/'), 'https://example.com/path');
assert.equal(cleanUrl('https://example.com/'), 'https://example.com/');
assert.equal(cleanUrl('not-a-url'), 'not-a-url');
console.log('url-clean.selfcheck: ok');
