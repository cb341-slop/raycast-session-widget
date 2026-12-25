# Session Stats for Raycast

Unofficial Raycast widgets for Session, the macOS focus timer. [Official Session website](https://www.stayinsession.com/)

## Session Categories

See today's category and break durations, their shares of tracked time, and the focus-to-break ratio. Hover over a category to see its change from yesterday. Choose two-thirds width or larger to see the first three stats together.

![Session Categories in Raycast with colored rings for 4h 34m in General (92%) and 22m of breaks (8%), plus a 12.0 to 1 focus-to-break ratio](docs/screenshots/session-categories.png)

## Session Week

See focus and break trends over the last seven local calendar days. Choose half width or larger to see both charts together.

![Session Week showing seven-day focus and break charts, with averages of 2h 24m of focus and 38m of breaks per day](docs/screenshots/session-week.png)

Open **Session Daily Report** from either card for the full category breakdown. Use ⌘← and ⌘→ to browse days.

## Timer commands

Search for any of these commands directly in Raycast. They run without opening a Raycast view and can be assigned individual hotkeys. Each command checks Session's current timer state before acting.

| Raycast command | Idle | Focusing | Focus ended | Paused | Break | Break ended |
| --- | :---: | :---: | :---: | :---: | :---: | :---: |
| Start Session Timer | ✓ | | | | | ✓ |
| Start Previous Session Timer | ✓ | | | | | ✓ |
| Pause Session Timer | | ✓ | ✓ | | | |
| Resume Session Timer | | | | ✓ | | |
| Add 5 Minutes to Session Timer | | ✓ | ✓ | ✓ | ✓ | ✓ |
| Remove 5 Minutes from Session Timer | | ✓ | ✓ | ✓ | ✓ | ✓ |
| Take a Session Break | ✓ | ✓ | ✓ | ✓ | | |
| Finish Session Timer | | ✓ | ✓ | ✓ | | |
| Abandon Session Timer | | ✓ | ✓ | ✓ | ✓ | ✓ |
| Show Session Timer Status | ✓ | ✓ | ✓ | ✓ | ✓ | ✓ |

Timer commands use Session's [URL scheme](https://www.stayinsession.com/learn/session-url-scheme) and native Apple Shortcuts actions. Session Pro is required for the URL scheme, and the Shortcuts actions require Session 2.10 or later. Abandon discards the current timer's progress.

### Apple Shortcuts setup

Create these four shortcuts in the macOS Shortcuts app. Each shortcut contains one action from Session. Turn off **Show When Run** in each action so it can run in the background.

| Shortcut name | Session action |
| --- | --- |
| `Session Raycast State` | Current Session state |
| `Session Raycast Remaining` | Current Session second remaining |
| `Session Raycast Add 5` | +5 |
| `Session Raycast Remove 5` | -5 |

Open Session and run **Show Session Timer Status** in Raycast to verify the setup. If macOS asks to allow the shortcuts to run, grant that permission. The state and duration actions plus the five-minute adjustments were verified with the Setapp edition of Session 2.13.50.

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
