// WHATWG URL parsing + compact PSL extraction (offline, zero dependencies).
const MULTI_TLDS = new Set([
  'co.in', 'gov.in', 'org.in', 'net.in', 'ac.in', 'edu.in', 'nic.in', 'res.in', 'bank.in',
  'co.uk', 'org.uk', 'gov.uk', 'ac.uk', 'com.au', 'co.za', 'co.jp', 'com.br',
]);

export const registrable = (host) => {
  const parts = host.split('.');
  if (parts.length <= 2) return host;
  return MULTI_TLDS.has(parts.slice(-2).join('.')) ? parts.slice(-3).join('.') : parts.slice(-2).join('.');
};

export function parseUrl(raw) {
  const input = String(raw ?? '').trim();
  if (!input) return { ok: false, reason: 'Enter a web address to check.' };
  if (input.length > 2048) return { ok: false, reason: 'That address is too long to be a normal link.' };
  if (/\s/.test(input)) return { ok: false, reason: 'Web addresses cannot contain spaces. Paste only the link.' };

  const hasSlashes = /^[a-z][a-z0-9+.-]*:\/\//i.test(input);
  if (hasSlashes && !/^https?:\/\//i.test(input)) {
    return { ok: false, reason: 'Only http and https addresses can be checked.' };
  }
  const scheme = input.match(/^([a-z][a-z0-9+.-]*):/i);
  if (!hasSlashes && scheme && !/^[^/]*:\d+(\/|$)/.test(input)) {
    return { ok: false, reason: `"${scheme[1]}:" is not a web link. Only http and https addresses can be checked.` };
  }

  const assumed = !/^https?:\/\//i.test(input);
  let url;
  try {
    url = new URL(assumed ? `https://${input}` : input);
  } catch {
    return { ok: false, reason: 'This is not a valid web address. Example: https://example.com/page' };
  }

  const host = url.hostname.toLowerCase();
  const isIp = /^\d{1,3}(\.\d{1,3}){3}$/.test(host) || host.startsWith('[');
  const labelsOk = host.split('.').every((l) => /^[a-z0-9]([a-z0-9-]*[a-z0-9])?$/i.test(l));
  if (!isIp && (!host.includes('.') || !labelsOk || !/[a-z]{2,}$/i.test(host))) {
    return { ok: false, reason: 'The domain name looks incomplete or malformed. Example: https://example.com' };
  }

  const reg = isIp ? host : registrable(host);
  const labels = host.split('.');
  const regLen = reg.split('.').length;
  const subLabels = isIp ? [] : labels.slice(0, labels.length - regLen);
  const publicSuffix = isIp ? '' : reg.split('.').slice(1).join('.');

  return {
    ok: true,
    url,
    assumed,
    isIp,
    hostname: host,
    registrable: reg,
    subdomain: subLabels.join('.'),
    subLabels,
    publicSuffix,
    userinfo: Boolean(url.username || url.password),
    encodedHost: /%[0-9a-f]{2}/i.test(input.split('/')[2] || ''),
    port: url.port || '',
    nestedSubdomains: subLabels.length >= 3,
  };
}
