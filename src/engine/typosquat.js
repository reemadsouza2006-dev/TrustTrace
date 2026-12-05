import { BRANDS, verifiedInstitutions } from './brands.config.js';

const QWERTY_NEIGHBORS = {
  q: 'wa', w: 'qase', e: 'wsdr', r: 'edft', t: 'rfgy', y: 'tghu', u: 'yhji', i: 'ujko', o: 'iklp', p: 'ol',
  a: 'qwsz', s: 'qwedxz', d: 'wersfcx', f: 'ertdgcv', g: 'rtyfhvb', h: 'tyugjbn', j: 'yuihknm', k: 'uiojlm', l: 'iopk',
  z: 'asx', x: 'zsdc', c: 'xdfv', v: 'cfgb', b: 'vghn', n: 'bhjm', m: 'njk',
};

export function damerauLevenshtein(a, b) {
  const m = a.length, n = b.length;
  if (!m) return n;
  if (!n) return m;
  const dp = Array.from({ length: m + 1 }, () => new Array(n + 1).fill(0));
  for (let i = 0; i <= m; i++) dp[i][0] = i;
  for (let j = 0; j <= n; j++) dp[0][j] = j;
  for (let i = 1; i <= m; i++) {
    for (let j = 1; j <= n; j++) {
      const cost = a[i - 1] === b[j - 1] ? 0 : 1;
      dp[i][j] = Math.min(dp[i - 1][j] + 1, dp[i][j - 1] + 1, dp[i - 1][j - 1] + cost);
      if (i > 1 && j > 1 && a[i - 1] === b[j - 2] && a[i - 2] === b[j - 1]) {
        dp[i][j] = Math.min(dp[i][j], dp[i - 2][j - 2] + 1);
      }
    }
  }
  return dp[m][n];
}

export function normalizeLookalike(s) {
  return String(s ?? '')
    .toLowerCase()
    .replace(/0/g, 'o')
    .replace(/[1|]/g, 'l')
    .replace(/3/g, 'e')
    .replace(/4/g, 'a')
    .replace(/5/g, 's')
    .replace(/8/g, 'b')
    .replace(/rn/g, 'm')
    .replace(/vv/g, 'w');
}

function collapseRepeats(s) {
  return s.replace(/(.)\1+/g, '$1');
}

function isQwertyNeighbor(a, b) {
  if (a.length !== b.length) return false;
  let diffs = 0;
  for (let i = 0; i < a.length; i++) {
    if (a[i] !== b[i]) {
      if (!QWERTY_NEIGHBORS[b[i]]?.includes(a[i])) return false;
      diffs++;
    }
  }
  return diffs === 1;
}

export function checkTyposquat({ registrable, hostname, subLabels = [] }) {
  const regName = registrable.split('.')[0];
  const hostTokens = hostname.split(/[.-]/);
  const regTokens = regName.split('-').filter(Boolean);
  const subTokens = new Set(subLabels.join('.').split(/[.-]/).filter(Boolean));

  const allEntities = [
    ...BRANDS,
    ...verifiedInstitutions.map((inst) => ({
      id: inst.id,
      domains: inst.officialDomains,
      aliases: inst.aliases || [],
      threshold: 0.78,
    })),
  ];

  for (const brand of allEntities) {
    if (brand.domains.includes(registrable)) continue;
    const names = [brand.id, ...(brand.aliases || [])];

    for (const name of names) {
      // 1. Exact token in subdomain or hyphenated registrable
      if (hostTokens.includes(name)) {
        const inSub = subTokens.has(name);
        return {
          matched: true,
          kind: inSub ? 'misleading-subdomain' : 'brand-lookalike',
          brand: brand.id,
          official: brand.domains[0],
          reason: inSub
            ? `Misleading subdomain: "${name}" appears before ${registrable}`
            : `"${name}" used in unofficial domain ${registrable}`,
        };
      }

      if (name.length < 5) continue;

      // 2. Check full regName and individual hyphenated tokens (e.g. micr0s0ft-login, paypa1-secure)
      const candidates = [regName, ...regTokens];
      for (const cand of candidates) {
        if (cand.length < 4) continue;
        const norm = normalizeLookalike(cand);
        const normAlt = norm.replace(/l/g, 'i');
        const collapsed = collapseRepeats(norm);
        const nameCollapsed = collapseRepeats(name);

        if (norm === name || normAlt === name) {
          return {
            matched: true,
            kind: 'brand-lookalike',
            brand: brand.id,
            official: brand.domains[0],
            reason: `"${registrable}" uses character substitutions to imitate ${brand.domains[0]}`,
          };
        }

        const dist = Math.min(
          damerauLevenshtein(cand, name),
          damerauLevenshtein(norm, name),
          damerauLevenshtein(normAlt, name),
          damerauLevenshtein(collapsed, nameCollapsed)
        );
        const sim = 1 - dist / Math.max(cand.length, name.length);
        if (dist > 0 && (sim >= brand.threshold || isQwertyNeighbor(cand, name))) {
          return {
            matched: true,
            kind: 'brand-lookalike',
            brand: brand.id,
            official: brand.domains[0],
            reason: `"${registrable}" closely resembles the official ${brand.id} domain (${brand.domains[0]})`,
          };
        }
      }
    }
  }
  return { matched: false };
}
