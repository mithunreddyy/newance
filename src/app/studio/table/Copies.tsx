'use client';
import { useState } from 'react';
import { readProject } from './project';
import { changeJob, useStudio } from './session';
import css from './table.module.css';

export function Copies() {
  const { job } = useStudio();
  const [status, say] = useState('');
  function copy(slot: string, action: string) {
    const key = 'newance.shop.' + slot;
    try {
      if (action === 'Save') {
        localStorage.setItem(key, JSON.stringify(job)); say('Saved ' + job.name + ' in ' + slot + '.');
      } else if (action === 'Restore') {
        const saved = readProject(localStorage.getItem(key) || '');
        if (!saved) return say('No readable copy in ' + slot + '.');
        changeJob(saved); say('Restored ' + saved.name + ' from ' + slot + '.');
      } else {
        localStorage.removeItem(key); say('Cleared ' + slot + '.');
      }
    } catch { say('This browser has blocked local storage. Save the whole sheet instead.'); }
  }
  return <details className={css.copies}>
    <summary>Keep two versions on this device</summary>
    <p>Saving replaces that version. Anyone using this browser can open the shop settings. Your drawing and pictures stay in the tab.</p>
    {['A','B'].map(slot => <div className={css.bar} key={slot}>{['Save','Restore','Delete'].map(action =>
      <button key={action} className="btn" onClick={() => copy(slot,action)}>{action} {slot}</button>)}</div>)}
    <p role="status">{status}</p>
  </details>;
}
