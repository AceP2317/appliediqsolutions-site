// What went wrong opening a meeting room, and the words each screen says.
//
// A screen names a cause only when this function has read that cause from what
// actually happened. Until 2026-11-29 a malformed code was told "This meeting
// link has expired", which nothing had checked, and a room that did not exist
// was told the video service could not be reached, which was false.
//
// Pure, with no React in it, so scripts/check-meet.mjs runs the same function
// the page runs.

// Mirrors ROOM_RE in worker/index.js. Checked here too so a bad link shows a
// sentence instead of a network round trip; the Worker stays authoritative.
export const ROOM_RE = /^[a-z0-9-]{3,64}$/;

/* The video service's fatal error types, from the DailyFatalErrorType list in
   @daily-co/daily-js's index.d.ts, that mean no room answers this address.
   Measured 2026-11-29 on the live site: a missing room rejects join() with
   { action: 'error', error: { type: 'no-room' } }. 'exp-room' is the declared
   type for a room past its expiry. It was not measured, because measuring it
   means making a room, and it is the case the closed screen's words describe. */
const CLOSED_TYPES = new Set(['no-room', 'exp-room']);

export const NOTICES = Object.freeze({
  incomplete: {
    title: 'This meeting link is incomplete',
    body: 'Part of the link is missing or changed, which usually happens when it is copied by hand. Open it straight from my email, or ask me for a new one.',
  },
  closed: {
    title: 'This meeting room is closed',
    body: 'Meeting links stop working after two weeks, so an old one sitting in an inbox cannot be reused by anyone else. If yours is newer than that, one character in it may be wrong.',
  },
  failed: {
    title: 'I could not open the room',
    body: 'Something went wrong reaching the video service. If you have a moment, the fastest fix is usually a fresh link.',
  },
});

/** 'incomplete', 'closed' or 'failed', from the room code read off the link and what joining threw. */
export function meetCause({ room, error } = {}) {
  if (!ROOM_RE.test(String(room ?? ''))) return 'incomplete';
  const type = error && typeof error === 'object' && error.error && typeof error.error === 'object' ? error.error.type : null;
  return CLOSED_TYPES.has(type) ? 'closed' : 'failed';
}
