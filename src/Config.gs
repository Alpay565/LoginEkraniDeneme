/* =====================================================================
 *  VALEO EMPLOYEE LOGIN — CONFIGURATION
 *  ---------------------------------------------------------------------
 *  This is the ONLY file you normally need to edit.
 *
 *  >>>>>>>>>>>>>>>>>>>>>>  PASTE THE VALEO LOGO HERE  <<<<<<<<<<<<<<<<<<<<
 *
 *  Pick ONE of the two methods below.
 *
 *  ── METHOD A (RECOMMENDED — most reliable) ───────────────────────────
 *    Paste the Google Drive FILE ID into LOGO_DRIVE_FILE_ID.
 *      1. Upload the logo to Google Drive.
 *      2. Right-click the file → Share → "Anyone in Valeo with the link →
 *         Viewer" (or "Anyone with the link → Viewer").
 *      3. Open the share link. It looks like:
 *           https://drive.google.com/file/d/THE_FILE_ID_IS_HERE/view
 *         Copy the part between /d/ and /view and paste it below.
 *    NOTE: Method A reads the file via DriveApp, so it needs the
 *          "drive.readonly" scope that is already in appsscript.json.
 *
 *  ── METHOD B (no Drive scope needed) ─────────────────────────────────
 *    Leave LOGO_DRIVE_FILE_ID empty and paste a full image URL into
 *    LOGO_URL instead, for example:
 *           https://lh3.googleusercontent.com/d/THE_FILE_ID
 *    The file must still be shared so Valeo users can view it. If you use
 *    Method B only, you may remove "drive.readonly" from appsscript.json.
 *
 *  If BOTH are empty, the screen shows a "VALEO" text wordmark instead.
 * ===================================================================== */

/** METHOD A: paste your Google Drive FILE ID between the quotes. */
var LOGO_DRIVE_FILE_ID = '19SWUei7Rio5AbOEFv682ObI4kJugYGMU/view?usp=sharing';

/** METHOD B: OR paste a full image URL between the quotes. */
var LOGO_URL = '';


/* ---------------------------------------------------------------------
 *  ACCESS CONTROL
 *  Only e-mail addresses on these domains are allowed in. The web app is
 *  already restricted to your Google Workspace domain at deploy time;
 *  this list is enforced again in code as a second layer of defense.
 *  Replace with the real Valeo domain(s) — add more if needed.
 * ------------------------------------------------------------------- */
var ALLOWED_DOMAINS = ['valeo.com'];


/* ---------------------------------------------------------------------
 *  BRANDING / TEXT
 * ------------------------------------------------------------------- */
var APP_TITLE       = 'Valeo Employee Portal';
var SUPPORT_CONTACT = 'it-support@valeo.com';   // shown on the access-denied screen
var BRAND_COLOR     = '#00A651';                // Valeo green — adjust to brand guide
