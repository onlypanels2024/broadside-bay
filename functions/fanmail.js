// Email to the Broadside Bay inbox when a player sends a fan-page adventure for approval.
// Sends from showfee.app@gmail.com using a Gmail app password kept in the GitHub secret
// GMAIL_APP_PASSWORD (the deploy writes it to functions/.env; it is never in the code).
const TO = 'showfee.app@gmail.com';
const esc = s => String(s == null ? '' : s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));

function buildMail(p, waiting) {
  const pics = Object.keys(p.im || {}).length;
  const more = waiting > 1 ? `${waiting} adventures are waiting in total.` : 'This is the only one waiting.';
  const subject = `Fan page: "${String(p.ti || '').slice(0, 60)}" is waiting for your approval`;
  const text = `Captain ${p.n} sent a new adventure to the Broadside Bay fan page.\n\nTitle: ${p.ti}\nPictures: ${pics}\n\n${p.st}\n\n${more}\nApprove or reject it here (sign in as ${TO}): https://broadsidebay.web.app/fans.html\n\nNothing shows on the fan page until you approve it.`;
  const html = `<div style="font-family:Arial,sans-serif;max-width:560px;color:#1d2a30">
<div style="background:#06161f;color:#f1d897;padding:18px 22px;border-radius:12px 12px 0 0;font:bold 20px Georgia,serif">Broadside Bay · Fan page</div>
<div style="border:1px solid #d8e0e4;border-top:0;padding:22px;border-radius:0 0 12px 12px">
<p style="margin:0 0 12px">Captain <b>${esc(p.n)}</b> sent a new adventure:</p>
${p.th && p.th[0] ? '<img src="cid:th0" alt="" style="width:100%;max-height:300px;object-fit:cover;border-radius:8px;display:block">' : ''}
<h2 style="font:bold 20px Georgia,serif;margin:14px 0 6px">${esc(p.ti)}</h2>
<p style="white-space:pre-wrap;margin:0 0 12px;color:#3b4a52">${esc(p.st)}</p>
<p style="color:#6b7b83;font-size:14px;margin:0 0 18px">${pics} picture${pics === 1 ? '' : 's'} · ${esc(more)}</p>
<a href="https://broadsidebay.web.app/fans.html" style="display:inline-block;background:#d9a441;color:#1d1406;padding:12px 20px;border-radius:8px;text-decoration:none;font-weight:bold">Review it on the fan page</a>
<p style="color:#6b7b83;font-size:13px;margin:16px 0 0">Sign in as ${TO} to see the approval box. Nothing shows on the fan page until you approve it.</p>
</div></div>`;
  const attachments = [];
  if (p.th && p.th[0]) attachments.push({ filename: 'screenshot.jpg', path: p.th[0], cid: 'th0' });
  return { from: `Broadside Bay <${TO}>`, to: TO, subject, text, html, attachments };
}

let transport = null;
async function sendFanMail(db, id, p, logger) {
  const pass = (process.env.GMAIL_APP_PASSWORD || '').replace(/\s+/g, '');
  if (!pass) { logger.warn('fan mail: GMAIL_APP_PASSWORD not set, no email sent', { id }); return false; }
  const waiting = (await db.ref('fan/pending').get()).numChildren();
  if (!transport) transport = require('nodemailer').createTransport({ service: 'gmail', auth: { user: TO, pass } });
  await transport.sendMail(buildMail(p, waiting));
  logger.info('fan mail sent', { id, waiting });
  return true;
}
module.exports = { buildMail, sendFanMail, TO };
