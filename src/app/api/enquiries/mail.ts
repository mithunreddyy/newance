import { createHash } from 'node:crypto';
import { limits, emailPattern } from '../../../data/contact.ts';

export async function parse(form: FormData) {
  if (form.get('website') || form.get('approved') !== 'yes') return;
  const lines: string[] = [];
  for (const [key, max] of Object.entries(limits)) {
    const field = form.get(key) ?? '';
    if (typeof field !== 'string') return;
    // Multipart encoding expands textarea line breaks to CRLF.
    const value = key === 'message' ? field.replace(/\r\n/g, '\n') : field;
    if (value.length > max || value.includes('\0')) return;
    if (['name', 'email', 'message'].includes(key) && !value.trim()) return;
    if (key !== 'message' && /[\r\n]/.test(value)) return;
    if (value.trim()) lines.push(key + '\n' + value.trim());
  }
  const email = String(form.get('email')).trim();
  if (!emailPattern.test(email)) return;
  const file = form.get('attachment');
  const attachments = [];
  if (file !== null) {
    if (typeof file === 'string' || file.size > 2_000_000) return;
    if (file.size) {
      const bytes = Buffer.from(await file.arrayBuffer());
      const png = file.type === 'image/png' && bytes.subarray(0, 8).toString('hex') === '89504e470d0a1a0a';
      const jpg = file.type === 'image/jpeg' && bytes.subarray(0, 3).toString('hex') === 'ffd8ff';
      if (!png && !jpg) return;
      attachments.push({ filename: png ? 'reference.png' : 'reference.jpg', content: bytes.toString('base64') });
    }
  }
  const text = lines.join('\n\n');
  const key = createHash('sha256').update(JSON.stringify([email, text, attachments])).digest('hex');
  return { email, text, attachments, key };
}

export async function deliver(lead: NonNullable<Awaited<ReturnType<typeof parse>>>, from: string, to: string) {
  const ref = lead.key.slice(0, 10);
  async function mail(kind: string, fields: object) {
    const response = await fetch('https://api.resend.com/emails', {
      method: 'POST', signal: AbortSignal.timeout(8000),
      headers: { Authorization: 'Bearer ' + process.env.RESEND_API_KEY, 'Content-Type': 'application/json', 'Idempotency-Key': kind + '/' + lead.key },
      body: JSON.stringify({ from, ...fields }),
    });
    return response.ok && !!(await response.json()).id;
  }
  const accepted = await mail('brief', { to, reply_to: lead.email, subject: 'Newance enquiry ' + ref, text: lead.text, attachments: lead.attachments });
  if (!accepted) return;
  const receipt = await mail('receipt', { to: lead.email, subject: 'Your Newance enquiry ' + ref,
    text: 'Thank you for writing to Newance. Your enquiry reference is ' + ref + '. If you didn’t make this enquiry, you can ignore this email.' }).catch(() => false);
  if (process.env.ENQUIRY_REMINDER === '1') {
    const queued = await mail('reminder', { to, scheduled_at: 'in 1 day', subject: 'Check Newance enquiry ' + ref,
      text: 'If enquiry ' + ref + ' is still open, reply to the original message.' }).catch(() => false);
    if (!queued) console.warn('Enquiry reminder unavailable');
  }
  return { receipt, ref };
}
