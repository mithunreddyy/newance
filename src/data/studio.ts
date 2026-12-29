import { emailPattern } from './contact';

export const email = process.env.CONTACT_EMAIL?.trim();
export const inbox = process.env.ENQUIRY_TO?.trim() || email;
export const sender = process.env.ENQUIRY_FROM?.trim();
for (const value of [email, inbox, sender]) {
  if (value && !emailPattern.test(value)) throw new Error('Use plain email addresses in studio settings.');
}
export const canSend = !!(inbox && sender && process.env.RESEND_API_KEY);
export const bio = process.env.STUDIO_BIO?.trim();
export const location = process.env.STUDIO_LOCATION?.trim();
export const socials = (process.env.STUDIO_LINKS || '').split(/\s+/).filter(Boolean).map(value => {
  const url = new URL(value);
  if (url.protocol !== 'https:' || url.username || url.password) throw new Error('Use public HTTPS profile URLs.');
  return url.href;
});
export const workingTerms = process.env.WORKING_TERMS?.trim();
export const privacy = process.env.PRIVACY_NOTICE?.trim();
export const availability = process.env.STUDIO_AVAILABILITY?.trim();
export const portal = process.env.CLIENT_PORTAL_URL?.trim();
if (portal) {
  const url = new URL(portal);
  if (url.protocol !== 'https:' || url.username || url.password || url.search || url.hash) throw Error('Use a public HTTPS client portal login URL without credentials or tokens.');
}
