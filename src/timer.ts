import { showHUD, showToast, Toast } from "@raycast/api";
import { execFile } from "node:child_process";
import { setTimeout as delay } from "node:timers/promises";
import { promisify } from "node:util";

const run = promisify(execFile);

const shortcuts = {
  state: "Session Raycast State",
  remaining: "Session Raycast Remaining",
  add: "Session Raycast Add 5",
  remove: "Session Raycast Remove 5",
};

const stateLabels = {
  idle: "Idle",
  session: "Focusing",
  session_end: "Focus ended",
  session_paused: "Paused",
  rest: "On a break",
  rest_end: "Break ended",
};

type TimerState = keyof typeof stateLabels;
type TimerAction = {
  states: TimerState[];
  path: string;
  message: string;
};

const actions = {
  start: { states: ["idle", "rest_end"], path: "start", message: "Start requested" },
  startPrevious: { states: ["idle", "rest_end"], path: "start-previous", message: "Previous session requested" },
  pause: { states: ["session", "session_end"], path: "pause", message: "Pause requested" },
  resume: { states: ["session_paused"], path: "pause", message: "Resume requested" },
  break: { states: ["idle", "session", "session_end", "session_paused"], path: "break", message: "Break requested" },
  finish: { states: ["session", "session_end", "session_paused"], path: "finish", message: "Finish requested" },
  abandon: { states: ["session", "session_end", "session_paused", "rest", "rest_end"], path: "abandon", message: "Abandon requested" },
} satisfies Record<string, TimerAction>;

async function runShortcut(name: string): Promise<string> {
  try {
    const execution = run(
      "/usr/bin/shortcuts",
      ["run", name, "--output-type", "public.plain-text"],
      { timeout: 30_000 },
    );
    // Shortcuts reads piped input until EOF before running the action.
    execution.child.stdin?.end();
    const { stdout } = await execution;
    return stdout.trim();
  } catch (error) {
    const detail = error as Error & { stderr?: string; killed?: boolean };
    console.error(`Session shortcut ${name}:`, detail);
    const reason = detail.killed ? "The shortcut timed out." : detail.stderr?.trim() || detail.message;
    throw new Error(`Could not run “${name}”. ${reason}`);
  }
}

async function readState(): Promise<TimerState> {
  const state = await runShortcut(shortcuts.state);
  if (!Object.hasOwn(stateLabels, state)) {
    throw new Error(`Unknown Session state: ${state || "empty response"}.`);
  }
  return state as TimerState;
}

async function readRemaining(): Promise<number> {
  const output = await runShortcut(shortcuts.remaining);
  const seconds = Number(output);
  if (!output || !Number.isFinite(seconds)) {
    throw new Error("Session returned an invalid remaining duration.");
  }
  return Math.trunc(seconds);
}

function remainingLabel(seconds: number): string {
  const absolute = Math.abs(seconds);
  const minutes = Math.floor(absolute / 60);
  const remainder = String(absolute % 60).padStart(2, "0");
  return `${minutes}:${remainder} ${seconds < 0 ? "overtime" : "remaining"}`;
}

function requireState(state: TimerState, allowed: TimerState[]): void {
  if (!allowed.includes(state)) {
    throw new Error(`Session is ${stateLabels[state].toLowerCase()}.`);
  }
}

async function openSession(path: string): Promise<void> {
  await run("/usr/bin/open", ["-g", `session:///${path}`], { timeout: 10_000 });
}

async function stopBreak(): Promise<TimerState> {
  await openSession(actions.abandon.path);
  // macOS can finish opening the URL before Session has stopped the break.
  for (let attempt = 0; attempt < 6; attempt++) {
    await delay(150);
    const state = await readState();
    if (state !== "rest") return state;
  }
  throw new Error("Session is still on a break. Try starting again.");
}

async function prepareAction(action: keyof typeof actions): Promise<TimerAction> {
  let state = await readState();
  if (action === "start" || action === "startPrevious") {
    if (state === "session_paused") return actions.resume;
    if (state === "rest") state = await stopBreak();
  }

  const command = actions[action];
  requireState(state, command.states);
  return command;
}

async function reportFailure(error: unknown): Promise<void> {
  await showToast({
    style: Toast.Style.Failure,
    title: "Session Timer",
    message: error instanceof Error ? error.message : String(error),
  });
}

export async function runTimerAction(action: keyof typeof actions): Promise<void> {
  try {
    const { path, message } = await prepareAction(action);
    await openSession(path);
    await showHUD(`Session · ${message}`);
  } catch (error) {
    await reportFailure(error);
  }
}

export async function adjustTimer(direction: "add" | "remove"): Promise<void> {
  try {
    requireState(await readState(), ["session", "session_end", "session_paused", "rest", "rest_end"]);
    await runShortcut(shortcuts[direction]);
    const seconds = await readRemaining();
    await showHUD(`Session · ${remainingLabel(seconds)}`);
  } catch (error) {
    await reportFailure(error);
  }
}

export async function showTimerStatus(): Promise<void> {
  try {
    const state = await readState();
    if (state === "idle") {
      await showHUD("Session · Idle");
      return;
    }
    const seconds = await readRemaining();
    await showHUD(`${stateLabels[state]} · ${remainingLabel(seconds)}`);
  } catch (error) {
    await reportFailure(error);
  }
}
