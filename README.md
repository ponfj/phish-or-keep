# Phish or Keep

A small browser game for practicing phishing detection. Each round shows a
realistic email, text message, login page, social message, or delivery notice,
and you decide whether to **phish** it (flag as a scam) or **keep** it (treat
as legitimate). After every answer you get a plain-language explanation of the
red flags, and at the end you get a per-technique accuracy breakdown so you can
see which one trips you up most.

![Phish or Keep start screen](docs/screenshot.png)

## Why

Built as a hands-on companion to the phishing-recognition patterns covered in
cybersecurity coursework: suspicious URLs, spoofed senders, urgency pressure,
unexpected attachments, credential requests, and fake login pages.

## Run it

The game loads `scenarios.json` with `fetch()`, so it has to be served over
HTTP — opening `index.html` directly from `file://` won't work.

```bash
# Python (any OS)
python -m http.server 8000
# then open http://localhost:8000/
```

On Windows you can also just double-click `Play Phish or Keep.bat`, which starts
the server and opens the game in your browser.

Any static server works too (VS Code Live Server, `npx serve`, GitHub Pages).

## Files

- `index.html` — markup for the screens
- `app.js` — game logic, scoring, and rendering
- `styles.css` — all styling
- `scenarios.json` — the scenarios (edit/add here)
- `Play Phish or Keep.bat` — Windows launcher (optional)
- `docs/screenshot.png` — README screenshot

## Scenarios

`scenarios.json` is an array of objects with this shape:

```json
{
  "id": "S01",
  "format": "email",
  "category": "suspicious-url",
  "difficulty": "easy",
  "isPhishing": true,
  "senderName": "QuickShip Tracking",
  "senderAddress": "alert@quickship-delivery.xyz",
  "subject": "Your package could not be delivered",
  "body": "Hello, your package #QS-8842 could not be delivered...",
  "displayUrl": "",
  "redFlags": ["The link does not match the real domain"],
  "explanation": "Why this is (or isn't) a phish.",
  "tip": "A short defensive tip for this technique."
}
```

- `format` — `email`, `text`, `login`, `social`, or `delivery`
- `category` — one of the six techniques above
- `difficulty` — `easy`, `medium`, or `hard`
- `isPhishing` — `true` for phish, `false` for legitimate

Rounds are shuffled within each difficulty level and played easiest to hardest.

## Deploy on GitHub Pages

It's a static site, so Pages works with no build step:

1. Push this repo to GitHub.
2. Go to **Settings → Pages → Build and deployment**, set **Source** to
   **Deploy from a branch**, and pick `main` with `/ (root)`.
3. It'll be live at `https://<username>.github.io/phish-or-keep/`.

## License

[MIT](LICENSE)
