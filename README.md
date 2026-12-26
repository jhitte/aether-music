# Aether — Premium AI Music Licensing Site

A clean, professional public website for selling licenses to your AI-generated music tracks.

**Production Stack:**
- **Frontend**: Vercel (static site)
- **Media (audio + covers)**: Cloudflare R2 (`aether-music` bucket)

> **Note:** Audio was previously served from a temporary Cloudflare Worker (`aether-audio.6pwsdd4z7c.workers.dev`) that has been shut down. All tracks now use the stable R2 public URL.

---

## Your R2 Public URL

You provided this public development URL:

**Base URL:** `https://pub-d36e4f8ccd12409cb5f92373630441e1.r2.dev`

**Live Site:** https://aether-music-gamma.vercel.app/

All your audio and cover files will be served from here.

---

## Recommended Folder Structure in R2

Inside your `aether-music` bucket, create this structure:

```
aether-music/
├── audio/
│   └── track_filename.mp3
└── covers/
    └── track_filename.jpg
```

**Upload your real files here.**

---

## How to Use This URL in the Site

### 1. Update `tracks.json`

The catalog currently lists 10 published Jeffrey Hitte tracks from Suno. Each entry follows this schema:

```json
{
  "id": 1,
  "title": "Home Alone This Christmas",
  "artist": "Jeffrey Hitte",
  "duration": "2:26",
  "bpm": 126,
  "genre": "Pop",
  "subgenres": ["Christmas Pop", "Wall of Sound"],
  "mood": ["Holiday", "Energetic", "Emotional"],
  "price": 0.99,
  "audio": "https://d2lwuy8qc234o3.cloudfront.net/1/clip/5e757269-fffe-4bd8-a2a5-7240d74d389a.m4a",
  "cover": "https://cdn2.suno.ai/5e757269-fffe-4bd8-a2a5-7240d74d389a_4e76368b.jpeg?width=720",
  "aiGenerated": true
}
```

The `tracks.json` in this project is kept in sync with the current catalog. Suno `.m4a` preview URLs are encrypted at rest; the site decrypts them in the player before the 90-second preview starts.

### 2. Add New Tracks

When you add a new track:
1. Upload the MP3 to `audio/` in R2.
2. Upload the cover image to `covers/` in R2.
3. Add a new entry in `tracks.json` with the full R2 URLs.
4. Deploy the updated `tracks.json` to Vercel.

---

## Important: CORS Configuration (Required)

Since your site will be on Vercel and audio will play from R2, you **must** configure CORS on your R2 bucket.

### Steps:

1. Go to your R2 bucket (`aether-music`) → **Settings** → **CORS**.
2. Add the following rule (replace with your actual Vercel domain):

```json
[
  {
    "AllowedOrigins": [
      "https://aether-music-gamma.vercel.app",
      "https://*.vercel.app"
    ],
    "AllowedMethods": ["GET", "HEAD"],
    "AllowedHeaders": ["*"],
    "ExposeHeaders": ["Content-Length", "Content-Range", "Accept-Ranges"],
    "MaxAgeSeconds": 3600
  }
]
```

**Tip:** While testing, you can temporarily allow all origins with `"*"` (not recommended for production).

---

## Deployment to Vercel (Current Recommended Flow)

This site is a pure static site (no build step). We've prepared it with `vercel.json` + `.vercelignore` for a clean deploy.

### Step-by-step (using GitHub — best for ongoing updates):

1. **Create a GitHub repository**
   - Go to github.com → New repository
   - Name it `aether-music` (or `aether-ai-music`)
   - Make it **Public** (required for free Vercel hobby plan)

2. **Push your code from this folder** (run these in PowerShell / Terminal from inside `aether-ai-music/`):

   ```powershell
   git init
   git add .
   git commit -m "Initial Aether music catalog"
   git branch -M main
   git remote add origin https://github.com/YOUR_USERNAME/aether-music.git
   git push -u origin main
   ```

3. **Deploy on Vercel**
   - Go to your dashboard: https://vercel.com/jeffreys-projects-f988d0a0
   - Click **Add New Project**
   - Import the GitHub repo you just created
   - Vercel should auto-detect it as a static site (no framework)
   - Click **Deploy**

