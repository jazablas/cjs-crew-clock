/* Crash and error reporting (Sentry, project cjs-crew-clock).
   Sends only the error, the page, the browser and the app version — never names, PINs, timesheets or form contents.
   The DSN is a public, send-only address; it can't read anything from Sentry. */
(function () {
  var live = /(^|\.)cjwtbk\.com$/.test(location.hostname), test = false;
  try { test = window['local' + 'Storage'].getItem('cjcc-sentry-test') === '1'; } catch (x) {}
  if (!window.Sentry || !(live || test)) return; // only report from the live site (or an explicit test)
  var PII = /(pin|pass|token|key|email|phone|name|ssn|dob|address)=([^&#]*)/gi;
  function scrub(s) { return typeof s === 'string' ? s.replace(PII, '$1=[removed]') : s; }
  Sentry.init({
    dsn: 'https://3add13248c18f0c8a081983b34a11514@o4512610253144064.ingest.us.sentry.io/4512610281717760',
    release: 'cjs-crew-clock@2026-12-16',
    environment: live ? 'production' : 'test',
    sendDefaultPii: false,
    tracesSampleRate: 0,
    maxBreadcrumbs: 30,
    beforeBreadcrumb: function (b) {
      if (b.category === 'ui.input' || b.category === 'console') return null; // no typed text or console logs
      if (b.data && b.data.url) b.data.url = scrub(b.data.url);
      return b;
    },
    beforeSend: function (e) {
      if (e.request) { e.request.url = scrub(e.request.url); delete e.request.cookies; delete e.request.data; if (e.request.query_string) e.request.query_string = '[removed]'; }
      delete e.user;
      e.tags = e.tags || {}; e.tags.role = window.__CC_ROLE__ || 'public';
      if (e.message) e.message = scrub(e.message);
      return e;
    }
  });
})();
