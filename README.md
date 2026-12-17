# Session Stats for Raycast

Unofficial Raycast widgets for Session, the macOS focus timer. [Official Session website](https://www.stayinsession.com/)

## Session Categories

See today's category and break durations, their shares of tracked time, and the focus-to-break ratio. Hover over a category to see its change from yesterday. Choose two-thirds width or larger to see the first three stats together.

![Session Categories in Raycast with colored rings for 4h 34m in General (92%) and 22m of breaks (8%), plus a 12.0 to 1 focus-to-break ratio](docs/screenshots/session-categories.png)

## Session Week

See focus and break trends over the last seven local calendar days. Choose half width or larger to see both charts together.

![Session Week showing seven-day focus and break charts, with averages of 2h 24m of focus and 38m of breaks per day](docs/screenshots/session-week.png)

Open **Session Daily Report** from either card for the full category breakdown. Use ⌘← and ⌘→ to browse days.

## Install locally

Use Raycast 2.16 or newer on macOS, with Session installed. In this directory, run:

```sh
npm install
npm run dev
```

When Raycast has loaded the extension, run **Manage Widgets** and add the cards you want. Raycast keeps the local extension after the development process stops. Re-run `npm run dev` after source changes.

## Data and calculations

The extension reads Session's app-group SQLite store in read-only mode. It was checked against the Setapp edition's store. Setup uses your existing local history and requires no export or API key. The widget reads completed activity stored by Session, so an active timer appears in the totals after Session records it.

Focus adds full, partial, and early-ended focus records and deducts their logged pauses. Break time comes from rest records. Completed intervals spanning midnight are split across local days. Category share uses total focus and break time as its denominator. Changes compare against the previous calendar day. A category that first appears today displays **New** when yesterday's duration was zero. Weekly averages include days without activity.

If the card reports that the database is unavailable, open Session and check that it has history. If macOS prompts for Raycast to access Session's app data, allow access to let the widget read the store. A future Session database change may require a corresponding update to the extension.
