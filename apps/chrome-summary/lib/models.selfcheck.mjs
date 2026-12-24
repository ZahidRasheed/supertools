import assert from 'node:assert/strict';
import { DEFAULT_MODEL, MODELS, resolveModel } from './models.js';

const ids = MODELS.map((m) => m.id);
assert.ok(ids.includes(DEFAULT_MODEL));
for (const id of ids) assert.equal(resolveModel(id), id);

// Settings saved before Google retired these must land on a model that is offered today.
assert.equal(resolveModel('gemini-2.5-flash'), 'gemini-3.5-flash-lite');
assert.equal(resolveModel('gemini-2.0-flash'), 'gemini-3.5-flash-lite');
assert.equal(resolveModel('gemini-2.5-pro'), 'gemini-3.8-flash');
assert.equal(resolveModel('gemini-3.5-flash'), 'gemini-3.8-flash');
assert.equal(resolveModel(undefined), DEFAULT_MODEL);
console.log('models.selfcheck: ok');
