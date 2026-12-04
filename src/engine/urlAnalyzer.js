// URL analysis. Pure string/URL parsing: the address is NEVER fetched or opened.
import { buildResult, combineWeights } from './riskEngine.js';

const SHORTENERS = new Set(['bit.ly', 'tinyurl.com', 't.co', 'goo.gl', 'is.gd', 'cutt.ly', 'rb.gy', 'ow.ly', 'shorturl.at', 'tiny.cc', 'rebrand.ly', 'bl.ink', 's.id', 'buff.ly', 'lnkd.in', 'v.gd', 'trib.al', 'shorturl.asia', 'qr.ae', 'urlz.fr']);
const RISKY_TLDS = new Set(['xyz', 'top', 'click', 'loan', 'work', 'gq', 'tk', 'ml', 'cf', 'ga', 'icu', 'buzz', 'rest', 'zip', 'mov', 'cam', 'monster', 'country', 'stream', 'download', 'review', 'support', 'vip', 'pw']);
const MULTI_TLDS = new Set(['co.in', 'gov.in', 'org.in', 'net.in', 'ac.in', 'nic.in', 'res.in', 'co.uk', 'org.uk', 'com.au', 'co.za']);

// brand token -> official registrable domains
const BRANDS = {
  sbi: ['sbi.co.in', 'onlinesbi.sbi', 'onlinesbi.com', 'sbi.bank.in'], onlinesbi: ['onlinesbi.sbi', 'onlinesbi.com'],
  hdfc: ['hdfcbank.com', 'hdfc.com'], hdfcbank: ['hdfcbank.com'],
  icici: ['icicibank.com', 'icici.com'], icicibank: ['icicibank.com'],
  axisbank: ['axisbank.com'], kotak: ['kotak.com'], pnb: ['pnbindia.in'],
  paytm: ['paytm.com'], phonepe: ['phonepe.com'], gpay: ['google.com', 'pay.google.com'],
  amazon: ['amazon.in', 'amazon.com'], flipkart: ['flipkart.com'],
  google: ['google.com', 'google.co.in'], microsoft: ['microsoft.com'], apple: ['apple.com'],
  netflix: ['netflix.com'], paypal: ['paypal.com'], whatsapp: ['whatsapp.com'],
  facebook: ['facebook.com'], instagram: ['instagram.com'],
  irctc: ['irctc.co.in'], uidai: ['uidai.gov.in'], aadhaar: ['uidai.gov.in'], aadhar: ['uidai.gov.in'],
  incometax: ['incometax.gov.in'], npci: ['npci.org.in'], epfo: ['epfindia.gov.in'],
};

const HOST_WORDS = /(login|signin|verify|verification|secure|update|kyc|claim|refund|reward|bonus|wallet|account|support|helpdesk)/;
const PATH_WORDS = /(login|signin|verify|kyc|otp|update|claim|refund|reward|password|confirm)/;

const S = (id, label, detail, weight, action) => ({ id, label, detail, weight, action });

export const registrable = (host) => {
  const parts = host.split('.');
  if (parts.length <= 2) return host;
  return MULTI_TLDS.has(parts.slice(-2).join('.')) ? parts.slice(-3).join('.') : parts.slice(-2).join('.');
};

