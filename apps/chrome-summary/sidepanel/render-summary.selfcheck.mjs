import assert from 'node:assert/strict';
import { cleanTree, stripAllAttributes } from './render-summary.js';

/** Just enough DOM for cleanTree. Like the real one, inserting a node moves it. */
class FakeNode {
  constructor(tagName, attrs = {}, children = []) {
    this.tagName = tagName;
    this.nodeType = tagName ? 1 : 3;
    this.attrs = new Map(Object.entries(attrs));
    this.childNodes = [];
    this.parent = null;
    children.forEach((c) => this.insert(typeof c === 'string' ? text(c) : c, this.childNodes.length));
  }
  get attributes() {
    return [...this.attrs.keys()].map((name) => ({ name }));
  }
  removeAttribute(name) {
    this.attrs.delete(name);
  }
  insert(node, index) {
    node.remove();
    this.childNodes.splice(index, 0, node);
    node.parent = this;
  }
  remove() {
    if (!this.parent) return;
    this.parent.childNodes.splice(this.parent.childNodes.indexOf(this), 1);
    this.parent = null;
  }
  replaceWith(...nodes) {
    const { parent } = this;
    const index = parent.childNodes.indexOf(this);
    this.remove();
    nodes.forEach((n, i) => parent.insert(n, index + i));
  }
  toString() {
    if (this.nodeType === 3) return this.value;
    const attrs = [...this.attrs].map(([k, v]) => ` ${k}="${v}"`).join('');
    const name = this.tagName.toLowerCase();
    return `<${name}${attrs}>${this.childNodes.join('')}</${name}>`;
  }
}
const text = (value) => Object.assign(new FakeNode(null), { value });
const el = (tag, attrs, ...children) => new FakeNode(tag, attrs, children);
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

console.log('render-summary.selfcheck: ok');
