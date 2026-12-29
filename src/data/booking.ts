/** The owner's booking page. While this is empty, the brief is saved as a file and the site never mentions a calendar. */
export const booking: string = process.env.NEXT_PUBLIC_BOOKING_URL?.trim() || '';
if (booking) {
  const url = new URL(booking);
  if (url.protocol !== 'https:' || url.username || url.password) throw new Error('NEXT_PUBLIC_BOOKING_URL must be a public HTTPS address.');
}
