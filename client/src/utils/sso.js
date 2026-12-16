// Read once, when the app starts. The Lok CRM opens this site as  <site>/#sso=<pass>&board=2
// (the part after # is never sent to any server). #board=2 opens Price Board 2 straight away.
const h = new URLSearchParams((window.location.hash || '').replace(/^#/, ''));
export const SSO_PASS = h.get('sso') || '';
export const OPEN_BOARD = h.get('board') || '';
