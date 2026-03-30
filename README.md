# Book with Chris

Interior Design Appointment Tracker

## Features

- **Book Appointments** - Collect client info, date, time, appointment type, and house type
- **View All Appointments** - See all scheduled appointments in one place
- **Status Management** - Track appointments (Pending → Confirmed → Completed/Cancelled)
- **Search & Filter** - Find appointments by name, email, or status
- **Appointment Types** - Consultation, Design Review, Site Visit, Follow-up, Material Selection
- **House Types** - Apartment, Condo, Townhouse, Single Family Home, Commercial, Office
- **Export/Import** - Backup your appointments as JSON

## Deploy on Vercel

[![Deploy with Vercel](https://vercel.com/button)](https://vercel.com/new/clone?repository-url=https://github.com/jonathandyou/appointmentwithchris)

Or use the Vercel CLI:

```bash
npm i -g vercel
vercel
```

## Run Locally

```bash
# Just open index.html in a browser (fully static)
# Or serve with any static server:
npx serve public
```

## Tech Stack

- Pure HTML/CSS/JS (no backend needed)
- localStorage for data persistence
- Fully static — deploy anywhere (Vercel, GitHub Pages, Netlify)

## Data Storage

All data is stored locally in your browser using localStorage. To backup your data, use the Export button in the footer. To transfer data between browsers/devices, export and then import the JSON file.

**Note:** Clearing browser data will erase all appointments. Always export before clearing browser storage!
