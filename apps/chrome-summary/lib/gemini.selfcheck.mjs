import assert from 'node:assert/strict';
import { summarizePage } from './gemini.js';
import { MAX_PAGE_CHARS } from './text-processor.js';

const prompts = [];
let finishReason = 'STOP';
globalThis.fetch = async (_url, { body }) => {
  prompts.push(JSON.parse(body).contents[0].parts[0].text);
  return Response.json({ candidates: [{ finishReason, content: { parts: [{ text: '<p>Summary</p>' }] } }] });
};
const summarize = (text) =>
  summarizePage({ apiKey: 'k', userPrompt: 'Summarize.', page: { title: 'T', url: 'https://example.com', text } });

assert.deepEqual(await summarize('Short page.'), { summary: '<p>Summary</p>', meta: { cutOff: false } });

// A long page goes to Gemini whole, in one request.
const long = `START ${'word '.repeat(60_000)}END`;
prompts.length = 0;
await summarize(long);
assert.equal(prompts.length, 1);
assert.ok(prompts[0].includes(long));

// Past the limit the middle goes, never the beginning or the end.
prompts.length = 0;
await summarize(`START ${'word '.repeat(MAX_PAGE_CHARS / 4)}END`);
assert.equal(prompts.length, 1);
assert.ok(prompts[0].length < MAX_PAGE_CHARS + 1_000);
assert.match(prompts[0], /START word/);
assert.match(prompts[0], /word END$/);

// Regression: a reply that ran out of tokens looked like a finished one.
finishReason = 'MAX_TOKENS';
assert.equal((await summarize('Short page.')).meta.cutOff, true);

console.log('gemini.selfcheck: ok');
