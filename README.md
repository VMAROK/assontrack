# AssOnTrack

Progress, diet and passion tracker. Installable on iPhone from Safari: open the site, tap **Share → Add to Home Screen**.

- Runs full screen with its own icon and works offline.
- Signing in syncs your logs between devices through Supabase.
- Without an account it saves on the device only.

## Files

| Path | What it is |
| --- | --- |
| `index.html` | The page: markup only, loads everything below in order |
| `src/` | **The app's core source**, one file per feature (see the tree below) |
| `src/ORDER` | Load order of the core files |
| `build.py` | Joins `src/` into `js/app.js` — run `python3 build.py` after editing anything in `src/` |
| `js/app.js` | Built file (don't edit by hand) |
| `js/boot/` | Startup: phone scaling, app height, opening screen and sound |
| `js/passions/`, `js/budget/`, `js/nutrition/`, `js/themes/`, `js/ui/`, `js/phone/`, `js/dashboard/` | Feature add-ons that load after the core |
| `css/` | Styles: `boot.css` (first frame), `base.css`, `splash.css`, `app.css` |
| `config.js` | Supabase project URL and anon key |
| `supabase.sql` | Database table and access rules (run once) |
| `sw.js` | Offline support (lists every file above) |
| `manifest.webmanifest`, `*.png` | Home-screen app name and icons |

### `src/` tree

```
src/
  core/       state, sync (safe merge + compare-and-swap saves), backup, demo, preview, scoring
  app/        views, events, clock
  ui/         charts
  nutrition/  day, usuals, foods, kitchen
  training/   log, muscle map, gym machines
  budget/     money, budget
  reminders/  reminders
  hologram/   2D hologram, 3D hologram, your own 3D model
  passions/   detail, tasks, missed, projects
  media/      attachments (playlist, sections, comparisons, player bar), trimmer
  audio/      ambient, interface sounds, affirmations
  themes/     box colour, saved themes
  health/     Apple Health import
```

## Setup

1. Create a free project at [supabase.com](https://supabase.com).
2. In **SQL Editor**, run `supabase.sql`.
3. In **Authentication → Sign In / Providers → Email**, turn off **Confirm email** so new accounts can sign in straight away.
4. Put the project URL and anon (publishable) key from **Project Settings → API** into `config.js`.
5. Enable **GitHub Pages** for this repo (Settings → Pages → Deploy from a branch → `main` / root).

Your data is not stored in this repository. Each account can only read and write its own row.
