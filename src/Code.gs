/**
 * Valeo Employee Login — server-side entry point and helpers.
 *
 * AUTH MODEL: Google Workspace SSO.
 *   The web app is deployed domain-restricted (see appsscript.json:
 *   webapp.access = DOMAIN, executeAs = USER_ACCESSING), so Google
 *   authenticates the visitor BEFORE any code here runs. We then read the
 *   visitor's identity on the server and verify Valeo-domain membership.
 *
 * All editable settings (logo, domain, branding) live in Config.gs.
 */

/**
 * Web app entry point. Serves the single-page UI.
 *
 * Identity is resolved here, on the server, and handed to the page as a
 * "boot" object. The client decides which view to show (login / dashboard /
 * access-denied) from that object, but it can never spoof who the user is —
 * the email comes from the Google session, not from the browser.
 */
function doGet() {
  var user = getCurrentUser_();

  var boot = {
    user: user,                  // { email, name, domain, allowed }
    logoSrc: getLogoSrc(),       // data: URI, or URL, or '' (-> wordmark fallback)
    config: {
      appTitle: APP_TITLE,
      supportContact: SUPPORT_CONTACT,
      brandColor: BRAND_COLOR,
      logoutUrl: getLogoutUrl()
    }
  };

  var template = HtmlService.createTemplateFromFile('index');
  // Escape "<" so a stray "</script>" inside any value can't break out of
  // the inline <script> boot block. (base64/email/name never contain it,
  // but this keeps it safe regardless.)
  template.boot = JSON.stringify(boot).replace(/</g, '\\u003c');

  return template.evaluate()
    .setTitle(APP_TITLE)
    .addMetaTag('viewport', 'width=device-width, initial-scale=1');
}

/**
 * Resolve the signed-in employee from the Google session (trusted).
 * Returns a blank email for visitors outside the Valeo domain — that is
 * expected, and such users are routed to the access-denied view.
 *
 * @return {{email:string, name:string, domain:string, allowed:boolean}}
 */
function getCurrentUser_() {
  var email = Session.getActiveUser().getEmail();
  if (!email) {
    email = Session.getEffectiveUser().getEmail(); // defensive fallback
  }

  var domain = email ? email.split('@')[1].toLowerCase() : '';
  var allowedDomains = ALLOWED_DOMAINS.map(function (d) { return String(d).toLowerCase(); });
  var allowed = !!email && allowedDomains.indexOf(domain) !== -1;

  return {
    email: email || '',
    name: deriveName_(email),
    domain: domain,
    allowed: allowed
  };
}

/**
 * Turn an email local-part into a friendly display name.
 * "ada.lovelace" / "ada_lovelace" -> "Ada Lovelace".
 */
function deriveName_(email) {
  if (!email) return '';
  return email.split('@')[0]
    .replace(/[._\-]+/g, ' ')
    .replace(/\b\w/g, function (c) { return c.toUpperCase(); })
    .trim();
}

/**
 * Include the raw contents of another file (CSS / JS / static markup)
 * into a template via <?!= include('name'); ?>.
 */
function include(filename) {
  return HtmlService.createHtmlOutputFromFile(filename).getContent();
}

/**
 * Resolve the logo to a value usable directly as an <img src>.
 *   Method A: base64-inline the Drive file (set LOGO_DRIVE_FILE_ID in Config.gs).
 *   Method B: a direct image URL (set LOGO_URL in Config.gs).
 * Returns '' when neither is configured, so the UI shows a text wordmark.
 */
function getLogoSrc() {
  try {
    if (LOGO_DRIVE_FILE_ID) {
      var blob = DriveApp.getFileById(LOGO_DRIVE_FILE_ID).getBlob();
      return 'data:' + blob.getContentType() + ';base64,' +
        Utilities.base64Encode(blob.getBytes());
    }
  } catch (err) {
    // File missing or not shared with the viewer — fall back below.
  }
  return LOGO_URL || '';
}

/**
 * Full Google account logout URL.
 *
 * NOTE: a web app cannot end the user's Google session by itself, and
 * reopening the app re-authenticates silently via SSO. This link logs the
 * user out of ALL Google services, so the UI offers it only as a secondary
 * option on the "signed out" screen.
 */
function getLogoutUrl() {
  return 'https://accounts.google.com/Logout';
}
