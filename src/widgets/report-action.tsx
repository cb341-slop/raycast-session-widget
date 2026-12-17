import { Action, Icon, LaunchType, launchCommand } from "@raycast/api";

export function ReportAction() {
  return (
    <Action
      title="Open Session Daily Report"
      icon={Icon.BarChart}
      onAction={() =>
        launchCommand({ name: "daily-report", type: LaunchType.UserInitiated })
      }
    />
  );
}
