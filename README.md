# Valeo Employee Login (Google Apps Script)

A branded **employee login screen + dashboard** for Valeo, built as a
[Google Apps Script](https://developers.google.com/apps-script) web app.

- **Authentication:** Google Workspace **SSO** — the web app is restricted to
  Valeo's Google domain, so Google signs the employee in; we then read their
  identity on the server and verify Valeo-domain membership.
- **Bilingual:** Turkish / English with an in-page TR/EN toggle (default Turkish).
- **Flow:** branded login screen → click **Giriş Yap / Sign In** → dashboard that
  greets the employee by name → **Çıkış / Sign Out**.
- Non-Valeo accounts get a branded **Access Denied** screen.

> **No password field.** With SSO, Google handles credential entry on its own
> sign-in page (shown *before* this app). This app never sees or stores a password.

---

## ⭐ Where to add the Valeo logo

Open **`src/Config.gs`** — the logo is the first thing in the file. Pick **one** method:

**Method A (recommended, most reliable):** paste the Drive **file ID**.

```javascript
var LOGO_DRIVE_FILE_ID = 'PASTE_FILE_ID_HERE';
```

Get the file ID from your Drive share link:

```
https://drive.google.com/file/d/THE_FILE_ID_IS_HERE/view
                                 └──────── copy this ────────┘
```

Share the file so Valeo users can view it (**Share → Anyone in Valeo with the link
→ Viewer**, or **Anyone with the link → Viewer**). Method A reads the file via
`DriveApp`, which needs the `drive.readonly` scope already listed in
`src/appsscript.json`.

**Method B (no Drive scope):** leave `LOGO_DRIVE_FILE_ID` empty and set a direct
image URL instead:

```javascript
var LOGO_URL = 'https://lh3.googleusercontent.com/d/THE_FILE_ID';
```

If both are empty, the screen falls back to a **"VALEO"** text wordmark.

While you're in `Config.gs`, also set the real Valeo domain(s) and branding:

```javascript
var ALLOWED_DOMAINS = ['valeo.com'];   // the real Valeo Workspace domain(s)
var APP_TITLE       = 'Valeo Employee Portal';
var SUPPORT_CONTACT = 'it-support@valeo.com';
var BRAND_COLOR     = '#00A651';       // Valeo green
```

---

## Project structure

```
LoginEkraniDeneme/
├── .clasp.json          # clasp config: scriptId + "rootDir": "src"
├── .claspignore         # restricts what clasp pushes to Apps Script
├── .gitignore           # ignores .clasprc.json (OAuth creds), node_modules, etc.
├── README.md
└── src/                 # = clasp rootDir; everything here is pushed to GAS
    ├── appsscript.json  # manifest: domain-restricted web app + scopes
    ├── Code.gs          # doGet routing, identity, domain check, logo, logout
    ├── Config.gs        # ⭐ logo + domain + branding (the file you edit)
    ├── index.html       # page template; pulls in the partials below
    ├── login.html       # login/landing view + access-denied view
    ├── dashboard.html   # welcome view + signed-out view
    ├── i18n.html        # TR/EN strings + language helpers
    ├── styles.html      # brand CSS
    └── script.html      # client logic (routing, logo, language, buttons)
```

---

## Deploy it (run in your own Google account)

Uses [`clasp`](https://github.com/google/clasp), Google's CLI for Apps Script.
Command names differ slightly between clasp **v3** (current) and **v2** — check
with `clasp --version`.

1. **Install clasp** (Node 18+):
   ```bash
   npm install -g @google/clasp
   ```
2. **Enable the Apps Script API** once at
   <https://script.google.com/home/usersettings> (toggle it on).
3. **Log in:**
   ```bash
   clasp login
   ```
   (writes `~/.clasprc.json` — never commit it; it's gitignored).
4. **Create the script project** bound to `src/`:
   ```bash
   # clasp v3
   clasp create-script --type webapp --title "Valeo Employee Login" --rootDir src
   # clasp v2
   clasp create        --type webapp --title "Valeo Employee Login" --rootDir src
   ```
   Copy the generated **scriptId** into `.clasp.json` (replacing the placeholder).
   If clasp regenerates `appsscript.json`, keep the one in this repo.
5. **Push the code:**
   ```bash
   clasp push
   ```
6. **Deploy as a web app:**
   ```bash
   # clasp v3
   clasp create-deployment --description "v1"
   # clasp v2
   clasp deploy --description "v1"
   ```
   Access (`DOMAIN`) and "execute as the user accessing" come from the manifest, so
   no manual change is needed. (If you deploy from the editor UI instead:
   **Deploy → New deployment → Web app → Execute as: User accessing the web app,
   Who has access: Valeo domain**.)
7. **Open the `…/exec` URL** (the stable one — not `…/dev`) and approve the
   one-time Google authorization prompt on first run.
8. **Add the logo** (`Config.gs`) and make sure the Drive file is shared.

Re-deploy after changes with `clasp push`, then a new deployment version (or update
the existing deployment to keep the same URL).

---

## How it works (quick tour)

- `src/appsscript.json` sets `webapp.access = DOMAIN` and
  `executeAs = USER_ACCESSING`. That combination restricts access to Valeo **and**
  makes `Session.getActiveUser().getEmail()` return the visitor's real email.
- `doGet()` (in `Code.gs`) resolves the user **on the server**, builds a `boot`
  object (`user`, `logoSrc`, `config`), and renders `index.html`. The browser never
  supplies the identity, so it can't be spoofed.
- `script.html` reads `window.VALEO_BOOT`, shows the right view
  (login / dashboard / access-denied), fills in the name/email, applies the logo and
  brand color, and wires the buttons and the TR/EN toggle.

## Security notes

- Domain allow-list is enforced **in code** (`ALLOWED_DOMAINS`) on top of Google's
  `DOMAIN` restriction — defense in depth.
- Identity is read server-side via `Session.getActiveUser()`; client input is never
  trusted for who the user is.
- Scopes are kept minimal (`userinfo.email`, plus `drive.readonly` only for the
  base64 logo method — remove it if you use a logo URL instead).
- `.clasprc.json` holds OAuth tokens and is gitignored.

## Good to know

- **Google's own sign-in page appears first**, before this branded screen — it
  can't be skipped or rebranded.
- **"Sign Out" can't end the Google session** from inside the app; the signed-out
  screen offers an optional link to log out of Google entirely
  (`accounts.google.com/Logout`). Reopening the app re-authenticates silently.
- **A broken logo is almost always a Drive sharing issue.** Method A (base64)
  avoids hotlink problems; either way, an `onerror` fallback shows the "VALEO"
  wordmark instead of a broken image.
