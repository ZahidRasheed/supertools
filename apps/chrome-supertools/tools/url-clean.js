const TRACKING_PARAMS = new Set([
  'fbclid', 'gclid', 'gbraid', 'wbraid', 'gclsrc', 'dclid', 'msclkid',
  'mc_cid', 'mc_eid', 'mkt_tok', 'igshid', 'igsh', 'si', 'ref', 'ref_src', 'ref_url',
  '_hsenc', '_hsmi', 'spm', 'ncid', 'ocid',
]);

function isTrackingParam(key) {
  const name = key.toLowerCase();
  return TRACKING_PARAMS.has(name) || name.startsWith('utm_') || name.startsWith('pk_');
}

/** Strip tracking params and the hash; keep params the page needs (YouTube ?v=, search ?q=). */
export function cleanUrl(url) {
  try {
    const parsed = new URL(url);
    parsed.hash = '';

    [...parsed.searchParams.keys()].filter(isTrackingParam).forEach((key) => {
      parsed.searchParams.delete(key);
    });

    if (parsed.pathname.endsWith('/') && parsed.pathname.length > 1) {
      parsed.pathname = parsed.pathname.slice(0, -1);
    }

    return parsed.href;
  } catch {
    return url;
  }
}
