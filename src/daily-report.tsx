import { Action, ActionPanel, Color, Icon, List } from "@raycast/api";
import { useState } from "react";
import {
  categoryDistribution,
  change,
  duration,
  localDay,
  ratio,
} from "./session";
import { useDays } from "./use-days";

const dateLabel = new Intl.DateTimeFormat(undefined, { dateStyle: "full" });

export default function DailyReport() {
  const [offset, setOffset] = useState(0);
  const date = localDay(new Date(), offset);
  const { days, error, isLoading, refresh } = useDays(date, 2);
  const [previous, day] = days ?? [];
  const categories = day ? categoryDistribution(day, previous) : [];

  const actions = (
    <ActionPanel>
      <Action
        title="Previous Day"
        icon={Icon.ArrowLeft}
        shortcut={{ modifiers: ["cmd"], key: "arrowLeft" }}
        onAction={() => setOffset((value) => value - 1)}
      />
      {offset < 0 && (
        <>
          <Action
            title="Next Day"
            icon={Icon.ArrowRight}
            shortcut={{ modifiers: ["cmd"], key: "arrowRight" }}
            onAction={() => setOffset((value) => Math.min(0, value + 1))}
          />
          <Action
            title="Go to Today"
            icon={Icon.Calendar}
            onAction={() => setOffset(0)}
          />
        </>
      )}
      <Action
        title="Refresh Report"
        icon={Icon.ArrowClockwise}
        onAction={refresh}
      />
    </ActionPanel>
  );

  return (
    <List
      isLoading={isLoading}
      navigationTitle="Session Daily Report"
      searchBarPlaceholder="Filter stats or categories"
      actions={actions}
    >
      <List.EmptyView
        title={
          error
            ? "Session Data Unavailable"
            : isLoading
              ? "Loading Session Data"
              : "No Matching Stats"
        }
        description={error}
      />
      {day && (
        <>
          <List.Section
            title={dateLabel.format(date)}
            subtitle="Compared with previous day"
          >
            <List.Item
              title="Focus"
              icon={{ source: Icon.Clock, tintColor: Color.Purple }}
              accessories={[
                { text: change(day.focus, previous.focus) },
                { text: duration(day.focus) },
              ]}
              actions={actions}
            />
            <List.Item
              title="Break"
              icon={{ source: Icon.Clock, tintColor: Color.Blue }}
              accessories={[
                { text: change(day.break, previous.break) },
                { text: duration(day.break) },
              ]}
              actions={actions}
            />
            <List.Item
              title="Focus / Break"
              accessories={[
                { text: ratio(day), tooltip: "Focus minutes per break minute" },
              ]}
              actions={actions}
            />
          </List.Section>
          {categories.length > 0 && (
            <List.Section
              title="Category Distribution"
              subtitle="Share · change · time"
            >
              {categories.map((category) => (
                <List.Item
                  key={category.id}
                  title={category.title}
                  icon={{
                    source: Icon.CircleFilled,
                    tintColor: category.color ?? Color.SecondaryText,
                  }}
                  accessories={[
                    {
                      text: category.share,
                      tooltip: "Share of focus and break time",
                    },
                    {
                      text: category.change,
                      tooltip: "Compared with the previous day",
                    },
                    { text: duration(category.seconds) },
                  ]}
                  actions={actions}
                />
              ))}
            </List.Section>
          )}
        </>
      )}
    </List>
  );
}
