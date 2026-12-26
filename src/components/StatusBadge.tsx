import { statusLabel, statusTone } from "../utils/launch";

export function StatusBadge({ abbrev, name }: { abbrev: string; name?: string }) {
  return <span className={`status-badge tone-${statusTone(abbrev)}`}>{statusLabel(abbrev, name)}</span>;
}
