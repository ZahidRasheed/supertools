import { truncateMiddle } from './utils.js';

/**
 * The offered models read about 1M tokens. English averages 4 characters per token, but some
 * scripts come close to 1, so this fits any language with room for the prompt.
 */
export const MAX_PAGE_CHARS = 900_000;

/**
 * @param {string} userPrompt
 * @param {import('./utils.js').PageContent} page
 */
export function buildPrompt(userPrompt, page) {
  const text = truncateMiddle(page.text.trim(), MAX_PAGE_CHARS);
  return `${userPrompt.trim()}\n\nPage title: ${page.title}\nURL: ${page.url}\n\n--- ARTICLE CONTENT ---\n\n${text}`;
}
