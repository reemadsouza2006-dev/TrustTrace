import assert from 'node:assert/strict';
import { assessExposure, getQuestionsForScanner } from '../src/utils/exposureAssessment.js';

assert.equal(getQuestionsForScanner('message').length, 4);
assert.equal(getQuestionsForScanner('url').length, 4);
assert.equal(getQuestionsForScanner('screenshot').length, 4);

const noInteraction = assessExposure({
  scannerType: 'message',
  result: { level: 'High', warnings: [] },
  answers: { clicked_link: 'no', replied: 'no', shared_info: 'no', paid: 'no' },
});
assert.equal(noInteraction.exposureLevel, 'None Reported');
assert.equal(noInteraction.showEmergencyLink, false);

const otpShared = assessExposure({
  scannerType: 'message',
  result: { level: 'Critical', warnings: [{ label: 'Asks you to share an OTP' }] },
  answers: { shared_info: 'yes' },
});
assert.equal(otpShared.exposureLevel, 'Direct Exposure');
assert.equal(otpShared.showEmergencyLink, true);
assert.ok(otpShared.immediateActions.some((a) => a.includes('password, PIN, or mPIN')));

const moneyPaid = assessExposure({
  scannerType: 'screenshot',
  result: { level: 'High', warnings: [] },
  answers: { transferred_money: 'yes' },
});
assert.equal(moneyPaid.exposureLevel, 'Direct Exposure');
assert.ok(moneyPaid.immediateActions.some((a) => a.includes('1930')));

const linkOnly = assessExposure({
  scannerType: 'url',
  result: { level: 'Medium', warnings: [] },
  answers: { opened_site: 'yes', entered_creds: 'no' },
});
assert.equal(linkOnly.exposureLevel, 'Possible Exposure');
assert.equal(linkOnly.showEmergencyLink, false);

console.log('PASS  Exposure assessment logic (all 4 scenarios)');
