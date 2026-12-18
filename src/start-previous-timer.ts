import { runTimerAction } from "./timer";

export default async function Command() {
  await runTimerAction("startPrevious");
}
