'use client';
import Link from 'next/link';
import { createPortal } from 'react-dom';
import { useEffect, useLayoutEffect, useRef, useState, type FormEvent } from 'react';
import { booking } from '@/data/booking';
import { Book } from '@/components/Book';
import { limits, emailPattern } from '@/data/contact';
import css from './Enquiry.module.css';

const fields = { name: 'Name', email: 'Email', company: 'Company', budget: 'Budget and currency', timing: 'When you need it', zone: 'Time zone', message: 'Project notes' };

export function Enquiry({ brief, label }: { brief?: () => string; label?: string }) {
  const dialog = useRef<HTMLDialogElement>(null);
  const form = useRef<HTMLFormElement>(null);
  const [review, setReview] = useState<FormData>();
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const [sent, setSent] = useState<{ receipt: boolean; ref: string }>();
  const [mounted, setMounted] = useState(false);
  const source = useRef('');
  useEffect(() => { setMounted(true); }, []);

  useLayoutEffect(() => {
    if (dialog.current?.open) dialog.current.querySelector('h2')?.focus();
  }, [review, sent]);
  function open() {
    const text = brief?.();
    if (brief && !text) return;
    if (sent) form.current!.reset();
    if (text && (sent || source.current !== text)) (form.current!.elements.namedItem('message') as HTMLTextAreaElement).value = text;
    source.current = text || '';
    setReview(undefined); setSent(undefined); setError('');
    dialog.current!.showModal();
    dialog.current!.querySelector('h2')?.focus();
  }
  function check(e: FormEvent<HTMLFormElement>) {
    e.preventDefault(); e.stopPropagation();
    const data = new FormData(e.currentTarget);
    const file = data.get('attachment') as File;
    if (!['name', 'message'].every(key => String(data.get(key)).trim())) return setError('Write your name and a line about the project.');
    if (!emailPattern.test(String(data.get('email')))) return setError('Check your email address.');
    if (String(data.get('message')).length > limits.message) return setError('Shorten your notes to 12,000 characters.');
    if (file.size > 2000000 || (file.name && (!file.size || !['image/png', 'image/jpeg'].includes(file.type)))) return setError('Choose a PNG or JPEG up to 2 MB.');
    setReview(data); setError('');
  }
  async function send() {
    if (!review || busy) return;
    setBusy(true); setError('');
    review.set('approved', 'yes');
    try {
      const response = await fetch('/api/enquiries', { method: 'POST', body: review, signal: AbortSignal.timeout(30000) });
      if (response.ok) {
        setSent(await response.json());
        setReview(undefined); form.current!.reset();
      } else if (response.status === 429) setError('Please wait ten minutes before trying again.');
      else if (response.status === 400) setError('Check your email, notes and image, then try again.');
      else throw new Error();
    } catch { setError('We couldn’t confirm sending. Your details are still here. Try again or save your brief.'); }
    finally { setBusy(false); }
  }
  const file = review?.get('attachment') as File | undefined;
  return <>
    <button className="btn" type="button" disabled={!mounted} onClick={open}>{label ?? (brief ? 'Review for email' : 'Write an enquiry')}</button>
    {mounted && createPortal(<dialog onChange={e => e.stopPropagation()} onClick={e => e.stopPropagation()} ref={dialog} className={css.dialog} aria-labelledby="enquiry-title" onCancel={e => { if (busy) e.preventDefault(); }}>
      <div className={css.body}>
        <h2 tabIndex={-1} id="enquiry-title">{sent ? 'Enquiry queued' : review ? 'Check your enquiry' : 'Your enquiry'}</h2>
        <form ref={form} hidden={!!review || !!sent} className={css.fields} onSubmit={check} method="post" action="/api/enquiries">
          <input hidden name="website" autoComplete="off" />
          {Object.entries(fields).map(([key, label]) => {
            const required = ['name', 'email', 'message'].includes(key);
            return <label key={key}>{label}{!required && ' (optional)'}
              {key === 'message' ? <textarea rows={6} required name={key} maxLength={limits.message} /> :
                <input name={key} type={key === 'email' ? 'email' : 'text'} required={required} maxLength={limits[key as keyof typeof limits]} />}
            </label>;
          })}
          <label>Reference image (optional, PNG or JPEG up to 2 MB)<input name="attachment" type="file" accept="image/png,image/jpeg" /></label>
          <p>Only attach a file you have permission to share. Studio artwork stays in this tab.</p>
          <div><button className="btn decide">Review enquiry</button></div>
        </form>
        {review && <>
          {Object.entries(fields).map(([key, label]) => review.get(key) ? <p key={key}><b>{label}</b><br />{String(review.get(key))}</p> : null)}
          {file?.size ? <p>Attachment · {file.name}</p> : null}
          <p>Send these details to Newance by email and request a receipt. <Link target="_blank" href="/privacy">Privacy</Link></p>
          <div className={css.actions}>
            <button type="button" className="btn decide" disabled={busy} onClick={send}>Send enquiry</button>
            <button type="button" className="btn" disabled={busy} onClick={() => { setReview(undefined); setError(''); }}>Edit details</button>
          </div>
        </>}
        <p role="status">{busy ? 'Sending…' : sent ? 'Reference ' + sent.ref + (sent.receipt ? '. A receipt is on its way.' : '. We couldn’t confirm your receipt email.') : error}</p>
        <div className={css.actions}><button className="btn" type="button" disabled={busy} onClick={() => dialog.current?.close()}>Close</button>{sent && booking && <Book />}</div>
      </div>
    </dialog>, document.body)}
  </>;
}
