import assert from 'node:assert/strict';
import { settleMessage } from './messages.js';

assert.deepEqual(await settleMessage(Promise.resolve({ ok: true, x: 1 })), { ok: true, x: 1 });
assert.deepEqual(await settleMessage(Promise.resolve({ ok: false, error: 'bad key' })), { ok: false, error: 'bad key' });

// Regression: a stopped service worker rejects or answers nothing; both left the panel spinning.
for (const lost of [Promise.reject(new Error('message channel closed')), Promise.resolve(undefined)]) {
  const res = await settleMessage(lost);
  assert.equal(res.ok, false);
  assert.match(res.error, /try again/i);
}
console.log('messages.selfcheck: ok');
