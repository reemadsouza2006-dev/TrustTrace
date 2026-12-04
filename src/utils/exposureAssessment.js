const QUESTIONS = {
  message: [
    { id: 'clicked_link', text: 'Did you click any link in this message?' },
    { id: 'replied', text: 'Did you reply to the sender or call any number in it?' },
    { id: 'shared_info', text: 'Did you share any OTP, password, or personal/banking information?' },
    { id: 'paid', text: 'Did you make a payment or approve a UPI request?' },
  ],
  url: [
    { id: 'opened_site', text: 'Did you open this website?' },
    { id: 'entered_creds', text: 'Did you enter an OTP, password, or login details on it?' },
    { id: 'shared_bank', text: 'Did you share any card, UPI, or banking details?' },
    { id: 'downloaded', text: 'Did you download or install any file from this website?' },
  ],
  screenshot: [
    { id: 'scanned_qr', text: 'Did you scan a QR code shown in the screenshot?' },
    { id: 'followed_pay', text: 'Did you follow any payment instructions or approve a request?' },
    { id: 'installed_app', text: 'Did you download or install any application mentioned?' },
    { id: 'transferred_money', text: 'Did you transfer money or share any OTP/banking details?' },
  ],
};

export function getQuestionsForScanner(scannerType = 'message') {
  return QUESTIONS[scannerType] || QUESTIONS.message;
}

export function assessExposure({ scannerType = 'message', result, answers = {} }) {
  const questions = getQuestionsForScanner(scannerType);
  const yesIds = new Set(questions.filter((q) => answers[q.id] === 'yes').map((q) => q.id));
  const unsureCount = questions.filter((q) => answers[q.id] === 'not_sure').length;

  const paid = yesIds.has('paid') || yesIds.has('followed_pay') || yesIds.has('transferred_money') || yesIds.has('scanned_qr');
  const creds = yesIds.has('shared_info') || yesIds.has('entered_creds') || yesIds.has('shared_bank');
  const app = yesIds.has('downloaded') || yesIds.has('installed_app');
  const clicked = yesIds.has('clicked_link') || yesIds.has('opened_site') || yesIds.has('replied');

  const immediateActions = [];
  const immediateActionKeys = [];
  const nextSteps = [];
  const nextStepKeys = [];

  if (paid) {
    immediateActions.push('Contact your bank immediately using its official helpline or app with the transaction reference (UTR).');
    immediateActions.push('Call the Indian Cybercrime Helpline 1930 as soon as possible and file a report at cybercrime.gov.in.');
    immediateActionKeys.push('exposure.act.paid1', 'exposure.act.paid2');
  }
  if (creds) {
    immediateActions.push('Change the affected account password, PIN, or mPIN immediately from a clean, trusted device.');
    immediateActions.push('If banking or UPI details were shared, contact your bank immediately to freeze or secure your account.');
    immediateActionKeys.push('exposure.act.creds1', 'exposure.act.creds2');
  }
  if (app) {
    immediateActions.push('Disconnect from sensitive accounts, turn off mobile data/Wi-Fi temporarily, and uninstall the unknown app.');
    immediateActions.push('Seek trusted device-security assistance if the app cannot be removed or requested device-admin permissions.');
    immediateActionKeys.push('exposure.act.app1', 'exposure.act.app2');
  }
  if (clicked && !paid && !creds && !app) {
    immediateActions.push('Close the page or chat immediately and do not enter any personal, login, or payment details.');
    immediateActionKeys.push('exposure.act.click1');
    nextSteps.push('Clear browser cache/cookies and watch your SMS/email alerts for any unexpected login notices.');
    nextStepKeys.push('exposure.next.click1');
  }

  if (yesIds.size === 0 && unsureCount === 0) {
    return {
      exposureLevel: 'None Reported',
      summaryKey: 'exposure.sum.none',
      summary: 'You reported no interaction with the suspicious content. Your reported exposure is low.',
      immediateActionKeys: ['exposure.act.none1'],
      immediateActions: ['Do not reply, click links, install apps, or send money.'],
      nextStepKeys: ['exposure.next.none1'],
      nextSteps: ['Block or ignore the sender and verify any genuine request only through official channels.'],
      showEmergencyLink: false,
    };
  }

  if (yesIds.size === 0 && unsureCount > 0) {
    return {
      exposureLevel: 'Uncertain',
      summaryKey: 'exposure.sum.uncertain',
      summaryVars: { count: unsureCount },
      summary: `You marked ${unsureCount} question(s) as "Not sure". Treat any possible interaction cautiously.`,
      immediateActionKeys: ['exposure.act.uncertain1'],
      immediateActions: ['Check your recent bank/UPI statements and SMS alerts for unfamiliar activity.'],
      nextStepKeys: ['exposure.next.uncertain1'],
      nextSteps: ['If you notice any unauthorised activity, contact your bank and call 1930 immediately.'],
      showEmergencyLink: true,
    };
  }

  if (!nextSteps.length) {
    nextSteps.push('Save screenshots, sender details, and transaction IDs as evidence.');
    nextStepKeys.push('exposure.next.save');
  }
  if (result?.warnings?.length) {
    nextSteps.push(`Keep in mind the scan also flagged: ${result.warnings.slice(0, 2).map((w) => w.label.toLowerCase()).join('; ')}.`);
  }

  const direct = paid || creds || app;
  return {
    exposureLevel: direct ? 'Direct Exposure' : 'Possible Exposure',
    summaryKey: direct ? 'exposure.sum.direct' : 'exposure.sum.possible',
    summary: direct
      ? 'Based on your answers, you may have directly exposed credentials, your device, or funds. Act promptly.'
      : 'You interacted with the link or sender without reporting credential or payment loss. Take proportionate precautions.',
    immediateActionKeys,
    immediateActions,
    nextStepKeys,
    nextSteps,
    showEmergencyLink: direct,
  };
}
