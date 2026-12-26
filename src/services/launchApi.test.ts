import { describe, expect, it, vi } from "vitest";
import { RAW_LAUNCHES } from "../test/fixtures";
import { buildUpcomingUrl, fetchUpcomingLaunches, normalizeLaunch, normalizeLaunchList } from "./launchApi";

function jsonResponse(body: unknown, status = 200) {
  return new Response(JSON.stringify(body), { status, headers: { "Content-Type": "application/json" } });
}

describe("launchApi", () => {
  it("monta a URL de próximos lançamentos com limite e modo detalhado", () => {
    const url = new URL(buildUpcomingUrl(30));
    expect(url.origin + url.pathname).toBe("https://ll.thespacedevs.com/2.2.0/launch/upcoming/");
    expect(url.searchParams.get("limit")).toBe("30");
    expect(url.searchParams.get("mode")).toBe("detailed");
  });

  it("limita o parâmetro limit entre 1 e 100", () => {
    expect(new URL(buildUpcomingUrl(500)).searchParams.get("limit")).toBe("100");
    expect(new URL(buildUpcomingUrl(-3)).searchParams.get("limit")).toBe("1");
  });

  it("normaliza um lançamento completo", () => {
    const launch = normalizeLaunch(RAW_LAUNCHES.results[0])!;
    expect(launch.agency).toBe("SpaceX");
    expect(launch.rocket).toBe("Falcon 9 Block 5");
    expect(launch.orbit).toBe("Low Earth Orbit");
    expect(launch.latitude).toBeCloseTo(28.5619, 3);
    expect(launch.image).toBe("https://img.test/falcon.jpg");
  });

  it("aceita imagem como objeto e tipo de agência como objeto", () => {
    const launch = normalizeLaunch(RAW_LAUNCHES.results[1])!;
    expect(launch.image).toBe("https://img.test/ariane.jpg");
    expect(launch.agencyType).toBe("Commercial");
    expect(launch.missionName).toBe("Missão não informada");
  });

  it("usa valores padrão quando faltam dados", () => {
    const launch = normalizeLaunch(RAW_LAUNCHES.results[2])!;
    expect(launch.rocket).toBe("Long March 5");
    expect(launch.image).toBeNull();
    expect(launch.latitude).toBeNull();
  });

  it("descarta lançamentos sem id, nome ou data", () => {
    expect(normalizeLaunch({ id: "x", name: "Sem data" })).toBeNull();
  });

  it("ordena a lista por data de decolagem", () => {
    const list = normalizeLaunchList(RAW_LAUNCHES);
    expect(list.map((l) => l.id)).toEqual(["l1", "l2", "l3"]);
  });

  it("retorna lista vazia para resposta inválida", () => {
    expect(normalizeLaunchList(null)).toEqual([]);
    expect(normalizeLaunchList({ results: "x" })).toEqual([]);
  });

  it("busca os próximos lançamentos", async () => {
    vi.stubGlobal("fetch", vi.fn().mockResolvedValue(jsonResponse(RAW_LAUNCHES)));
    await expect(fetchUpcomingLaunches()).resolves.toHaveLength(3);
  });

  it("informa o limite de requisições quando recebe 429", async () => {
    vi.stubGlobal("fetch", vi.fn().mockResolvedValue(jsonResponse({}, 429)));
    await expect(fetchUpcomingLaunches()).rejects.toThrow(/Limite de consultas/);
  });

  it("lança erro com status HTTP em outras falhas", async () => {
    vi.stubGlobal("fetch", vi.fn().mockResolvedValue(jsonResponse({}, 500)));
    await expect(fetchUpcomingLaunches()).rejects.toThrow("HTTP 500");
  });
});
