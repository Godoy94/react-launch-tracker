import type { Launch } from "../types/launch";

export const LL2_UPCOMING_URL = "https://ll.thespacedevs.com/2.2.0/launch/upcoming/";

export function buildUpcomingUrl(limit = 30): string {
  const params = new URLSearchParams({
    limit: String(Math.min(100, Math.max(1, Math.floor(limit)))),
    mode: "detailed",
  });
  return `${LL2_UPCOMING_URL}?${params.toString()}`;
}

interface RawLaunch {
  id?: string;
  name?: string;
  net?: string;
  window_start?: string | null;
  window_end?: string | null;
  status?: { id?: number; name?: string; abbrev?: string; description?: string };
  launch_service_provider?: { name?: string; type?: string | { name?: string } };
  rocket?: { configuration?: { full_name?: string; name?: string; family?: string } };
  mission?: { name?: string; description?: string; type?: string; orbit?: { name?: string } } | null;
  pad?: {
    name?: string;
    latitude?: string | number | null;
    longitude?: string | number | null;
    location?: { name?: string } | null;
  };
  image?: string | { image_url?: string } | null;
  probability?: number | null;
  webcast_live?: boolean;
}

function toNumber(value: string | number | null | undefined): number | null {
  if (value === null || value === undefined || value === "") return null;
  const n = typeof value === "number" ? value : Number(value);
  return Number.isFinite(n) ? n : null;
}

export function normalizeLaunch(raw: RawLaunch): Launch | null {
  if (!raw?.id || !raw.name || !raw.net) return null;
  const provider = raw.launch_service_provider;
  const agencyType = typeof provider?.type === "string" ? provider.type : (provider?.type?.name ?? "");
  const image = typeof raw.image === "string" ? raw.image : (raw.image?.image_url ?? null);
  return {
    id: raw.id,
    name: raw.name,
    net: raw.net,
    windowStart: raw.window_start ?? null,
    windowEnd: raw.window_end ?? null,
    statusId: raw.status?.id ?? 0,
    statusName: raw.status?.name ?? "Unknown",
    statusAbbrev: raw.status?.abbrev ?? "",
    statusDescription: raw.status?.description ?? "",
    agency: provider?.name ?? "Agência desconhecida",
    agencyType,
    rocket: raw.rocket?.configuration?.full_name ?? raw.rocket?.configuration?.name ?? "Foguete não informado",
    rocketFamily: raw.rocket?.configuration?.family ?? "",
    missionName: raw.mission?.name ?? "Missão não informada",
    missionDescription: raw.mission?.description ?? "",
    missionType: raw.mission?.type ?? "",
    orbit: raw.mission?.orbit?.name ?? "",
    padName: raw.pad?.name ?? "",
    locationName: raw.pad?.location?.name ?? "",
    latitude: toNumber(raw.pad?.latitude),
    longitude: toNumber(raw.pad?.longitude),
    image,
    probability: typeof raw.probability === "number" ? raw.probability : null,
    webcastLive: Boolean(raw.webcast_live),
  };
}

export function normalizeLaunchList(raw: unknown): Launch[] {
  const results = (raw as { results?: RawLaunch[] } | null)?.results;
  if (!Array.isArray(results)) return [];
  const sorted = results
    .map(normalizeLaunch)
    .filter((l): l is Launch => l !== null)
      .sort((a, b) => new Date(a.net).getTime() - new Date(b.net).getTime());
  // a LL2 "upcoming" inclui lançamentos recém-realizados; mostra primeiro os que ainda vão decolar
  const now = Date.now();
  const isPast = (l: Launch) => new Date(l.net).getTime() <= now;
  return [...sorted.filter((l) => !isPast(l)), ...sorted.filter(isPast)];
}

export async function fetchUpcomingLaunches(limit = 30, signal?: AbortSignal): Promise<Launch[]> {
  const response = await fetch(buildUpcomingUrl(limit), { headers: { Accept: "application/json" }, signal });
  if (response.status === 429) {
    throw new Error("Limite de consultas da Launch Library atingido (15 por hora). Tente novamente mais tarde.");
  }
  if (!response.ok) {
    throw new Error(`Falha ao consultar a Launch Library (HTTP ${response.status}).`);
  }
  const json: unknown = await response.json();
  return normalizeLaunchList(json);
}
