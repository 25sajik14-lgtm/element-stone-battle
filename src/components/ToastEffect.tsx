import { BattleEvent } from "../types/game";

export function ToastEffect({ event }: { event?: BattleEvent }) {
  if (!event) return null;
  return <div className={`toast-effect toast-${event.kind}`}>{event.message}</div>;
}
