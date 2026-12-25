import assert from 'node:assert/strict';

/** Runs the real service worker against an in-memory Chrome and a stubbed Gemini. */
const area = () => {
  const data = {};
  return {
    data,
    get: async (key) => (key === null ? { ...data } : key in data ? { [key]: data[key] } : {}),
    set: async (values) => void Object.assign(data, values),
    remove: async (keys) => [keys].flat().forEach((k) => delete data[k]),
  };
};
const tab = { id: 1, url: 'https://example.com/story', title: 'Story' };
const page = {
  title: 'Story',
  url: tab.url,
  text: 'word '.repeat(100),
  wordCount: 100,
  extraction: { foundSemanticTag: true, method: 'article', selector: 'article' },
};
let onMessage;
globalThis.chrome = {
  sidePanel: { setPanelBehavior: async () => {} },
  runtime: {
    onInstalled: { addListener: () => {} },
    onMessage: { addListener: (fn) => (onMessage = fn) },
  },
  storage: { sync: area(), local: area() },
  tabs: { get: async () => tab, sendMessage: async () => ({ ok: true, content: page }) },
  scripting: { executeScript: async () => [{ result: true }] },
};
chrome.storage.local.data.apiKey = 'k';

const replies = [];
globalThis.fetch = async () => {
  const [text, finishReason] = replies.shift();
  return Response.json({ candidates: [{ finishReason, content: { parts: [{ text }] } }] });
};

await import('./background.js');
const summarize = () => new Promise((resolve) => onMessage({ type: 'SUMMARIZE', tabId: 1 }, null, resolve));

// Regression: half a summary was saved for 30 days as if it were the whole one.
replies.push(['<p>Half a</p>', 'MAX_TOKENS'], ['<p>Whole</p>', 'STOP']);
const cut = await summarize();
assert.equal(cut.summary, '<p>Half a</p>');
assert.equal(cut.meta.cutOff, true);

const whole = await summarize();
assert.equal(whole.summary, '<p>Whole</p>');
assert.equal(whole.cached, false);

const again = await summarize();
assert.equal(again.summary, '<p>Whole</p>');
assert.equal(again.cached, true);

console.log('background.selfcheck: ok');
