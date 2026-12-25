import assert from 'node:assert/strict';
import { el } from '../tests/fake-dom.mjs';
import './page-text.js';

const { isSiteHeader, pageText } = globalThis.__summaryPageText;
const lines = (...children) => pageText(el('ARTICLE', {}, ...children)).split('\n\n');
const p = (t) => el('P', {}, t);

assert.deepEqual(lines(el('H1', {}, 'Title'), p('One  two\n three'), p('Four')), ['Title', 'One two three', 'Four']);

// Regression: a parent repeated the text of everything nested in it.
assert.deepEqual(
  lines(
    el('UL', {}, el('LI', {}, 'Fruit', el('UL', {}, el('LI', {}, 'Apple'), el('LI', {}, 'Pear')), 'and more')),
    el('BLOCKQUOTE', {}, el('P', {}, 'First'), el('P', {}, 'Second'))
  ),
  ['Fruit', 'Apple', 'Pear', 'and more', 'First', 'Second']
);
// Short pages used to get the whole text added again after the blocks.
assert.deepEqual(lines(p('Only one'), el('DIV', {}, 'Loose text')), ['Only one', 'Loose text']);

// Inline tags stay in the sentence; a line break separates words.
assert.deepEqual(lines(p('a'.repeat(3)), el('P', {}, 'one ', el('B', {}, 'bold'), ' two', el('BR'), 'three')), ['aaa', 'one bold two three']);
// A list item may wrap its text in a div.
assert.deepEqual(lines(el('LI', {}, el('DIV', {}, 'in a div')), p('Two'), p('Three'), el('DIV', {}, 'share this')), ['in a div', 'Two', 'Three']);

// Regression: an article keeps its headline in <header>; only the site's own header is noise.
const headerIn = (match) => ({ closest: (selector) => (match && selector.split(', ').includes(match) ? {} : null) });
assert.equal(isSiteHeader(headerIn('article')), false);
assert.equal(isSiteHeader(headerIn('main')), false);
assert.equal(isSiteHeader(headerIn('section')), false);
assert.equal(isSiteHeader(headerIn(null)), true);

console.log('page-text.selfcheck: ok');
