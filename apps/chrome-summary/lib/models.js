/** Models offered in Settings. Check https://ai.google.dev/gemini-api/docs/deprecations when editing. */
export const MODELS = [
  { id: 'gemini-3.5-flash-lite', label: 'gemini-3.5-flash-lite (recommended)' },
  { id: 'gemini-3.8-flash', label: 'gemini-3.8-flash (higher quality, higher cost)' },
];

export const DEFAULT_MODEL = 'gemini-3.5-flash-lite';

/** Retired models whose closest replacement is not the default. */
const REPLACEMENTS = {
  'gemini-2.5-pro': 'gemini-3.8-flash',
  'gemini-3.5-flash': 'gemini-3.8-flash',
};

/** Map a saved model to one that is still offered. */
export function resolveModel(saved) {
  if (MODELS.some((m) => m.id === saved)) return saved;
  return REPLACEMENTS[saved] || DEFAULT_MODEL;
}
