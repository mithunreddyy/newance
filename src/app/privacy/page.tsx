import Link from 'next/link';
import { booking } from '@/data/booking';
import { preview } from '@/data/site';
import { canSend, privacy } from '@/data/studio';
import { StudioNotes } from '../Paper';

export const metadata = { title: 'Privacy', description: 'Where your pictures, notes and choices go.', ...preview('home', 'Newance', '/privacy') };

export default function Privacy() {
  return <StudioNotes title="Privacy">
    <h2>In this tab</h2>
    <p>The studio keeps choices and notes in your browser. Your drawing and the picture you mark on Your page stay here. A printed folder or a PDF can include them. Check the folder before sharing it.</p>
    <p>If you save a draft or shop version on this device, its text or settings stay in local storage until you replace or delete them. Anyone with access to this browser can restore them.</p>
    <h2>In a link</h2>
    <p>A brief link holds your words after the # in the address. Anyone with the link can read them. Keep private details out of links, which can also appear in clipboard and browser history.</p>
    {canSend && <><h2>In an enquiry</h2><p>When you press Send enquiry, the details you reviewed and any file you chose go to our server and through Resend to our inbox. We use them to reply about your project. We also request an email receipt for you.</p></>}
    {booking && <><h2>Booking a call</h2><p>Our <a href={booking} rel="noreferrer">booking provider</a> handles appointment details under its own privacy terms. Choosing a time from a brief copies your words. You decide what to paste.</p></>}
    {process.env.CAL_WEBHOOK_SECRET && process.env.NEXT_PUBLIC_METRICS === '1' && <p>Cal.com sends appointment details to our server to count confirmed calls. We log only the event name, including cancellations and time changes.</p>}
    {process.env.STUDIO_DB && <p>We keep a reference, email queue status, project stage and follow-up date on the studio desk. We use temporary request counts to limit repeated submissions.</p>}
    <h2>Site visits</h2>
    <p>Your browser sends page requests to our host, which may keep access logs.</p>
    {process.env.NEXT_PUBLIC_METRICS === '1' && <p>We count page visits, actions and errors in server logs. These events carry no form answers, pictures, link fragments or visitor IDs.</p>}
    {privacy && <p>{privacy}</p>}
    <p><Link href="/contact">Contact Newance</Link></p>
  </StudioNotes>;
}
