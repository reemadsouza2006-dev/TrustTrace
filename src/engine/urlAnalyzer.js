// URL analysis orchestrator. Pure string/URL parsing: the address is NEVER fetched or opened.
import { buildResult, combineWeights } from './riskEngine.js';
import { BRANDS, verifiedInstitutions } from './brands.config.js';
import { parseUrl, registrable } from './domainParse.js';
import { classifyIp } from './ipCheck.js';
import { checkUnicode } from './unicodeCheck.js';
import { checkTyposquat } from './typosquat.js';

export { parseUrl, registrable };

const SHORTENERS = new Set(['bit.ly', 'tinyurl.com', 't.co', 'goo.gl', 'is.gd', 'cutt.ly', 'rb.gy', 'ow.ly', 'shorturl.at', 'tiny.cc', 'rebrand.ly', 'bl.ink', 's.id', 'buff.ly', 'lnkd.in', 'v.gd', 'trib.al', 'shorturl.asia', 'qr.ae', 'urlz.fr']);
const RISKY_TLDS = new Set(['xyz', 'top', 'click', 'loan', 'work', 'gq', 'tk', 'ml', 'cf', 'ga', 'icu', 'buzz', 'rest', 'zip', 'mov', 'cam', 'monster', 'country', 'stream', 'download', 'review', 'support', 'vip', 'pw']);
const HOST_WORDS = /(login|signin|verify|verification|secure|update|kyc|claim|refund|reward|bonus|wallet|account|support|helpdesk)/;
const PATH_WORDS = /(login|signin|verify|kyc|otp|update|claim|refund|reward|password|confirm)/;

const S = (id, label, detail, weight, action) => ({ id, label, detail, weight, action });

