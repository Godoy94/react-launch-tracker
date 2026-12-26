import type { Launch } from "../types/launch";

export interface Countdown {
  totalMs: number;
  days: number;
  hours: number;
  minutes: number;
  seconds: number;
  launched: boolean;
}

export function getCountdown(targetIso: string, now: number = Date.now()): Countdown {
  const target = new Date(targetIso).getTime();
  const diff = Number.isFinite(target) ? target - now : 0;
  const totalMs = Math.max(0, diff);
  const totalSeconds = Math.floor(totalMs / 1000);
  return {
    totalMs,
    days: Math.floor(totalSeconds / 86400),
    hours: Math.floor((totalSeconds % 86400) / 3600),
    minutes: Math.floor((totalSeconds % 3600) / 60),
    seconds: totalSeconds % 60,
    launched: diff <= 0,
  };
}

export function pad2(n: number): string {
  return String(n).padStart(2, "0");
}

export function formatCountdown(c: Countdown): string {
  return `${c.days}d ${pad2(c.hours)}h ${pad2(c.minutes)}min ${pad2(c.seconds)}s`;
}

const STATUS_PT: Record<string, string> = {
  Go: "Confirmado (Go)",
  TBD: "Data a definir",
  TBC: "A confirmar",
  Success: "Sucesso",
  Failure: "Falha",
  "Partial Failure": "Falha parcial",
  Hold: "Em espera",
  "In Flight": "Em voo",
  Deployed: "Implantado",
};

export function statusLabel(abbrev: string, fallback = ""): string {
  return STATUS_PT[abbrev] ?? (abbrev || fallback || "Desconhecido");
}

export function statusTone(abbrev: string): "go" | "tbd" | "hold" | "fail" | "neutral" {
  if (abbrev === "Go" || abbrev === "Success" || abbrev === "In Flight") return "go";
  if (abbrev === "TBD") return "tbd";
  if (abbrev === "TBC" || abbrev === "Hold") return "hold";
  if (abbrev === "Failure" || abbrev === "Partial Failure") return "fail";
  return "neutral";
}

const AGENCY_TYPE_PT: Record<string, string> = {
  Government: "Governamental",
  Commercial: "Comercial",
  Multinational: "Multinacional",
  "Private": "Privada",
  Nonprofit: "Sem fins lucrativos",
  Educational: "Educacional",
};

export function agencyTypeLabel(type: string): string {
  return AGENCY_TYPE_PT[type] ?? type;
}

export function formatLaunchDate(iso: string | null): string {
  if (!iso) return "—";
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) return "—";
  return date.toLocaleString("pt-BR", {
    day: "2-digit",
    month: "short",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
    timeZoneName: "short",
  });
}

export interface LaunchFilters {
  search: string;
  agency: string;
  status: string;
  rocket: string;
  favoritesOnly: boolean;
}

export const EMPTY_FILTERS: LaunchFilters = { search: "", agency: "", status: "", rocket: "", favoritesOnly: false };

function normalize(text: string): string {
  return text.normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase();
}

export function filterLaunches(launches: Launch[], filters: LaunchFilters, favorites: string[]): Launch[] {
  const term = normalize(filters.search.trim());
  return launches.filter((l) => {
    if (filters.agency && l.agency !== filters.agency) return false;
    if (filters.status && l.statusAbbrev !== filters.status) return false;
    if (filters.rocket && l.rocket !== filters.rocket) return false;
    if (filters.favoritesOnly && !favorites.includes(l.id)) return false;
    if (term) {
      const haystack = normalize(`${l.name} ${l.missionName} ${l.agency} ${l.rocket} ${l.locationName}`);
      if (!haystack.includes(term)) return false;
    }
    return true;
  });
}

export function uniqueSorted(values: string[]): string[] {
  return Array.from(new Set(values.filter(Boolean))).sort((a, b) => a.localeCompare(b, "pt-BR"));
}

export function findNextLaunch(launches: Launch[], now: number = Date.now()): Launch | null {
  return launches.find((l) => new Date(l.net).getTime() > now) ?? launches[0] ?? null;
}
