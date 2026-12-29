'use client';
import { useRef, useState } from 'react';

type Lead = { ref: string; created: string; stage: string; followup: string; delivery: string };

export function Inbox() {
  const key = useRef('');
  const [rows, list] = useState<Lead[]>(), [status, say] = useState(''), [busy, wait] = useState(false);
  async function request(action: string, lead?: Lead) {
    wait(true);
    try {
      const response = await fetch('/api/leads', {method:'POST', cache:'no-store',
        headers: { Authorization: 'Bearer ' + key.current, 'Content-Type':'application/json' },
        body: JSON.stringify({action,ref:lead?.ref,stage:lead?.stage,followup:lead?.followup}) });
      if (!response.ok) throw Error();
      const data: Lead[] = await response.json();
      list(data); say(data.length + ' enquiries. Match each reference to the original email.');
    } catch { say('Couldn’t confirm the request. Check your key and connection.'); }
    finally { wait(false); }
  }
  return <>
    <p role="status">{status}</p>
    {!rows ? <form onSubmit={event => { event.preventDefault(); void request('list'); }}>
      <label>Studio key<input type="password" required autoComplete="off" onChange={e => { key.current = e.target.value; }} /></label>
      <button disabled={busy} className="btn decide">Open desk</button>
    </form> : <>
      <div className="picks">
        <button className="btn" disabled={busy} onClick={() => request('list')}>Refresh</button>
        <button className="btn" disabled={busy} onClick={() => { key.current = ''; list(undefined); say(''); }}>Lock desk</button>
      </div>
      {rows.map(row => <section key={row.ref}>
        <h2>{row.ref}</h2><p>{row.created} UTC · {row.delivery}</p>
        <label>Stage <select disabled={busy} value={row.stage} onChange={e => request('update',{...row,stage:e.target.value})}>
          {['New','Replied','Proposal','Closed'].map(s => <option key={s}>{s}</option>)}
        </select></label>
        <label>Follow up<input type="date" disabled={busy} value={row.followup} onChange={e => request('update',{...row,followup:e.target.value})} /></label>
        <button disabled={busy} className="btn" onClick={() => { if (confirm('Remove this reference from the desk? The email stays in your inbox.')) void request('delete',row); }}>Remove reference</button>
      </section>)}
    </>}
  </>;
}
