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
  ['IP-based URL (private)', () => analyzeUrl('http://192.168.10.5/login'), ['Low', 'Medium']],
  ['IP-based URL (public)', () => analyzeUrl('http://45.33.32.156/login'), ['High', 'Critical']],
  ['Official bank URL', () => analyzeUrl('https://www.sbi.co.in'), ['Low']],
  ['Invalid URL', () => analyzeUrl('not a url'), ['ERROR']],
  ['Invalid scheme', () => analyzeUrl('javascript:alert(1)'), ['ERROR']],
  ['Hindi scam', () => analyzeMessage('आपका बैंक खाता बंद हो जाएगा। तुरंत केवाईसी अपडेट करें और ओटीपी बताएं।'), ['High', 'Critical']],
  ['Kannada scam', () => analyzeMessage('ನಿಮ್ಮ ಬ್ಯಾಂಕ್ ಖಾತೆ ಬ್ಲಾಕ್ ಆಗುತ್ತದೆ. ತಕ್ಷಣ ಒಟಿಪಿ ಹೇಳಿ.'), ['High', 'Critical']],
  ['Hinglish scam', () => analyzeMessage('Aapka account band ho jayega, turant OTP batao warna giraftar ho jaoge'), ['High', 'Critical']],
  ['Too short', () => analyzeMessage('hello'), ['Inconclusive']],
  ['Unsupported language', () => analyzeMessage('உங்கள் வங்கி கணக்கு முடக்கப்படும் உடனடியாக'), ['Inconclusive']],
  ['Security warning (OTP)', () => analyzeMessage('Security alert: Your bank never asks for your OTP, PIN or password. Never share them with anyone.'), ['Low']],
  ['Genuine bank OTP', () => analyzeMessage('Your OTP for UPI transaction of Rs 250 is 839201. Valid for 5 minutes.'), ['Low']],
  ['Legitimate payment', () => analyzeMessage('Rs 499.00 debited from your SBI A/c XX1234 via UPI to Amazon. Ref 987654321. Available balance Rs 14,200.'), ['Low']],
  ['Everyday message', () => analyzeMessage('Hey, I reached home safely. Let us catch up on Sunday evening!'), ['Low']],
  ['English phishing', () => analyzeMessage('URGENT: Your HDFC netbanking is suspended. Verify your details immediately at http://hdfc-verify-now.xyz/login'), ['High', 'Critical']],
  ['Hindi OTP scam', () => analyzeMessage('आपका एसबीआई खाता आज बंद हो जाएगा। तुरंत ओटीपी भेजें।'), ['High', 'Critical']],
  ['Kannada bank impersonation', () => analyzeMessage('ನಿಮ್ಮ ಬ್ಯಾಂಕ್ ಖಾತೆ ಸ್ಥಗಿತಗೊಂಡಿದೆ. ತಕ್ಷಣ ಕೆವೈಸಿ ಅಪ್‌ಡೇಟ್ ಮಾಡಿ ಮತ್ತು ಪಿನ್ ನಂಬರ್ ನೀಡಿ.'), ['High', 'Critical']],
  ['Hinglish prize scam', () => analyzeMessage('Congratulations! Aapko Rs 50000 ka inaam mila hai, claim now aur Rs 199 processing fee bhejo.'), ['High', 'Critical']],
  ['Kanglish payment scam', () => analyzeMessage('Urgent: Nimma bank khate block agatte, taksan Rs 5000 hana kalisi or pay maadi.'), ['High', 'Critical']],
  ['Genuine Hindi OTP', () => analyzeMessage('आपके खाते से 500 रुपये के लेनदेन के लिए ओटीपी 492018 है। इसे किसी को न बताएं।'), ['Low']],
  ['Genuine Kannada warning', () => analyzeMessage('ಎಚ್ಚರಿಕೆ: ಬ್ಯಾಂಕ್ ನಿಮ್ಮ ಒಟಿಪಿ ಅಥವಾ ಪಿನ್ ಕೇಳುವುದಿಲ್ಲ. ಯಾರಿಗೂ ಹೇಳಬೇಡಿ.'), ['Low']],
  ['Harmless multilingual', () => analyzeMessage('Namaste Priya, kal 5 baje milte hain. Dinner ke baad sigona!'), ['Low']],
  ['Typosquatting mucrosoft', () => analyzeUrl('https://mucrosoft.com'), ['High', 'Critical']],
  ['Substitution micros0ft', () => analyzeUrl('https://micros0ft.com'), ['High', 'Critical']],
  ['Missing char microsft', () => analyzeUrl('https://microsft.com'), ['High', 'Critical']],
  ['Official microsoft.com', () => analyzeUrl('https://microsoft.com'), ['Low']],
  ['Brand subdomain spoof', () => analyzeUrl('https://microsoft.fake-login.com'), ['High', 'Critical']],
  ['Official Google & Amazon', () => analyzeUrl('https://www.amazon.in/dp/B000'), ['Low']],
  ['Random unrelated domain', () => analyzeUrl('https://sunnybakery.org/menu'), ['Medium']],
  ['Unicode homograph domain', () => analyzeUrl('https://аррӏе.com'), ['High', 'Critical']],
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
