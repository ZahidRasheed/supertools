const LOST_REPLY = 'The request was interrupted before it finished. Please try again.';

/**
 * Chrome can stop the service worker mid-request; the message then rejects or resolves to nothing.
 * Turn both into a normal error response so callers can always show something.
 * @param {Promise<object|undefined>} pending
 * @returns {Promise<object>}
 */
export async function settleMessage(pending) {
  try {
    return (await pending) ?? { ok: false, error: LOST_REPLY };
  } catch {
    return { ok: false, error: LOST_REPLY };
  }
}
