// Rule-based message detector. UI-independent: takes text, returns the common result.
// Lexicon is per-language (en / hi / kn, incl. romanised Hinglish & Kannada). Terms from all
// languages are matched together, so code-mixed text works with no special handling.
// To add a language or rule: edit the lexicon below only.
import { buildResult, combineWeights } from './riskEngine.js';
import { checkUrl } from './urlAnalyzer.js';

const L = (en = [], hi = [], kn = []) => ({ en, hi, kn });
const LANG_NAME = { en: 'English', hi: 'Hindi', kn: 'Kannada' };

// ---------- shared term groups ----------
const SHARE_VERBS = L(
  ['share', 'send', 'tell', 'give', 'provide', 'forward', 'read out', 'reply with'],
  ['batao', 'bataiye', 'bata do', 'bhejo', 'bhej do', 'bhejiye', 'dijiye', 'de do', 'share karo', 'बताएं', 'बताइए', 'बताओ', 'भेजें', 'भेजो', 'साझा', 'दीजिए', 'शेयर'],
  ['heli', 'kodi', 'kalisi', 'ಹೇಳಿ', 'ಕಳುಹಿಸಿ', 'ನೀಡಿ', 'ಕೊಡಿ', 'ಹಂಚಿಕೊಳ್ಳಿ']
);
const ENTRY_VERBS = L(
  [...SHARE_VERBS.en, 'enter', 'confirm', 'verify', 'submit', 'update'],
  [...SHARE_VERBS.hi, 'darj karo', 'confirm karo', 'दर्ज', 'डालें'],
  [...SHARE_VERBS.kn, 'ನಮೂದಿಸಿ', 'ದೃಢೀಕರಿಸಿ']
);
const OTP = L(
  ['otp', 'one time password', 'one-time password', 'verification code', 'security code'],
  ['ओटीपी', 'वन टाइम पासवर्ड'],
  ['ಒಟಿಪಿ']
);
const SAFE_NOTICE = L(
  ["do not share", "don't share", 'never share', 'do not disclose', "don't disclose", 'do not reveal', "don't reveal", 'never reveal', 'avoid sharing', 'never asks for', 'will never ask', 'does not ask'],
  ['साझा न करें', 'शेयर न करें', 'किसी को न बताएं', 'share na karein', 'share mat karo', 'kisi ko na batayein'],
  ['ಹಂಚಿಕೊಳ್ಳಬೇಡಿ', 'ಯಾರಿಗೂ ಹೇಳಬೇಡಿ', 'yarigu helabedi', 'share madabedi']
);
const BANK = L(
  ['bank', 'account', 'sbi', 'hdfc', 'icici', 'axis bank', 'kotak', 'pnb', 'rbi', 'paytm', 'phonepe', 'gpay', 'google pay', 'upi', 'kyc', 'net banking', 'netbanking', 'debit card', 'credit card', 'atm card'],
  ['bank khata', 'khata', 'बैंक', 'केवाईसी', 'खाता', 'खाते', 'डेबिट कार्ड', 'क्रेडिट कार्ड'],
  ['khate', 'nimma khate', 'ಬ್ಯಾಂಕ್', 'ಖಾತೆ', 'ಕೆವೈಸಿ', 'ಡೆಬಿಟ್ ಕಾರ್ಡ್']
);
const ACCOUNT_THREAT = L(
  ['blocked', 'suspended', 'deactivated', 'frozen', 'will be closed', 'will expire', 'expired', 'kyc pending', 'pending kyc', 'update kyc', 'kyc update', 'kyc expired', 'verify now', 'restricted'],
  ['band ho', 'block ho', 'band kar', 'kyc update', 'बंद', 'ब्लॉक', 'निलंबित', 'केवाईसी अपडेट', 'अपडेट करें'],
  ['block agatte', 'band agatte', 'suspend agide', 'ಬ್ಲಾಕ್', 'ನಿಷ್ಕ್ರಿಯ', 'ಸ್ಥಗಿತ', 'ಬಂದ್', 'ಕೆವೈಸಿ ಅಪ್‌ಡೇಟ್', 'ಅಪ್ಡೇಟ್']
);
const GOV = L(
  ['income tax', 'aadhaar', 'aadhar', 'uidai', 'pan card', 'trai', 'cbi', 'customs', 'narcotics', 'police', 'cyber cell', 'cyber crime', 'court', 'ministry', 'government', 'govt', 'pm kisan', 'pm-kisan', 'epfo', 'gst', 'passport', 'rto', 'e-challan', 'challan', 'electricity board', 'electricity bill'],
  ['sarkar', 'sarkari', 'आयकर', 'आधार', 'पुलिस', 'सरकार', 'सरकारी', 'सीबीआई', 'कस्टम', 'अदालत', 'बिजली बिल'],
  ['ಆದಾಯ ತೆರಿಗೆ', 'ಆಧಾರ್', 'ಪೊಲೀಸ್', 'ಸರ್ಕಾರ', 'ಸರ್ಕಾರಿ', 'ನ್ಯಾಯಾಲಯ', 'ವಿದ್ಯುತ್ ಬಿಲ್']
);
const URGENCY = L(
  ['urgent', 'urgently', 'immediately', 'right now', 'act now', 'within 24 hours', 'within 2 hours', 'today only', 'last chance', 'expires today', 'final notice', 'hurry', 'asap', 'without delay'],
  ['turant', 'abhi', 'jaldi', 'fauran', '24 ghante', 'तुरंत', 'अभी', 'जल्दी', 'फौरन', '24 घंटे'],
  ['tatkshana', 'taksan', 'eegale', 'koodale', 'ತಕ್ಷಣ', 'ಕೂಡಲೇ', 'ಈಗಲೇ', 'ಅರ್ಜೆಂಟ್', '24 ಗಂಟೆ']
);

