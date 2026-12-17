import { execFile } from "node:child_process";
import { homedir } from "node:os";
import { join } from "node:path";
import { promisify } from "node:util";

const run = promisify(execFile);
const coreDataEpoch = 978_307_200;
const database = join(
  homedir(),
  "Library/Group Containers/98JSB2MQB3.group.com.philipyoungg.translucent/Session.sqlite",
);

type RecordedSession = {
  kind: "fullFocus" | "partialFocus" | "endEarly" | "rest";
  start: number;
  end: number;
  categoryId: string | null;
  categoryTitle: string | null;
  categoryColor: string | null;
  metadata: string | null;
};

type Interval = { start: number; end: number };

type Category = {
  id: string;
  title: string;
  color?: string;
  seconds: number;
};

export type Day = {
  date: Date;
  focus: number;
  break: number;
  categories: Category[];
};

export function localDay(date: Date, offset = 0): Date {
  return new Date(date.getFullYear(), date.getMonth(), date.getDate() + offset);
}

async function readSessions(
  start: Date,
  end: Date,
): Promise<RecordedSession[]> {
  const from = start.getTime() / 1000 - coreDataEpoch;
  const to = end.getTime() / 1000 - coreDataEpoch;
  const query = `
    SELECT task.ZTYPE AS kind,
           task.ZSTARTDATE + ${coreDataEpoch} AS start,
           task.ZENDDATE + ${coreDataEpoch} AS end,
           COALESCE(project.ZID, task.ZPROJECTID) AS categoryId,
           project.ZTITLE AS categoryTitle,
           project.ZHEXCOLOR AS categoryColor,
           CAST(task.ZMETA AS TEXT) AS metadata
      FROM ZSESSIONTASK task
      LEFT JOIN ZPROJECT project ON project.Z_PK = task.ZPROJECT
     WHERE task.ZTYPE IN ('fullFocus', 'partialFocus', 'endEarly', 'rest')
       AND task.ZENDDATE > task.ZSTARTDATE
       AND task.ZSTARTDATE < ${to}
       AND task.ZENDDATE > ${from};
  `;

  try {
    const { stdout } = await run(
      "/usr/bin/sqlite3",
      [
        "-readonly",
        "-batch",
        "-init",
        "/dev/null",
        "-json",
        "-cmd",
        ".timeout 1500",
        database,
        query,
      ],
      { timeout: 12_000, maxBuffer: 4 * 1024 * 1024 },
    );
    return stdout.trim() ? (JSON.parse(stdout) as RecordedSession[]) : [];
  } catch (error) {
    const detail =
      error instanceof Error
        ? ((error as Error & { stderr?: string }).stderr?.toLowerCase() ?? "")
        : "";
    if (
      detail.includes("operation not permitted") ||
      detail.includes("permission denied")
    ) {
      throw new Error(
        "Allow Raycast to access Session’s app data in macOS, then refresh.",
      );
    }
    if (detail.includes("unable to open database file")) {
      throw new Error(
        "Open Session to load your data. If it is already installed, check Raycast’s macOS App Data access.",
      );
    }
    if (detail.includes("no such table") || detail.includes("no such column")) {
      throw new Error(
        "This version of Session uses a different database layout.",
      );
    }
    throw new Error("Session data is temporarily unavailable. Try refreshing.");
  }
}

function pauseIntervals(metadata: string | null): Interval[] {
  if (!metadata) return [];
  let decoded: unknown;
  try {
    decoded = JSON.parse(metadata);
  } catch {
    return [];
  }
  if (!Array.isArray(decoded)) return [];
  return decoded
    .flatMap((pause: unknown) => {
      if (
        !pause ||
        typeof pause !== "object" ||
        !("type" in pause) ||
        pause.type !== "PAUSE"
      )
        return [];
      if (!("start_date" in pause) || !("end_date" in pause)) return [];
      if (
        typeof pause.start_date !== "string" ||
        typeof pause.end_date !== "string"
      )
        return [];
      const start = Date.parse(pause.start_date) / 1000;
      const end = Date.parse(pause.end_date) / 1000;
      return end > start ? [{ start, end }] : [];
    })
    .sort((a, b) => a.start - b.start);
}

function activeSeconds(interval: Interval, pauses: Interval[]): number {
  let cursor = interval.start;
  let seconds = interval.end - interval.start;
  for (const pause of pauses) {
    const start = Math.max(cursor, pause.start);
    const end = Math.min(interval.end, pause.end);
    if (end > start) {
      seconds -= end - start;
      cursor = end;
    }
  }
  return seconds;
}

export async function readDays(lastDay: Date, count: number): Promise<Day[]> {
  const firstDay = localDay(lastDay, 1 - count);
  const end = localDay(lastDay, 1);
  const sessions = await readSessions(firstDay, end);

  return Array.from({ length: count }, (_, index) => {
    const date = localDay(firstDay, index);
    const start = date.getTime() / 1000;
    const end = localDay(date, 1).getTime() / 1000;
    const categories = new Map<string, Category>();
    let focus = 0;
    let breaks = 0;

    for (const session of sessions) {
      const overlap = {
        start: Math.max(start, session.start),
        end: Math.min(end, session.end),
      };
      if (overlap.end <= overlap.start) continue;
      const isBreak = session.kind === "rest";
      const seconds = isBreak
        ? overlap.end - overlap.start
        : activeSeconds(overlap, pauseIntervals(session.metadata));
      if (seconds <= 0) continue;

      if (isBreak) breaks += seconds;
      else focus += seconds;

      const id = isBreak ? "break" : `focus:${session.categoryId ?? ""}`;
      const category = categories.get(id);
      if (category) {
        category.seconds += seconds;
      } else {
        const hex = session.categoryColor?.replace(/^#/, "");
        categories.set(id, {
          id,
          title: isBreak ? "Break" : session.categoryTitle || "Uncategorized",
          color:
            !isBreak && hex && /^[0-9a-f]{6}$/i.test(hex)
              ? `#${hex}`
              : undefined,
          seconds,
        });
      }
    }

    return {
      date,
      focus,
      break: breaks,
      categories: [...categories.values()].sort(
        (a, b) => b.seconds - a.seconds,
      ),
    };
  });
}

export function duration(seconds: number): string {
  const minutes = Math.floor(seconds / 60);
  if (seconds > 0 && minutes === 0) return "<1m";
  const hours = Math.floor(minutes / 60);
  return hours ? `${hours}h ${minutes % 60}m` : `${minutes}m`;
}

export function ratio(day: Day): string {
  return day.break > 0 ? `${(day.focus / day.break).toFixed(1)}:1` : "—";
}

export function change(current: number, previous: number): string {
  if (previous === 0) return current > 0 ? "New" : "—";
  const percent = Math.round((100 * (current - previous)) / previous);
  if (percent === 0) return "0%";
  return `${percent > 0 ? "+" : "−"}${Math.abs(percent)}%`;
}

export function categoryDistribution(day: Day, previous: Day) {
  const total = day.focus + day.break;
  const previousCategories = new Map(
    previous.categories.map((category) => [category.id, category.seconds]),
  );
  return day.categories.map((category) => ({
    ...category,
    fraction: category.seconds / total,
    share: `${Math.round((100 * category.seconds) / total)}%`,
    change: change(category.seconds, previousCategories.get(category.id) ?? 0),
  }));
}
