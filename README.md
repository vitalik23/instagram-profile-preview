# Grid Preview

A small PWA to preview how your profile page will look before you post: avatar, name, bio, link,
counters, highlights and the photo grid. **Everything stays on your phone** (IndexedDB in the browser);
nothing is uploaded anywhere.

## Features

- Profile header: avatar (with optional story ring), username, name, counters, bio with #tags/@mentions, link
- 3-column grid with 1:1 or 4:5 tiles, multi-photo (carousel) posts with swipe viewer, multi-select upload, long-press drag to reorder,
  per-photo crop (position + zoom), pinned / video badges, view counts, replace, delete
- Highlights with covers and a full-screen story viewer (tap left/right, hold to pause)
- Several draft profiles to compare grid variants (duplicate, rename, delete)
- ZIP backup export / import, `navigator.storage.persist()`, storage usage
- Full-page screenshot (PNG, shared via the system share sheet when available)
- Dark / light theme, installable and works offline

Photos are downscaled on the device (≤1440 px, WebP or JPEG) before they are stored.

## Develop

```bash
npm install
npm run dev
```

## Deploy

Pushing to `main` builds and publishes to GitHub Pages via `.github/workflows/deploy.yml`
(Settings → Pages → Source: **GitHub Actions**). The Vite `base` is `/<repo-name>/`.

> iOS Safari may clear site data for web apps that are not used for a while. Make a ZIP backup now and then.
