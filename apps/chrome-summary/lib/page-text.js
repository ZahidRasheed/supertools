/**
 * Turns a page element into plain text, one paragraph per block.
 * A classic script, because Chrome injects it next to content.js; the self-check loads it too.
 */
(function () {
  const TEXT_TAGS = new Set([
    'P', 'H1', 'H2', 'H3', 'H4', 'H5', 'H6',
    'LI', 'BLOCKQUOTE', 'PRE', 'TD', 'TH', 'FIGCAPTION',
  ]);
  const LAYOUT_TAGS = new Set([
    'ARTICLE', 'SECTION', 'MAIN', 'HEADER', 'DIV', 'UL', 'OL', 'DL', 'DT', 'DD',
    'TABLE', 'THEAD', 'TBODY', 'TFOOT', 'TR', 'FIGURE', 'DETAILS', 'SUMMARY', 'HR',
  ]);
  const TEXT_NODE = 3;
  const ELEMENT_NODE = 1;

  /** A site's own header is noise; one inside an article or section holds its headline. */
  function isSiteHeader(header) {
    return !header.closest('article, main, section');
  }

  /** Each piece of text goes to its innermost block, so nested lists and quotes appear once. */
  function pageText(root) {
    const blocks = [];
    let buffer = '';

    function endBlock(inTextTag) {
      const text = buffer.replace(/\s+/g, ' ').trim();
      buffer = '';
      if (text.length >= 2) blocks.push({ text, inTextTag });
    }

    function walk(node, inTextTag) {
      node.childNodes.forEach((child) => {
        if (child.nodeType === TEXT_NODE) buffer += child.data;
        if (child.nodeType !== ELEMENT_NODE) return;
        if (child.tagName === 'BR') {
          buffer += ' ';
          return;
        }
        const isText = TEXT_TAGS.has(child.tagName);
        const isBlock = isText || LAYOUT_TAGS.has(child.tagName);
        if (isBlock) endBlock(inTextTag);
        walk(child, inTextTag || isText);
        if (isBlock) endBlock(inTextTag || isText);
      });
    }

    walk(root, false);
    endBlock(false);

    // Text outside paragraphs, headings and lists is mostly buttons and labels, unless there is little else.
    const main = blocks.filter((b) => b.inTextTag);
    const chosen = main.length < 3 ? blocks : main;
    return [...new Set(chosen.map((b) => b.text))].join('\n\n');
  }

  globalThis.__summaryPageText = { isSiteHeader, pageText };
})();