/** Validate + parse. Returns { ok:true, url, assumed, isIp } or { ok:false, reason }. */
export function parseUrl(raw) {
  const input = String(raw ?? '').trim();
  if (!input) return { ok: false, reason: 'Enter a web address to check.' };
  if (input.length > 2048) return { ok: false, reason: 'That address is too long to be a normal link.' };
  if (/\s/.test(input)) return { ok: false, reason: 'Web addresses cannot contain spaces. Paste only the link.' };
  const hasSlashes = /^[a-z][a-z0-9+.-]*:\/\//i.test(input);
  if (hasSlashes && !/^https?:\/\//i.test(input)) return { ok: false, reason: 'Only http and https addresses can be checked.' };
  const scheme = input.match(/^([a-z][a-z0-9+.-]*):/i);
  if (!hasSlashes && scheme && !/^[^/]*:\d+(\/|$)/.test(input))
    return { ok: false, reason: `"${scheme[1]}:" is not a web link. Only http and https addresses can be checked.` };

  const assumed = !/^https?:\/\//i.test(input);
  let url;
  try {
    url = new URL(assumed ? `https://${input}` : input);
  } catch {
    return { ok: false, reason: 'This is not a valid web address. Example: https://example.com/page' };
  }
  const host = url.hostname;
  const isIp = /^\d{1,3}(\.\d{1,3}){3}$/.test(host) || host.startsWith('[');
  const labelsOk = host.split('.').every((l) => /^[a-z0-9]([a-z0-9-]*[a-z0-9])?$/i.test(l));
  if (!isIp && (!host.includes('.') || !labelsOk || !/[a-z]{2,}$/i.test(host)))
    return { ok: false, reason: 'The domain name looks incomplete or malformed. Example: https://example.com' };
  return { ok: true, url, assumed, isIp };
}

/** Core rules. Also reused by the message detector for links found in text. */
export function checkUrl(raw) {
  const p = parseUrl(raw);
  if (!p.ok) return p;
  const { url, assumed, isIp } = p;
  const host = url.hostname.toLowerCase();
  const reg = isIp ? host : registrable(host);
  const labels = host.split('.');
  const regLen = reg.split('.').length;
  const subLabels = isIp ? [] : labels.slice(0, labels.length - regLen);
  const tld = labels[labels.length - 1];
  const signals = [];
  const add = (...a) => signals.push(S(...a));

  if (isIp) add('ip-host', 'IP address instead of a domain name', 'Genuine banks and services use proper domain names. IP-based links are typical of throwaway scam pages.', 40, 'Do not open links that use a number instead of a website name.');
  if (SHORTENERS.has(reg)) add('shortener', 'Shortened link hides the real destination', `${reg} can point anywhere, so the final site cannot be judged from this address.`, 32, 'Ask the sender for the full address, or avoid the link. Never enter details on a page reached through a short link.');
  if (!assumed && url.protocol === 'http:') add('http', 'Not encrypted (HTTP)', 'Data typed on this page can be read in transit. Legitimate login and payment pages use HTTPS.', 15, 'Never enter passwords, card details or OTPs on a page that does not use HTTPS.');
  if (url.username || url.password) add('userinfo', 'Contains "@" or login details in the address', 'Everything before "@" is ignored by the browser, so the visible name is not where the link goes.', 35);
  if (labels.some((l) => l.startsWith('xn--'))) add('punycode', 'Look-alike (internationalised) characters in domain', 'Domains can use foreign characters that resemble Latin letters to imitate a real site.', 30);
  if (!isIp && RISKY_TLDS.has(tld)) add('risky-tld', `Domain ending ".${tld}" is often used in scams`, 'These endings are cheap or free, and widely abused. This is a hint, not proof.', 20);

  if (!isIp) {
    const tokens = new Set(host.split(/[.-]/));
    for (const [brand, official] of Object.entries(BRANDS)) {
      if (!tokens.has(brand) || official.includes(reg)) continue;
      const inSub = subLabels.join('.').split(/[.-]/).includes(brand);
      add(
        inSub ? 'misleading-subdomain' : 'brand-lookalike',
        inSub ? `Misleading subdomain: "${brand}" appears before the real domain` : `"${brand}" used in an unofficial domain`,
        `The real site here is ${reg}, which is not a known official ${brand} domain.`,
        40,
        'Go to the organisation\u2019s official website or app by typing its address yourself.'
      );
      break;
    }
    if (subLabels.length >= 3) add('many-subdomains', 'Unusually many subdomains', 'Long chains of subdomains are used to bury the real domain.', 12);
    const regName = reg.split('.')[0];
    if ((regName.match(/-/g) || []).length >= 2) add('hyphens', 'Many hyphens in the domain', 'Scam domains often chain words with hyphens (e.g. bank-kyc-update).', 10);
    if (HOST_WORDS.test(regName)) add('host-keywords', 'Domain contains words like login, verify, KYC or refund', 'Scam sites often put urgent account words in the domain name.', 12);
  }
  if (url.port && !['80', '443'].includes(url.port)) add('port', `Unusual port (${url.port})`, 'Normal public sites rarely use custom ports.', 10);
  if (/\.apk$/i.test(url.pathname)) add('apk', 'Links straight to an app file (.apk)', 'Installing apps from links is a common way to steal SMS, OTPs and banking access.', 32, 'Only install apps from the official Google Play Store or App Store.');
  if (PATH_WORDS.test(url.pathname.toLowerCase())) add('path-keywords', 'Page path asks you to log in, verify or claim something', 'Check the domain carefully before entering anything.', 6);
  if (url.href.length > 100) add('long-url', 'Very long address', 'Long addresses can hide the real domain or carry tracking tokens.', 8);

  const score = combineWeights(signals.map((s) => s.weight));
  return { ok: true, url, assumed, host, registrable: reg, signals, score };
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
  return buildResult({ type: 'url', signals: c.signals, facts });
}
