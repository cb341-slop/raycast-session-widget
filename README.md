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

### Timer state machine

**Start** covers both Start Session Timer and Start Previous Session Timer. The **blue dashed arrow** marks the extra step during an active break. Start sends Abandon, waits for Idle or Break ended, then starts focus. Once the break has ended, Start works directly.

![Session timer state machine with Idle above Focus and On break. The dashed Start arrow stops an active break before starting focus.](docs/timer-state-machine.svg)

- **Paused** — Start and Resume both unpause the same timer. Search for **unpause** in Raycast to find Resume.
- **Overtime** — Raycast shows **Focus ended** when the countdown expires. The timer [keeps running unless automatic breaks are enabled](https://www.stayinsession.com/learn/getting-started-with-session-pomodoro-app). The diagram assumes automatic breaks are off.
- **Focusing or in overtime** — Start shows an error and leaves the timer unchanged.
- **Any focus state** — Finish saves progress, even before time runs out. Abandon discards it.

### Command availability

| Raycast command | Idle | Focusing | Focus ended | Paused | Break | Break ended |
| --- | :---: | :---: | :---: | :---: | :---: | :---: |
| Start Session Timer | ✓ | Rejected | Rejected | Resume | Stop break, then start | ✓ |
| Start Previous Session Timer | ✓ | Rejected | Rejected | Resume | Stop break, then start | ✓ |
| Pause Session Timer | | ✓ | ✓ | | | |
| Resume Session Timer | | | | ✓ | | |
| Add 5 Minutes to Session Timer | | ✓ | ✓ | ✓ | ✓ | ✓ |
| Remove 5 Minutes from Session Timer | | ✓ | ✓ | ✓ | ✓ | ✓ |
| Take a Session Break | ✓ | ✓ | ✓ | ✓ | | |
| Finish Session Timer | | ✓ | ✓ | ✓ | | |
| Abandon Session Timer | | ✓ | ✓ | ✓ | ✓ | ✓ |
| Show Session Timer Status | ✓ | ✓ | ✓ | ✓ | ✓ | ✓ |

Timer commands use Session's [URL scheme](https://www.stayinsession.com/learn/session-url-scheme) and native Apple Shortcuts actions. Session Pro is required for the URL scheme, and the Shortcuts actions require Session 2.10 or later.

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

## Credits

Created by cb341. Codex (OpenAI) assisted with the timer commands, state diagram, and documentation.
