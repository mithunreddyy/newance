/** The owner's booking page. While this is empty, the brief is saved as a file and the site never mentions a calendar. */
export const booking: string = process.env.NEXT_PUBLIC_BOOKING_URL?.trim() || '';
if (booking && new URL(booking).protocol !== 'https:') throw new Error('NEXT_PUBLIC_BOOKING_URL must be an HTTPS address.');
