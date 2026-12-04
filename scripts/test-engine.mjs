// Run: npm run test:engine  (no dependencies)
import { analyzeMessage } from '../src/engine/detector.js';
import { analyzeUrl } from '../src/engine/urlAnalyzer.js';

const CASES = [
  ['Fake bank OTP', () => analyzeMessage('Dear customer, your SBI account will be blocked today. Update KYC immediately and share the OTP sent to your mobile: http://sbi-kyc-update.top/login'), ['Critical']],
  ['Government reward scam', () => analyzeMessage('Congratulations! You have been selected for PM Kisan reward of ₹5000. Claim now at http://pm-kisan-rewards.xyz and pay ₹99 processing fee.'), ['High', 'Critical']],
  ['Suspicious payment request', () => analyzeMessage('Hi, this is my new number. I am in an emergency, please send ₹5000 on this UPI id immediately, will return tomorrow.'), ['Medium', 'High']],
  ['Harmless message', () => analyzeMessage('Hi Priya, are we still meeting for lunch tomorrow at 1? Let me know if the place works for you.'), ['Low']],
  ['Legit OTP notice', () => analyzeMessage('123456 is your OTP for transaction of Rs 500 at Amazon. Do not share this OTP with anyone.'), ['Low']],
  ['Shortened URL', () => analyzeUrl('http://bit.ly/3xYzAbC'), ['Medium', 'High']],
  ['Normal HTTPS URL', () => analyzeUrl('https://www.google.com/search?q=weather'), ['Low']],
  ['Misleading subdomain', () => analyzeUrl('https://hdfcbank.com.secure-login.xyz/verify'), ['High', 'Critical']],
  ['IP-based URL', () => analyzeUrl('http://192.168.10.5/login'), ['High', 'Critical']],
  ['Official bank URL', () => analyzeUrl('https://www.sbi.co.in'), ['Low']],
  ['Invalid URL', () => analyzeUrl('not a url'), ['ERROR']],
  ['Invalid scheme', () => analyzeUrl('javascript:alert(1)'), ['ERROR']],
  ['Hindi scam', () => analyzeMessage('आपका बैंक खाता बंद हो जाएगा। तुरंत केवाईसी अपडेट करें और ओटीपी बताएं।'), ['High', 'Critical']],
  ['Kannada scam', () => analyzeMessage('ನಿಮ್ಮ ಬ್ಯಾಂಕ್ ಖಾತೆ ಬ್ಲಾಕ್ ಆಗುತ್ತದೆ. ತಕ್ಷಣ ಒಟಿಪಿ ಹೇಳಿ.'), ['High', 'Critical']],
  ['Hinglish scam', () => analyzeMessage('Aapka account band ho jayega, turant OTP batao warna giraftar ho jaoge'), ['High', 'Critical']],
  ['Too short', () => analyzeMessage('hello'), ['Inconclusive']],
  ['Unsupported language', () => analyzeMessage('உங்கள் வங்கி கணக்கு முடக்கப்படும் உடனடியாக'), ['Inconclusive']],
];

let fail = 0;
for (const [name, run, ok] of CASES) {
  const r = run();
  const got = r.error ? 'ERROR' : r.level;
  const pass = ok.includes(got);
  if (!pass) fail++;
  console.log(`${pass ? 'PASS' : 'FAIL'}  ${name.padEnd(28)} ${String(got).padEnd(13)} ${r.error ? r.error : `score=${r.score}  [${r.warnings.map((w) => w.id).join(', ')}]`}`);
}

const s = analyzeMessage('Your OTP is 482913 and card 4111 1111 1111 1111').sensitive.map((x) => x.id);
const sensOk = s.includes('otp') && s.includes('card') && !s.includes('aadhaar');
console.log(`${sensOk ? 'PASS' : 'FAIL'}  Sensitive data detection        ${s.join(', ')}`);
if (!sensOk) fail++;
console.log(fail ? `\n${fail} FAILED` : '\nAll passed');
process.exit(fail ? 1 : 0);