// ---------- rules ----------
// terms: OR-list. all: every group must match. unless: suppress. regex: extra English pattern.
const RULES = [
  { id: 'otp-request', weight: 35, label: 'Asks you to share an OTP', detail: 'Banks, government offices and delivery firms never ask you to read out or forward an OTP.', action: 'Never share an OTP with anyone, even someone claiming to be from your bank or the government.', all: [OTP, SHARE_VERBS], unless: SAFE_NOTICE },
  { id: 'otp-mention', weight: 8, label: 'Mentions an OTP or verification code', detail: 'OTPs are a normal part of banking, but they are exactly what scammers try to obtain.', terms: OTP, unless: SAFE_NOTICE },
  { id: 'credential-request', weight: 35, label: 'Asks for passwords, PIN, CVV or card details', detail: 'No genuine organisation asks for these by message or call.', action: 'Never share passwords, PINs, CVV or card details by message, call or on a link.',
    all: [L(['password', 'passcode', 'your pin', 'upi pin', 'atm pin', 'mpin', 'm-pin', 'cvv', 'card number', 'card details', 'net banking password', 'login credentials', 'aadhaar number'], ['पासवर्ड', 'सीवीवी', 'कार्ड नंबर', 'पिन नंबर', 'card number batao', 'pin batao'], ['ಪಾಸ್‌ವರ್ಡ್', 'ಪಾಸ್ವರ್ಡ್', 'ಸಿವಿವಿ', 'ಕಾರ್ಡ್ ಸಂಖ್ಯೆ', 'ಪಿನ್ ಸಂಖ್ಯೆ', 'ಪಿನ್ ನಂಬರ್']), ENTRY_VERBS], unless: SAFE_NOTICE },
  { id: 'bank-mention', weight: 12, label: 'Refers to a bank, account, KYC or UPI', detail: 'Scammers often pose as banks or payment apps to look official.', terms: BANK },
  { id: 'account-threat', weight: 24, label: 'Warns your account will be blocked or needs urgent KYC', detail: 'A classic pressure tactic used to make you click a link or share an OTP.', action: 'Contact your bank using the number on your card or the official app, not details from this message.', all: [BANK, ACCOUNT_THREAT] },
  { id: 'gov-impersonation', weight: 18, label: 'Claims to be a government body or official', detail: 'Scammers impersonate police, tax, customs, Aadhaar and utility offices.', action: 'Verify any government notice on its official website or helpline.', terms: GOV },
  { id: 'threat', weight: 22, label: 'Threatens arrest, legal action or disconnection', detail: 'Genuine agencies do not threaten arrest or "digital arrest" over messages or video calls.', action: 'Genuine agencies do not demand money or threaten arrest by message or video call. Hang up and verify independently.',
    terms: L(['arrest', 'arrested', 'warrant', 'legal action', 'case registered', 'case filed', 'jail', 'digital arrest', 'legal notice', 'will be disconnected', 'sim will be blocked', 'fir'],
      ['giraftar', 'jail jaoge', 'कानूनी कार्रवाई', 'गिरफ्तार', 'वारंट', 'जेल', 'मामला दर्ज'], ['ಬಂಧನ', 'ವಾರಂಟ್', 'ಜೈಲು', 'ಕಾನೂನು ಕ್ರಮ']) },
  { id: 'urgency', weight: 16, label: 'Creates urgency or a deadline', detail: 'Scammers rush you so you do not stop to check.', action: 'Pause. Real organisations do not need you to act within minutes.', terms: URGENCY },
  { id: 'reward', weight: 28, label: 'Promises a prize, lottery, cashback or reward', detail: 'Unexpected winnings are bait. Genuine rewards never ask you to pay first.', action: 'Ignore prize or reward claims. Genuine rewards never require a fee or your bank details.',
    terms: L(['you have won', 'you won', 'lucky winner', 'lucky draw', 'you are a winner', 'lottery', 'prize', 'cashback', 'you have been selected', 'you are selected', 'free gift', 'gift voucher', 'reward points', 'claim your', 'claim now', 'kbc', 'jackpot'],
      ['inaam', 'jeet gaye', 'lottery lagi', 'ginaam', 'इनाम', 'लॉटरी', 'जीत गए', 'आप चुने गए', 'कैशबैक', 'पुरस्कार'], ['bahumana', 'ಬಹುಮಾನ', 'ಲಾಟರಿ', 'ಗೆದ್ದಿದ್ದೀರಿ', 'ಕ್ಯಾಶ್‌ಬ್ಯಾಕ್', 'ಆಯ್ಕೆಯಾಗಿದ್ದೀರಿ']) },
  { id: 'payment-request', weight: 30, label: 'Asks you to send or pay money', detail: 'Requests for fees, deposits, gift cards, QR scans or urgent transfers are the core of most scams.', action: 'Do not send money or approve UPI collect requests until you confirm the request in person or on a known number.',
    regex: /(?:pay|send|transfer|deposit|bhejo|bhej)\s*(?:me\s*|us\s*)?(?:rs\.?|inr|₹)\s*\d[\d,]*|(?:rs\.?|inr|₹)\s*\d[\d,]*\s*(?:bhejo|bhej do|transfer|भेजें|भेजो|ಕಳುಹಿಸಿ)/,
    terms: L(['send money', 'transfer money', 'processing fee', 'registration fee', 'clearance fee', 'advance fee', 'advance payment', 'security deposit', 'upi collect', 'collect request', 'scan the qr', 'scan qr', 'gift card', 'google play card', 'pay now', 'pay immediately'],
      ['paisa bhejo', 'paise bhejo', 'money bhejo', 'पैसे भेज', 'राशि भेज', 'भुगतान करें', 'शुल्क जमा', 'प्रोसेसिंग फीस'], ['hana kalisi', 'ಹಣ ಕಳುಹಿಸಿ', 'ಹಣ ಪಾವತಿ', 'ಶುಲ್ಕ ಪಾವತಿ', 'ಪ್ರೊಸೆಸಿಂಗ್ ಶುಲ್ಕ']) },
  { id: 'emergency-pretext', weight: 12, label: 'Uses an emergency or "new number" story', detail: 'Impersonating a relative in trouble is a common way to trigger quick payments.', terms: L(['emergency', 'accident', 'hospital', 'in trouble', 'new number', 'lost my phone', 'stuck at'], ['naya number', 'दुर्घटना', 'अस्पताल', 'आपातकाल'], ['ತುರ್ತು', 'ಅಪಘಾತ', 'ಆಸ್ಪತ್ರೆ']) },
  { id: 'click-action', weight: 14, label: 'Tells you to click, log in or verify through a link', detail: 'Scam links lead to fake login or payment pages.', terms: L(['click here', 'click the link', 'click on the link', 'click below', 'tap the link', 'tap here', 'log in', 'login', 'verify your', 'confirm your details', 'update your details', 'refund'], ['link par click', 'link pe click', 'लिंक पर क्लिक', 'क्लिक करें', 'लिंक खोलें', 'रिफंड'], ['ಲಿಂಕ್ ಕ್ಲಿಕ್', 'ಕ್ಲಿಕ್ ಮಾಡಿ', 'ಲಿಂಕ್ ಒತ್ತಿ']) },
  { id: 'remote-or-apk', weight: 30, label: 'Asks you to install an app or allow remote access', detail: 'Fake apps and remote-control tools let scammers read OTPs and empty accounts.', action: 'Never install apps from links or screen-sharing tools at a stranger\u2019s request.', terms: L(['.apk', 'download apk', 'install apk', 'anydesk', 'teamviewer', 'quicksupport', 'rustdesk', 'screen share', 'screen sharing'], ['apk download', 'ऐप डाउनलोड'], ['ಆಪ್ ಡೌನ್‌ಲೋಡ್']) },
];

