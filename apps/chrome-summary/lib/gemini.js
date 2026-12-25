import { DEFAULT_MODEL } from './models.js';
import { buildPrompt } from './text-processor.js';

const API_BASE = 'https://generativelanguage.googleapis.com/v1beta/models';

/**
 * @param {string} apiKey
 * @param {string} model
 * @param {string} prompt
 * @returns {Promise<{ text: string, cutOff: boolean }>}
 */
async function callGemini(apiKey, model, prompt) {
  const url = `${API_BASE}/${model}:generateContent`;

  const response = await fetch(url, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'x-goog-api-key': apiKey,
    },
    body: JSON.stringify({
      contents: [{ parts: [{ text: prompt }] }],
      generationConfig: {
        // These models think before answering and thinking counts here, so allow the full 64k.
        maxOutputTokens: 65_536,
      },
    }),
  });

  const data = await response.json();

  if (!response.ok) {
    const msg =
      data?.error?.message ||
      `Gemini API error (${response.status})`;
    throw new Error(msg);
  }

  const candidate = data?.candidates?.[0];
  const text = candidate?.content?.parts
    ?.map((p) => p.text)
    .filter(Boolean)
    .join('\n');

  if (!text) {
    throw new Error('Gemini returned an empty response.');
  }

  // Any other reason (token limit, safety, …) means Gemini stopped before the end.
  return { text: text.trim(), cutOff: candidate.finishReason !== 'STOP' };
}

/**
 * Summarize a page in one request.
 * @param {{ apiKey: string, model?: string, userPrompt: string, page: import('./utils.js').PageContent }} opts
 * @returns {Promise<{ summary: string, meta: { cutOff: boolean } }>}
 */
export async function summarizePage({ apiKey, model = DEFAULT_MODEL, userPrompt, page }) {
  const { text, cutOff } = await callGemini(apiKey, model, buildPrompt(userPrompt, page));
  return { summary: text, meta: { cutOff } };
}