/** Core rules. Also reused by the message detector for links found in text. */
export function checkUrl(raw) {
  const p = parseUrl(raw);
  if (!p.ok) return p;

  const { url, assumed, isIp, hostname: host, registrable: reg, subLabels, userinfo, port, nestedSubdomains } = p;
  const tld = host.split('.').pop();
  const signals = [];
  const add = (...a) => signals.push(S(...a));

  if (isIp) {
    const ipInfo = classifyIp(host);
    if (ipInfo.kind === 'private' || ipInfo.kind === 'loopback' || ipInfo.kind === 'link-local') {
      add('ip-local', `Local/private IP address (${ipInfo.kind})`, 'This points to a local or private network address, not a public website.', 5);
    } else {
      add('ip-host', 'IP address instead of a domain name', 'Genuine banks and services use proper domain names. IP-based links are typical of throwaway scam pages.', 40, 'Do not open links that use a number instead of a website name.');
    }
  }

  if (SHORTENERS.has(reg)) add('shortener', 'Shortened link hides the real destination', `${reg} can point anywhere, so the final site cannot be judged from this address.`, 32, 'Ask the sender for the full address, or avoid the link. Never enter details on a page reached through a short link.');
  if (!assumed && url.protocol === 'http:') add('http', 'Not encrypted (HTTP)', 'Data typed on this page can be read in transit. Legitimate login and payment pages use HTTPS.', 15, 'Never enter passwords, card details or OTPs on a page that does not use HTTPS.');
  if (userinfo) add('userinfo', 'Contains "@" or login details in the address', 'Everything before "@" is ignored by the browser, so the visible name is not where the link goes.', 35);

  const uni = checkUnicode(raw, host);
  let brandImpersonation = 'not_detected';
  if (uni.suspicious) {
    brandImpersonation = 'detected';
    const charNote = uni.suspiciousChars.length
      ? ` Suspicious characters: ${uni.suspiciousChars.map((c) => `${c.char} (${c.codePoint})`).join(', ')}.`
      : '';
    add('punycode', 'Look-alike (internationalised) characters in domain', `Domains can use Unicode/Punycode characters that resemble Latin letters to imitate a real site.${charNote}`, 48, 'Do not trust this link. Type the official website address yourself.');
  }

  if (!isIp && RISKY_TLDS.has(tld)) add('risky-tld', `Domain ending ".${tld}" is often used in scams`, 'These endings are cheap or free, and widely abused. This is a hint, not proof.', 20);

  const isVerifiedOfficial =
    !isIp &&
    (BRANDS.some((b) => b.domains.includes(reg)) ||
      verifiedInstitutions.some((inst) => inst.officialDomains.includes(reg)));
  const officialDomain = isIp ? 'unknown' : isVerifiedOfficial ? 'verified' : 'unverified';

  if (!isIp) {
    const typo = isVerifiedOfficial ? { matched: false } : checkTyposquat({ registrable: reg, hostname: host, subLabels });
    if (typo.matched) {
      brandImpersonation = 'detected';
      add(
        typo.kind,
        typo.kind === 'misleading-subdomain'
          ? `Misleading subdomain: "${typo.brand}" appears before the real domain`
          : `Possible "${typo.brand}" brand impersonation`,
        typo.reason,
        52,
        'Go to the organisation\u2019s official website or app by typing its address yourself.'
      );
    }
    if (nestedSubdomains) add('many-subdomains', 'Unusually many subdomains', 'Long chains of subdomains are used to bury the real domain.', 12);
    const regName = reg.split('.')[0];
    if ((regName.match(/-/g) || []).length >= 2) add('hyphens', 'Many hyphens in the domain', 'Scam domains often chain words with hyphens (e.g. bank-kyc-update).', 10);
    if (HOST_WORDS.test(regName)) add('host-keywords', 'Domain contains words like login, verify, KYC or refund', 'Scam sites often put urgent account words in the domain name.', 12);
  }

  if (port && !['80', '443'].includes(port)) add('port', `Unusual port (${port})`, 'Normal public sites rarely use custom ports.', 10);
  if (/\.apk$/i.test(url.pathname)) add('apk', 'Links straight to an app file (.apk)', 'Installing apps from links is a common way to steal SMS, OTPs and banking access.', 32, 'Only install apps from the official Google Play Store or App Store.');
  if (PATH_WORDS.test(url.pathname.toLowerCase())) add('path-keywords', 'Page path asks you to log in, verify or claim something', 'Check the domain carefully before entering anything.', 6);
  if (url.href.length > 100) add('long-url', 'Very long address', 'Long addresses can hide the real domain or carry tracking tokens.', 8);

  const score = Math.min(combineWeights(signals.map((s) => s.weight)), 69);
  return { ok: true, url, assumed, host, registrable: reg, signals, score, officialDomain, brandImpersonation };
}

/** Public API for the URL scanner page. Returns the common result, or { error }. */
export function analyzeUrl(raw) {
  const c = checkUrl(raw);
  if (!c.ok) return { error: c.reason };
  const facts = [
    ['Domain checked', c.registrable],
    ['Full host', c.host],
    ['Protocol', c.assumed ? 'https (assumed, none typed)' : c.url.protocol.replace(':', '')],
  ];
  if (c.registrable.endsWith('.gov.in') || c.registrable.endsWith('.nic.in')) {
    facts.push(['Government domain', 'Uses .gov.in / .nic.in (not automatic brand verification)']);
  }
  const res = buildResult({ type: 'url', signals: c.signals, facts });
  if (res.score != null && res.score >= 70) {
    res.score = 69;
    res.level = 'High';
  }
  if (c.officialDomain === 'unverified' && res.level === 'Low') {
    res.level = 'Medium';
  }
  res.officialDomain = c.officialDomain;
  res.brandImpersonation = c.brandImpersonation;
  res.evidence = {
    local: res.warnings.map((w) => ({ id: w.id, label: w.label, detail: w.detail })),
    external: [],
    gemini: null,
    final: { level: res.level, score: res.score },
  };
  return res;
}
