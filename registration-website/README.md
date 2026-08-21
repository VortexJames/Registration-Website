# 🎟️ Event Registration & QR Check-In Template

A production-ready, white-label **Next.js** event registration website with Google Sheets as the database, Google Apps Script as the serverless backend, and a built-in **QR code check-in scanner** for staff.

Everything event-specific (name, date, venue, colours, schedule) lives in one config file. Swap it out and you have a completely new event.

---

## ✨ Features

- **Registration form** with floating-label inputs, live validation, and instant QR code delivery via email
- **Staff Check-In Portal** — Google OAuth-protected QR scanner with camera and image-upload fallback
- **Google Sheets backend** — self-initialising; creates `Attendees` and `Staff` tabs automatically
- **White-label config** — one file (`config/event.config.ts`) controls all content and branding
- **Zero hardcoded secrets** — all sensitive values live in `.env.local`
- Glassmorphism UI, micro-animations, dark mode, fully responsive

---

## 🚀 Quickstart (3 Steps)

### Step 1 — Set up the Google Sheet & Deploy the Apps Script

1. Create a **new Google Sheet** — this is your event database.
2. In the sheet, open **Extensions → Apps Script**.
3. Delete all existing code, then paste the entire contents of [`apps-script/Code.gs`](apps-script/Code.gs).
4. Click **Deploy → New deployment**:
   - **Type:** Web App
   - **Execute as:** Me
   - **Who has access:** Anyone
5. Click **Deploy** and copy the **Web App URL** — you'll need it in Step 2.
6. *(Optional)* Visit the Web App URL in your browser once to trigger `doGet()` and auto-create the `Attendees` and `Staff` sheets with styled headers.
7. In the **Staff** sheet, add a row for each authorized check-in staff member:

   | Staff Email | Staff Name | Role |
   |---|---|---|
   | alice@yourorg.com | Alice Smith | Scanner |

---

### Step 2 — Configure Your Environment & Event Details

**a) Create `.env.local`** in the project root by copying the example:

```bash
cp .env.example .env.local
```

Then fill in your real values:

```bash
# .env.local
NEXT_PUBLIC_GOOGLE_CLIENT_ID=your-client-id.apps.googleusercontent.com
NEXT_PUBLIC_APPS_SCRIPT_URL=https://script.google.com/macros/s/YOUR_ID/exec
```

> To get your **Google Client ID**: go to [Google Cloud Console](https://console.cloud.google.com/) → APIs & Services → Credentials → Create OAuth 2.0 Client ID (Web application). Add `http://localhost:3000` as an authorized JavaScript origin.

**b) Edit `config/event.config.ts`** to brand the template for your event:

```ts
// config/event.config.ts
export const eventConfig = {
  name:             "Your Event 2026",
  shortName:        "YourEvent2026",
  description:      "Your event tagline here.",
  date:             "Oct 5–7, 2026",
  venue:            "Convention Center Name",
  officialWebsiteUrl: "https://yourevent.com",
  supportEmail:     "support@yourevent.com",
  ticketPrefix:     "TKT",   // ← must match TICKET_PREFIX in Code.gs
  // ... update stats, highlights, schedule, theme colours, etc.
};
```

> ⚠️ **Important:** Keep `ticketPrefix` in `event.config.ts` in sync with `TICKET_PREFIX` in `apps-script/Code.gs`.

---

### Step 3 — Run Locally or Deploy to Vercel

**Local development:**

```bash
npm install
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) — the registration page loads instantly.
The staff portal is at [http://localhost:3000/scanner](http://localhost:3000/scanner).

**Deploy to Vercel:**

1. Push your repo to GitHub.
2. Import it at [vercel.com/new](https://vercel.com/new).
3. Add your environment variables in **Project Settings → Environment Variables**:
   - `NEXT_PUBLIC_GOOGLE_CLIENT_ID`
   - `NEXT_PUBLIC_APPS_SCRIPT_URL`
4. Add your production domain to the **Authorized JavaScript Origins** list in Google Cloud Console.
5. Click **Deploy** — done!

---

## 📁 Project Structure

```
├── config/
│   └── event.config.ts       ← All event content & theme (edit this!)
├── apps-script/
│   └── Code.gs               ← Google Apps Script backend (paste into Apps Script editor)
├── src/
│   ├── app/
│   │   ├── layout.tsx         ← SEO metadata (reads from eventConfig)
│   │   ├── page.tsx           ← Landing page (reads from eventConfig)
│   │   ├── globals.css        ← Design system & animations
│   │   └── scanner/
│   │       ├── page.tsx       ← Staff auth flow
│   │       └── ScannerView.tsx ← QR camera + upload scanner
│   └── components/
│       └── RegistrationCard.tsx ← Registration form
├── .env.example              ← Environment variable template
└── .env.local                ← Your secrets (git-ignored)
```

---

## 🗃️ Google Sheet Schema

**Attendees** tab (auto-created):

| A: Timestamp | B: Ticket ID | C: Name | D: Email | E: Checked In | F: Check-in Time | G: Staff Email |
|---|---|---|---|---|---|---|

**Staff** tab (auto-created):

| A: Staff Email | B: Staff Name | C: Role |
|---|---|---|

---

## 🔑 Environment Variables

| Variable | Required | Description |
|---|---|---|
| `NEXT_PUBLIC_GOOGLE_CLIENT_ID` | ✅ | OAuth 2.0 Client ID for Google Sign-In (staff portal) |
| `NEXT_PUBLIC_APPS_SCRIPT_URL` | ✅ | Deployed Google Apps Script Web App URL |

---

## 🛠 Tech Stack

| Layer | Technology |
|---|---|
| Framework | [Next.js 15](https://nextjs.org) (App Router) |
| Language | TypeScript |
| Styling | Vanilla CSS (globals.css) + Tailwind utilities |
| Auth | [@react-oauth/google](https://github.com/MomenSherif/react-oauth-google) |
| QR Scanning | [html5-qrcode](https://github.com/mebjas/html5-qrcode) |
| Database | Google Sheets via Apps Script |
| Deployment | [Vercel](https://vercel.com) |
