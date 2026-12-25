import assert from 'node:assert/strict';
import { el } from '../tests/fake-dom.mjs';
import { cleanTree, stripAllAttributes, warningItemHtml } from './render-summary.js';

const cleaned = (...children) => {
  const body = el('BODY', {}, ...children);
  cleanTree(body);
  return body.childNodes.join('');
};

const img = el('IMG', { onerror: 'fetch("//evil")', src: 'x' });
stripAllAttributes(img);
assert.equal(img.attributes.length, 0);

assert.equal(cleaned(el('P', { onclick: 'x', class: 'lead' }, 'hi')), '<p>hi</p>');
assert.equal(cleaned(el('DIV', {}, el('P', {}, 'kept'))), '<p>kept</p>', 'unwraps, keeps order and text');

// Regression: children of an unwrapped tag used to skip cleaning entirely.
assert.equal(
  cleaned(
    el('DIV', {}, el('IMG', { src: '//evil', onerror: 'x' }), el('A', { href: '//evil' }, 'Sign in')),
    el('P', {}, 'after')
  ),
  'Sign in<p>after</p>'
);
assert.equal(
  cleaned(el('SECTION', {}, el('DIV', {}, el('UL', { style: 'x' }, el('LI', { onclick: 'x' }, 'deep'))))),
  '<ul><li>deep</li></ul>'
);
// Code and styles are not summary text, so drop them instead of unwrapping.
assert.equal(cleaned(el('STYLE', {}, 'p{}'), el('SCRIPT', {}, 'x()'), el('P', {}, 'ok')), '<p>ok</p>');

// Regression: "<article>" in a warning was parsed as a tag, so the user never saw it.
assert.equal(
  warningItemHtml({ severity: 'warning', title: 'A & B', message: 'No <article> or <main>.' }),
  '<li class="warning"><strong>A &amp; B</strong>No &lt;article&gt; or &lt;main&gt;.</li>'
);

console.log('render-summary.selfcheck: ok');