// Combinations that are stronger together than the sum of their parts.
const COMBOS = [
  { id: 'combo-otp-institution', weight: 15, label: 'OTP request that appears to come from a bank or authority', needs: [['otp-request'], ['bank-mention', 'account-threat', 'gov-impersonation']] },
  { id: 'combo-reward-fee', weight: 20, label: 'Prize combined with a payment demand (advance-fee scam)', needs: [['reward'], ['payment-request']] },
  { id: 'combo-pay-pressure', weight: 15, label: 'Payment request combined with pressure or a story', needs: [['payment-request'], ['urgency', 'threat', 'emergency-pretext']] },
  { id: 'combo-gov-threat', weight: 15, label: 'Authority impersonation combined with threats', needs: [['gov-impersonation'], ['threat']] },
  { id: 'combo-cred-context', weight: 10, label: 'Credential request in a banking or link context', needs: [['credential-request'], ['bank-mention', 'click-action', 'link-present']] },
];

// ---------- matching ----------
const reCache = new Map();
const NON_ASCII = /[^\x00-\x7f]/;
function has(text, term) {
  if (NON_ASCII.test(term)) return text.includes(term);
  let re = reCache.get(term);
  if (!re) {
    const esc = term.replace(/[.*+?^${}()|[\]\\]/g, '\\$&').replace(/\s+/g, '\\s+');
    re = new RegExp(`(?<![a-z0-9])${esc}(?![a-z0-9])`);
    reCache.set(term, re);
  }
  return re.test(text);
}
const hitLangs = (text, group) => Object.keys(group).filter((lang) => group[lang].some((t) => has(text, t)));

