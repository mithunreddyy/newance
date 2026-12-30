// Client navigation shares this module even when the browser blocks session storage.
let pending: {text:string; pricing?:string} | undefined;

export function keepNotes(text: string, pricing?:string) {
  pending = {text,pricing};
  try { sessionStorage.setItem('brief', text); } catch { /* use the tab’s memory */ }
}

export function takeNotes() {
  let notes = pending;
  pending = undefined;
  try {
    notes ??= {text:sessionStorage.getItem('brief') ?? ''};
    sessionStorage.removeItem('brief');
  } catch { /* use the tab’s memory */ }
  return notes ?? {text:''};
}
