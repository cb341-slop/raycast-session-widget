import { useEffect, useState } from "react";
import { type Day, readDays } from "./session";

type State = { days?: Day[]; error?: string };

export function useDays(lastDay: Date, count: number) {
  const timestamp = lastDay.getTime();
  const [revision, setRevision] = useState(0);
  const key = `${timestamp}:${count}:${revision}`;
  const [result, setResult] = useState<{ key: string; state: State }>();

  useEffect(() => {
    let active = true;
    readDays(new Date(timestamp), count).then(
      (days) => {
        if (active) setResult({ key, state: { days } });
      },
      (error: unknown) => {
        if (active)
          setResult({
            key,
            state: {
              error:
                error instanceof Error
                  ? error.message
                  : "Session data is unavailable.",
            },
          });
      },
    );
    return () => {
      active = false;
    };
  }, [timestamp, count, key]);

  return {
    ...(result?.key === key ? result.state : {}),
    isLoading: result?.key !== key,
    refresh: () => setRevision((value) => value + 1),
  };
}