const norm = (s) => String(s ?? '').normalize('NFC').replace(/[\u200b-\u200d\ufeff]/g, '').toLowerCase().replace(/\s+/g, ' ').trim();

function evalRule(text, r, langs) {
  let ok = false;
  const found = [];
  if (r.all) {
    ok = r.all.every((g) => {
      const h = hitLangs(text, g);
      found.push(...h);
      return h.length > 0;
    });
  } else {
    const h = hitLangs(text, r.terms || {});
    found.push(...h);
    ok = h.length > 0;
    if (!ok && r.regex && r.regex.test(text)) { ok = true; found.push('en'); }
  }
  if (ok && r.unless && hitLangs(text, r.unless).length) ok = false;
  if (ok) found.forEach((l) => langs.add(l));
  return ok;
}

// ---------- sensitive data warning ----------
const luhn = (d) => {
  let sum = 0, alt = false;
  for (let i = d.length - 1; i >= 0; i--) { let n = +d[i]; if (alt && (n *= 2) > 9) n -= 9; sum += n; alt = !alt; }
  return sum % 10 === 0;
};

export function detectSensitive(raw) {
  const t = String(raw ?? '');
  const out = [];
  const aad = t.match(/(?<![\d+])(?<!\d[ -])[2-9]\d{3}[ -]?\d{4}[ -]?\d{4}(?![ -]?\d)/g) || [];
  if (aad.some((m) => { const d = m.replace(/\D/g, ''); return !(d.startsWith('91') && /[6-9]/.test(d[2]) && !/[ -]/.test(m)); }))
    out.push({ id: 'aadhaar', label: 'Looks like an Aadhaar number' });
  if ((t.match(/(?<!\d)(?:\d[ -]?){12,18}\d(?!\d)/g) || []).some((m) => { const d = m.replace(/\D/g, ''); return d.length >= 13 && d.length <= 19 && luhn(d); }))
    out.push({ id: 'card', label: 'Looks like a card number' });
  if (/\b[A-Z]{5}\d{4}[A-Z]\b/.test(t)) out.push({ id: 'pan', label: 'Looks like a PAN number' });
  if (/(?:otp|one[- ]time|verification code|security code|ओटीपी|ಒಟಿಪಿ)\D{0,20}(?<!\d)\d{4,8}(?!\d)/i.test(t)) out.push({ id: 'otp', label: 'Looks like a live OTP or verification code' });
  if (/(?:password|passcode|pwd|cvv|mpin|pin)\s*(?:is|:|=)\s*\S{3,}/i.test(t)) out.push({ id: 'secret', label: 'Looks like a password, PIN or CVV' });
  return out;
}

