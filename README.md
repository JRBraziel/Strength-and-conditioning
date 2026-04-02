# Strength & Conditioning Assessment App

A single-page web app for S&C coaches and trainers to collect comprehensive athlete assessment data and generate clinical reports — printable as clean PDFs.

## Files

| File | Description |
|------|-------------|
| `index.html` | All 14 assessment sections + report page |
| `style.css`  | Dark UI theme + full print/PDF stylesheet (black on white) |
| `app.js`     | Navigation, calculations, auto-findings, report builder |

## How to Use

### Option A — Open locally
Open `index.html` in any modern browser. No server or install needed.

### Option B — GitHub Pages (free hosting)
1. Push this folder to a GitHub repo
2. Go to **Settings → Pages → Deploy from branch → main / root**
3. Live at `https://yourusername.github.io/repo-name`

## Assessment Sections

| # | Section | Key Tests |
|---|---------|-----------|
| 01 | Client Information | Demographics, experience level |
| 02 | History & Goals | Medical history, nutrition, goals |
| 03 | Movement Screen | Mobility & stability flags |
| 04 | IMTP | Peak force (N), N/kg, RFD |
| 05 | Grip Strength | lbs, LSI%, lb/BW ratio |
| 06 | Barbell Lifts (1RM) | Back squat, bench press, deadlift × BW ratio |
| 07 | CMJ | Jump height, peak power, RSI-Mod, CoV, SL CMJ LSI |
| 08 | Drop Jump | DBL RSI/contact time, SL LSI |
| 09 | 40-Yard Dash | Sprint time, population category |
| 10 | Body Composition | BF%, FFM, FFMI |
| 11 | Muscular Endurance | Push-up reps, plank hold, rep max |
| 12 | Anaerobic Capacity | Bosco CJ30 fatigue index |
| 13 | Aerobic Capacity | Cooper 12-min run, est. VO₂max |
| 14 | Assessment & Plan | Macrocycle / mesocycle / microcycle periodization |

## Auto-Generated Report Features

- **Color-coded findings** (✓ green / ⚠ amber / ✗ red) for every entered metric
- **Auto programming recommendations** triggered by deficits
- **LSI bars** for all bilateral symmetry comparisons
- **BW-ratio scoring** for all three barbell lifts
- **Print / PDF button** — renders all text in black on white

## Normative Cutpoints

| Test | Threshold |
|------|-----------|
| IMTP N/kg | <2.5 deficit · 2.5–3.0 moderate · ≥3.0 strong |
| Back Squat | M: 1.5–2.0× BW · F: 1.0–1.5× BW |
| Bench Press | M: 1.0–1.25× BW · F: 0.65–1.0× BW |
| Deadlift | M: 1.5–2.0× BW · F: 1.25–1.8× BW |
| CMJ RSI-Mod | <0.5 below avg · 0.5–0.7 moderate · ≥0.9 excellent |
| CMJ CoV | >10% flagged |
| DJ DBL RSI | <1.4 below 25th · 1.4–1.9 25–50th · ≥1.9 ≥50th |
| SL LSI | ≥90% target |
| 40-yard dash | <4.5s elite → >5.8s below avg |
| FFMI | M: ≥20 · F: ≥18 |
| Push-up | M: ≥25 · F: ≥15 reps |
| Plank | >2 min above avg |
| Bosco FI | <10% excellent · 10–15% good · >25% poor |
| VO₂max | M: ≥55 · F: ≥50 ml/kg/min |
| Grip lb/BW | M: 0.45–0.55 · F: 0.30–0.40 |
