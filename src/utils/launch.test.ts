import { describe, expect, it } from "vitest";
import type { Launch } from "../types/launch";
import {
  EMPTY_FILTERS,
  agencyTypeLabel,
  filterLaunches,
  findNextLaunch,
  formatCountdown,
  formatLaunchDate,
  getCountdown,
  statusLabel,
  statusTone,
  uniqueSorted,
} from "./launch";

function makeLaunch(partial: Partial<Launch>): Launch {
  return {
    id: "x",
    name: "Lançamento",
    net: "2030-01-01T00:00:00Z",
    windowStart: null,
    windowEnd: null,
    statusId: 1,
    statusName: "Go",
    statusAbbrev: "Go",
    statusDescription: "",
    agency: "SpaceX",
    agencyType: "Commercial",
    rocket: "Falcon 9",
    rocketFamily: "Falcon",
    missionName: "Missão",
    missionDescription: "",
    missionType: "",
    orbit: "",
    padName: "",
    locationName: "",
    latitude: null,
    longitude: null,
    image: null,
    probability: null,
    webcastLive: false,
    ...partial,
  };
}

describe("contagem regressiva", () => {
  const now = Date.UTC(2026, 11, 26, 12, 0, 0);

  it("calcula dias, horas, minutos e segundos restantes", () => {
    const target = new Date(now + ((2 * 86400 + 3 * 3600 + 4 * 60 + 5) * 1000)).toISOString();
    expect(getCountdown(target, now)).toMatchObject({ days: 2, hours: 3, minutes: 4, seconds: 5, launched: false });
  });

  it("marca como lançado quando a data já passou", () => {
    const c = getCountdown(new Date(now - 1000).toISOString(), now);
    expect(c.launched).toBe(true);
    expect(c.totalMs).toBe(0);
  });

  it("formata a contagem com zeros à esquerda", () => {
    expect(formatCountdown(getCountdown(new Date(now + 3661_000).toISOString(), now))).toBe("0d 01h 01min 01s");
  });
});

describe("rótulos", () => {
  it("traduz status e define o tom visual", () => {
    expect(statusLabel("Go")).toBe("Confirmado (Go)");
    expect(statusLabel("TBD")).toBe("Data a definir");
    expect(statusLabel("", "Custom")).toBe("Custom");
    expect(statusTone("Go")).toBe("go");
    expect(statusTone("Hold")).toBe("hold");
    expect(statusTone("Failure")).toBe("fail");
    expect(statusTone("???")).toBe("neutral");
  });

  it("traduz o tipo de agência", () => {
    expect(agencyTypeLabel("Government")).toBe("Governamental");
    expect(agencyTypeLabel("Outro")).toBe("Outro");
  });

  it("formata datas inválidas ou ausentes", () => {
    expect(formatLaunchDate(null)).toBe("—");
    expect(formatLaunchDate("não é data")).toBe("—");
    expect(formatLaunchDate("2030-06-15T12:00:00Z")).toMatch(/2030/);
  });

  it("lista valores únicos ordenados ignorando vazios", () => {
    expect(uniqueSorted(["SpaceX", "", "Arianespace", "SpaceX"])).toEqual(["Arianespace", "SpaceX"]);
  });
});

describe("filtros", () => {
  const launches = [
    makeLaunch({ id: "a", name: "Falcon 9 | Starlink", agency: "SpaceX", rocket: "Falcon 9", statusAbbrev: "Go" }),
    makeLaunch({ id: "b", name: "Ariane 64 | Kuiper", agency: "Arianespace", rocket: "Ariane 64", statusAbbrev: "TBD", locationName: "Guiana" }),
    makeLaunch({ id: "c", name: "Long March | Lunar", agency: "CASC", rocket: "Long March 5", statusAbbrev: "TBC" }),
  ];

  it("filtra por agência, status e foguete", () => {
    expect(filterLaunches(launches, { ...EMPTY_FILTERS, agency: "SpaceX" }, []).map((l) => l.id)).toEqual(["a"]);
    expect(filterLaunches(launches, { ...EMPTY_FILTERS, status: "TBD" }, []).map((l) => l.id)).toEqual(["b"]);
    expect(filterLaunches(launches, { ...EMPTY_FILTERS, rocket: "Long March 5" }, []).map((l) => l.id)).toEqual(["c"]);
  });

  it("busca por texto ignorando acentos e maiúsculas", () => {
    expect(filterLaunches(launches, { ...EMPTY_FILTERS, search: "GUIANA" }, []).map((l) => l.id)).toEqual(["b"]);
    expect(filterLaunches(launches, { ...EMPTY_FILTERS, search: "starlink" }, []).map((l) => l.id)).toEqual(["a"]);
  });

  it("mostra apenas favoritos quando solicitado", () => {
    expect(filterLaunches(launches, { ...EMPTY_FILTERS, favoritesOnly: true }, ["c"]).map((l) => l.id)).toEqual(["c"]);
  });

  it("encontra o próximo lançamento futuro", () => {
    const now = Date.UTC(2029, 0, 1);
    const list = [
      makeLaunch({ id: "past", net: "2028-01-01T00:00:00Z" }),
      makeLaunch({ id: "future", net: "2030-01-01T00:00:00Z" }),
    ];
    expect(findNextLaunch(list, now)?.id).toBe("future");
    expect(findNextLaunch([], now)).toBeNull();
  });
});