// ---------- links inside messages ----------
const URL_RE = /(?:https?:\/\/|www\.)[^\s<>"'()]+|(?<![@\w.-])(?:[a-z0-9-]+\.)+(?:com|in|net|org|xyz|top|click|info|link|ly|gl|app|site|online|live|shop|icu|buzz|co|me|cc|tk|ml|ga|cf|gq|ws|club|vip|pw|rest)(?:\/[^\s<>"'()]*)?(?![\w@])/gi;
const extractLinks = (raw) => [...new Set((String(raw).match(URL_RE) || []).map((u) => u.replace(/[.,;:!?]+$/, '')))].slice(0, 5);

const SCRIPT_RE = { hi: /[\u0900-\u097f]/, kn: /[\u0c80-\u0cff]/ };
const ROMAN_HI_RE = /\b(?:aapka|turant|batao|bhejo|khata|inaam|jeet|paise|namaste|theek|milte|karo|jaldi)\b/i;
const ROMAN_KN_RE = /\b(?:nimma|khate|heli|kalisi|hana|maadi|taksan|tatkshana|eegale|naale|chennagide|sigona)\b/i;
const UNSUPPORTED_SCRIPT = /[\u0980-\u09ff\u0a00-\u0a7f\u0b00-\u0bff\u0c00-\u0c7f\u0d00-\u0d7f\u0600-\u06ff\u4e00-\u9fff]/; // Bengali, Gurmukhi, Odia, Tamil, Telugu, Malayalam, Arabic, CJK

// ---------- public API ----------
export function analyzeMessage(raw, { channel = 'Message' } = {}) {
  const text = norm(raw);
  const langs = new Set();
  const signals = [];
  const fired = new Set();

  for (const r of RULES) {
    if (evalRule(text, r, langs)) {
      fired.add(r.id);
      signals.push({ id: r.id, label: r.label, detail: r.detail, weight: r.weight, action: r.action });
    }
  }

  const links = extractLinks(raw);
  if (links.length) {
    fired.add('link-present');
    signals.push({ id: 'link-present', label: 'Contains a link', detail: 'Links in unexpected messages are a common way to steal details.', weight: 8, action: 'Do not tap the link. Open the official app or type the website address yourself.' });
    const checked = links.map((l) => ({ l, c: checkUrl(l) })).filter((x) => x.c.ok && x.c.score > 0).sort((a, b) => b.c.score - a.c.score);
    if (checked.length) {
      const top = checked[0];
      signals.push({
        id: 'link-risk', weight: Math.round(top.c.score * 0.7), label: 'Contains a suspicious link',
        detail: `${top.c.host}: ${top.c.signals.slice(0, 3).map((s) => s.label.toLowerCase()).join('; ')}.`,
        action: top.c.signals.find((s) => s.action)?.action,
      });
    }
  }

  for (const c of COMBOS) if (c.needs.every((grp) => grp.some((id) => fired.has(id)))) signals.push({ id: c.id, label: c.label, detail: 'Multiple warning signs together make a scam far more likely.', weight: c.weight });

  Object.entries(SCRIPT_RE).forEach(([l, re]) => re.test(text) && langs.add(l));
  if (ROMAN_HI_RE.test(text)) langs.add('hi');
  if (ROMAN_KN_RE.test(text)) langs.add('kn');
  if (/[a-z]{2,}/.test(text)) langs.add('en');
  const languages = [...langs].map((l) => LANG_NAME[l]);

  const score = combineWeights(signals.map((s) => s.weight));
  const words = text.split(' ').filter(Boolean).length;
  let inconclusive = null;
  if (words < 3 || text.length < 12) { if (score < 20) inconclusive = 'The text is too short to assess. Paste the whole message, including any link.'; }
  else if (!signals.length && UNSUPPORTED_SCRIPT.test(text)) inconclusive = 'This contains text in a language TrustTrace does not support yet (supported: English, Hindi, Kannada). Check it manually.';

  const facts = [['Source', channel]];
  if (languages.length) facts.push(['Languages', languages.join(' + ') + (languages.length > 1 ? ' (mixed)' : '')]);
  if (links.length) facts.push(['Links found (not opened)', links.join('  \u2022  ')]);

  return buildResult({ type: 'message', signals, inconclusive, facts, sensitive: detectSensitive(raw) });
}
