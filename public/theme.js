/* Pre-paint theme: saved choice wins, else OS preference. External only,
   live CSP is script-src 'self' https://auth.productbyronee.me, no unsafe-inline.
   Reads the existing AgentDesk storage key so saved choices keep working. */
try {
  var saved = null;
  try { saved = JSON.parse(localStorage.getItem('agentdesk:theme')); } catch (e) { saved = null; }
  var theme = (saved === 'light' || saved === 'dark')
    ? saved
    : (matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light');
  document.documentElement.dataset.theme = theme;
} catch (e) {
  document.documentElement.dataset.theme = 'light';
}
