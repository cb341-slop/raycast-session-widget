import { showTimerStatus } from "./timer";

export default async function Command() {
  await showTimerStatus();
}
