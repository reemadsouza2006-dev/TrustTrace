// IPv4 / IPv6 classification: private, loopback, link-local, reserved, or public.

function parseIpv4Octets(host) {
  const m = host.match(/^(\d{1,3})\.(\d{1,3})\.(\d{1,3})\.(\d{1,3})$/);
  if (!m) return null;
  const nums = m.slice(1).map(Number);
  return nums.every((n) => n >= 0 && n <= 255) ? nums : null;
}

export function classifyIp(host) {
  const clean = String(host ?? '').replace(/^\[|\]$/g, '').toLowerCase();
  const octets = parseIpv4Octets(clean);
  if (octets) {
    const [a, b] = octets;
    if (a === 127) return { isIp: true, version: 4, kind: 'loopback' };
    if (a === 10 || (a === 172 && b >= 16 && b <= 31) || (a === 192 && b === 168)) {
      return { isIp: true, version: 4, kind: 'private' };
    }
    if (a === 169 && b === 254) return { isIp: true, version: 4, kind: 'link-local' };
    if (a === 0 || a >= 224) return { isIp: true, version: 4, kind: 'reserved' };
    return { isIp: true, version: 4, kind: 'public' };
  }

  if (clean.includes(':')) {
    if (clean === '::1') return { isIp: true, version: 6, kind: 'loopback' };
    if (/^fe[89ab]/i.test(clean)) return { isIp: true, version: 6, kind: 'link-local' };
    if (/^f[cd]/i.test(clean)) return { isIp: true, version: 6, kind: 'private' };
    if (clean === '::') return { isIp: true, version: 6, kind: 'reserved' };
    return { isIp: true, version: 6, kind: 'public' };
  }

  return { isIp: false, version: null, kind: null };
}
