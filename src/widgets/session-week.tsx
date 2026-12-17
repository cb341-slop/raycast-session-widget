import { ActionPanel, Color, Widget } from "@raycast/api";
import { duration, localDay } from "../session";
import { useDays } from "../use-days";
import { ReportAction } from "./report-action";

export default function SessionWeek() {
  const { days, error, isLoading } = useDays(localDay(new Date()), 7);
  const focusTotal = days?.reduce((total, day) => total + day.focus, 0) ?? 0;
  const breakTotal = days?.reduce((total, day) => total + day.break, 0) ?? 0;
  const maxHours = Math.max(
    1,
    ...(days ?? []).flatMap((day) => [day.focus / 3600, day.break / 3600]),
  );

  return (
    <Widget.Charts
      isLoading={isLoading}
      actions={
        <ActionPanel>
          <ReportAction />
        </ActionPanel>
      }
    >
      <Widget.EmptyState
        title={
          error ? "Session Data Unavailable" : "No Session Activity This Week"
        }
        subtitle={
          error ?? "Your last seven days of focus and breaks will appear here."
        }
      />
      {days && focusTotal + breakTotal > 0 && (
        <>
          <Widget.Charts.Item
            title="Focus · 7 Days"
            color={Color.Purple}
            min={0}
            max={maxHours}
            points={days.map((day) => ({
              time: day.date,
              value: day.focus / 3600,
            }))}
            accessories={[
              {
                text: `${duration(focusTotal / days.length)}/day`,
                tooltip: "Average across all seven calendar days",
              },
            ]}
          />
          <Widget.Charts.Item
            title="Break · 7 Days"
            color={Color.Blue}
            min={0}
            max={maxHours}
            points={days.map((day) => ({
              time: day.date,
              value: day.break / 3600,
            }))}
            accessories={[
              {
                text: `${duration(breakTotal / days.length)}/day`,
                tooltip: "Average across all seven calendar days",
              },
            ]}
          />
        </>
      )}
    </Widget.Charts>
  );
}
