/** Just enough DOM for the self-checks. Like the real one, inserting a node moves it. */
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
    if (this.nodeType === 3) return this.data;
    const attrs = [...this.attrs].map(([k, v]) => ` ${k}="${v}"`).join('');
    const name = this.tagName.toLowerCase();
    return `<${name}${attrs}>${this.childNodes.join('')}</${name}>`;
  }
}

export const text = (data) => Object.assign(new FakeNode(null), { data });
export const el = (tag, attrs, ...children) => new FakeNode(tag, attrs, children);
