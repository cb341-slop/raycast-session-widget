import { adjustTimer } from "./timer";

export default async function Command() {
  await adjustTimer("remove");
}
