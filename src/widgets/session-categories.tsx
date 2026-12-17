import { ActionPanel, Color, Widget } from "@raycast/api";
import { categoryDistribution, duration, localDay, ratio } from "../session";
import { useDays } from "../use-days";
import { ReportAction } from "./report-action";

export default function SessionCategories() {
  const { days, error, isLoading } = useDays(localDay(new Date()), 2);
  const [previous, today] = days ?? [];
  const categories = today ? categoryDistribution(today, previous) : [];

  return (
    <Widget.Stats
      isLoading={isLoading}
      actions={
        <ActionPanel>
          <ReportAction />
        </ActionPanel>
      }
    >
      <Widget.EmptyState
        title={error ? "Session Data Unavailable" : "No Session Activity Today"}
        subtitle={
          error ?? "Finish a focus session or break to see the breakdown."
        }
      />
      {categories.slice(0, 11).map((category) => (
        <Widget.Stats.Item
          key={category.id}
          id={category.id}
          title={`${category.title} · ${category.share}`}
          value={duration(category.seconds)}
          fraction={category.fraction}
          color={category.id === "break" ? Color.Blue : category.color}
          tooltip={`${category.title} · ${category.share} of tracked time · ${category.change} vs. yesterday`}
        />
      ))}
      {today && categories.length > 0 && (
        <Widget.Stats.Item
          id="focus-break-ratio"
          title="Focus / Break"
          value={ratio(today)}
          tooltip={`${duration(today.focus)} total focus · ${duration(today.break)} total break`}
        />
      )}
    </Widget.Stats>
  );
}
