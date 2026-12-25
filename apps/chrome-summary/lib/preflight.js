import { MAX_PAGE_CHARS } from './text-processor.js';
import { estimateTokens } from './utils.js';

/** Ask before sending more than this (about 30k tokens). */
const LONG_PAGE_CHARS = 120_000;

/**
 * Build warnings shown before calling Gemini.
 * @param {import('./utils.js').PageContent} page
 */
export function analyzePageForWarnings(page) {
  const warnings = [];
  const text = page.text?.trim() || '';
  const words = page.wordCount || 0;
  const chars = text.length;
  const extraction = page.extraction || {};

  if (!extraction.foundSemanticTag) {
    const source =
      extraction.method === 'body'
        ? 'the entire page'
        : 'a best-guess content block';

    warnings.push({
      id: 'no_semantic_tag',
      severity: 'warning',
      title: 'Main article not detected',
      message: `No standard article element was found (e.g. <article>, <main>). Extracted ~${words.toLocaleString()} words from ${source}, which may include navigation, sidebars, or ads.`,
    });
  }

  if (chars > MAX_PAGE_CHARS) {
    warnings.push({
      id: 'too_long',
      severity: 'warning',
      title: 'Too long to send whole',
      message: `~${words.toLocaleString()} words. Gemini will get the beginning and the end; the middle is left out.`,
    });
  } else if (chars > LONG_PAGE_CHARS) {
    warnings.push({
      id: 'long_content',
      severity: 'warning',
      title: 'Very long page',
      message: `~${words.toLocaleString()} words (~${estimateTokens(text).toLocaleString()} tokens). This may take a minute and costs more than a normal page.`,
    });
  }

  if (words > 0 && words < 80) {
    warnings.push({
      id: 'low_content',
      severity: 'warning',
      title: 'Little content found',
      message: `Only ${words} words were extracted. This may not be an article, or content may load dynamically via JavaScript.`,
    });
  }

  return {
    warnings,
    needsConfirmation: warnings.some((w) => w.severity === 'warning'),
    preview: {
      wordCount: words,
      charCount: chars,
      estimatedTokens: estimateTokens(text),
      extractionMethod: extraction.method || 'unknown',
      extractionSelector: extraction.selector || null,
    },
  };
}