4. **After first successful deploy**
   - Copy your production URL (e.g. `https://aether-music.vercel.app`)
   - **Critical**: Update CORS on your R2 bucket (see section below) with this URL

5. **Future updates** (when you add new tracks):
   - Edit `tracks.json` (use your local `add-track.html` tool)
   - `git add tracks.json`
   - `git commit -m "Add new track"`
   - `git push`
   - Vercel auto-deploys in ~30 seconds

### Alternative: Deploy without Git (quick test)
You can also drag & drop the folder onto Vercel, but GitHub route is strongly recommended.

---

## Monetization: Real PayPal Checkout

The site now has a fully working licensing + PayPal flow.

### How it works
- Visitors click **"License"** on any track
- They choose one of three professional license tiers:
  - **Personal** — $1.50
  - **Commercial** — $4.99
  - **Broadcast & Sync** — $19.99
- Real PayPal payment is processed
- On successful payment they get an instant MP3 download + clear license confirmation

### Setup Steps (Required to accept real money)

1. **Create a PayPal Business account** (if you don't have one)
2. Go to the [PayPal Developer Dashboard](https://developer.paypal.com)
3. Create a new **App** (or use the default one)
4. Copy your **Live Client ID**
5. Open `index.html` and update this line:

   ```js
   const PAYPAL_CLIENT_ID = 'YOUR_LIVE_CLIENT_ID_HERE';
   ```

6. Deploy the change to Vercel.

### Testing the Flow
- For testing without real money, temporarily switch the Client ID back to a Sandbox one.
- Use PayPal Sandbox buyer accounts for testing.
- After a successful payment, the MP3 should download automatically.

### Important Notes
- All payments go directly to your PayPal account
- You are responsible for delivering value and honoring the license terms you advertise
- Consider adding a proper license PDF later for higher-tier purchases

### Security Warning (Client ID Exposure)
The site now uses **server-side PayPal order creation and capture** via Vercel Functions (`/api/create-order` and `/api/capture-order`).

- The PayPal **Client Secret** is stored only in Vercel Environment Variables — it is never sent to the browser.
- Order creation and payment verification happen on your server before the MP3 download is enabled.
- The public Client ID is served dynamically from `/api/config`.

**To deploy / go live:**
1. In Vercel Dashboard → Project → Settings → Environment Variables, add:
   - `PAYPAL_CLIENT_ID` (your public ID)
   - `PAYPAL_CLIENT_SECRET` (from PayPal Developer Dashboard for this app — keep this secret!)
2. (Strongly recommended) In PayPal Developer Dashboard, restrict the app to only your production domain(s).
3. Push or redeploy.

All payments go directly to your PayPal account. The site provides an instant MP3 download only after the server confirms a successful capture. Licenses are non-exclusive, worldwide, and perpetual. Raw file resale is not allowed (terms shown during checkout).

---

## Local Development vs Production

| Environment       | How media is loaded                  | Notes                              |
|-------------------|--------------------------------------|------------------------------------|
| Local (VS Code Live Server) | Can still use `assets/` folder for testing | Good for developing new tracks     |
| Production (Vercel)         | Must use full R2 URLs                    | This is what the public sees       |

You can keep local files in `assets/` for easy testing while developing.

---

## Next Steps (Do These in Order)

1. **Make sure your real tracks are uploaded** to R2 (`audio/` and `covers/` folders).
2. **(Optional but recommended)** Use the local `add-track.html` tool to generate clean JSON for any new tracks and paste them into `tracks.json`.
3. **Set up CORS** on your R2 bucket (see important section above) — use your final Vercel URL.
4. **Deploy to Vercel** using the instructions below.
5. After deploy, add your exact Vercel domain to the R2 CORS settings.

---

## Easy Track Management Tool

A premium local tool is included: **[add-track.html](add-track.html)**

Open it directly in Chrome. It has:
- Beautiful dark theme matching the live site
- Live preview of how the track will look in the catalog
- Automatic R2 URL generation
- One-click "Copy JSON" ready to paste into `tracks.json`

This is the recommended way to add future tracks. Never edit `tracks.json` by hand.

---

---

**Ready to deploy?** Follow the Vercel instructions above. Once it's live, share the URL and I'll help you test playback, licensing flow, and make any final polish.