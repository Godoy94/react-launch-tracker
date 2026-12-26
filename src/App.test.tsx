import { act, render, screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { App } from "./App";
import { FAVORITES_KEY } from "./hooks/useFavorites";
import { RAW_LAUNCHES } from "./test/fixtures";

function jsonResponse(body: unknown, status = 200) {
  return new Response(JSON.stringify(body), { status, headers: { "Content-Type": "application/json" } });
}

async function renderLoaded() {
  render(<App />);
  await screen.findByRole("heading", { name: "Lançamentos programados" });
  await screen.findByText(/3 de 3 lançamentos/);
}

describe("App Launch Tracker", () => {
  beforeEach(() => {
    vi.stubGlobal("fetch", vi.fn().mockImplementation(() => Promise.resolve(jsonResponse(RAW_LAUNCHES))));
  });

  afterEach(() => {
    vi.useRealTimers();
  });

  it("mostra carregamento e depois os lançamentos", async () => {
    render(<App />);
    expect(screen.getByRole("status", { name: "Carregando lançamentos" })).toBeInTheDocument();
    expect(await screen.findByText(/3 de 3 lançamentos/)).toBeInTheDocument();
    expect(screen.getAllByRole("article")).toHaveLength(3);
  });

  it("destaca o próximo lançamento com contagem regressiva", async () => {
    await renderLoaded();
    const hero = screen.getByRole("region", { name: "Próximo lançamento" });
    expect(within(hero).getByRole("heading", { name: "Ariane 64 | Amazon Leo" })).toBeInTheDocument();
    expect(within(hero).getByRole("timer")).toBeInTheDocument();
  });

  it("atualiza a contagem regressiva a cada segundo", async () => {
    vi.useFakeTimers({ shouldAdvanceTime: true });
    await renderLoaded();
    const hero = screen.getByRole("region", { name: "Próximo lançamento" });
    const before = within(hero).getByRole("timer").getAttribute("aria-label");
    await act(async () => {
      vi.advanceTimersByTime(3000);
    });
    const after = within(hero).getByRole("timer").getAttribute("aria-label");
    expect(after).not.toBe(before);
  });

  it("filtra por agência", async () => {
    const user = userEvent.setup();
    await renderLoaded();
    await user.selectOptions(screen.getByLabelText("Agência"), "SpaceX");
    expect(screen.getByText(/1 de 3 lançamentos/)).toBeInTheDocument();
    expect(screen.getAllByRole("article")).toHaveLength(1);
  });

  it("filtra por status", async () => {
    const user = userEvent.setup();
    await renderLoaded();
    await user.selectOptions(screen.getByLabelText("Status"), "TBC");
    expect(screen.getByText(/1 de 3 lançamentos/)).toBeInTheDocument();
  });

  it("filtra por foguete", async () => {
    const user = userEvent.setup();
    await renderLoaded();
    await user.selectOptions(screen.getByLabelText("Foguete"), "Ariane 64");
    expect(screen.getByText(/1 de 3 lançamentos/)).toBeInTheDocument();
  });

  it("busca por texto", async () => {
    const user = userEvent.setup();
    await renderLoaded();
    await user.type(screen.getByRole("searchbox"), "lunar");
    expect(screen.getByText(/1 de 3 lançamentos/)).toBeInTheDocument();
  });

  it("salva favoritos no localStorage e filtra por favoritos", async () => {
    const user = userEvent.setup();
    await renderLoaded();
    await user.click(screen.getByRole("button", { name: "Favoritar Falcon 9 Block 5 | Starlink Group 10-1" }));
    expect(JSON.parse(localStorage.getItem(FAVORITES_KEY) ?? "[]")).toEqual(["l2"]);
    await user.click(screen.getByRole("button", { name: /Favoritos \(1\)/ }));
    expect(screen.getByText(/1 de 3 lançamentos/)).toBeInTheDocument();
  });

  it("mostra estado vazio de favoritos", async () => {
    const user = userEvent.setup();
    await renderLoaded();
    await user.click(screen.getByRole("button", { name: /Favoritos \(0\)/ }));
    expect(screen.getByRole("heading", { name: "Nenhum favorito para mostrar" })).toBeInTheDocument();
    await user.click(screen.getByRole("button", { name: "Limpar filtros" }));
    expect(screen.getByText(/3 de 3 lançamentos/)).toBeInTheDocument();
  });

  it("abre detalhes com missão e base de lançamento", async () => {
    const user = userEvent.setup();
    await renderLoaded();
    await user.click(screen.getByRole("button", { name: "Ver detalhes de Falcon 9 Block 5 | Starlink Group 10-1" }));
    const dialog = screen.getByRole("dialog", { name: "Falcon 9 Block 5 | Starlink Group 10-1" });
    expect(within(dialog).getByText("Lote de satélites Starlink.")).toBeInTheDocument();
    expect(within(dialog).getByText(/Space Launch Complex 40/)).toBeInTheDocument();
    expect(within(dialog).getByText("Low Earth Orbit")).toBeInTheDocument();
    await user.keyboard("{Escape}");
    expect(screen.queryByRole("dialog")).not.toBeInTheDocument();
  });

  it("mostra erro e permite tentar novamente", async () => {
    const fetchMock = vi
      .fn()
      .mockImplementationOnce(() => Promise.resolve(jsonResponse({}, 429)))
      .mockImplementation(() => Promise.resolve(jsonResponse(RAW_LAUNCHES)));
    vi.stubGlobal("fetch", fetchMock);
    const user = userEvent.setup();
    render(<App />);
    expect(await screen.findByRole("alert")).toHaveTextContent("Limite de consultas");
    await user.click(screen.getByRole("button", { name: /Tentar novamente/ }));
    expect(await screen.findByText(/3 de 3 lançamentos/)).toBeInTheDocument();
  });

  it("mostra estado vazio quando a API não retorna lançamentos", async () => {
    vi.stubGlobal("fetch", vi.fn().mockImplementation(() => Promise.resolve(jsonResponse({ results: [] }))));
    render(<App />);
    expect(await screen.findByRole("heading", { name: "Nenhum lançamento encontrado" })).toBeInTheDocument();
  });
});
