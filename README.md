# Session Stats for Raycast

- **Session Categories** shows today's category and break durations with colored rings for each share of tracked time. Hover over a category to see its change from yesterday, or over the focus-to-break ratio to see both totals. At two-thirds width, the first three stats fit on one page.
- **Session Week** charts focus and break time over the last seven local calendar days, with the daily averages. Choose half width or larger to see both charts together.
- **Session Daily Report** opens from any card. Use ⌘← and ⌘→ to browse days and see the full category breakdown.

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
