import { useMemo, useState } from "react";
import { Rocket, RefreshCw } from "lucide-react";
import { Countdown } from "./components/Countdown";
import { LaunchCard } from "./components/LaunchCard";
import { LaunchDetailModal } from "./components/LaunchDetailModal";
import { LaunchFilters } from "./components/LaunchFilters";
import { StatusBadge } from "./components/StatusBadge";
import { EmptyState, ErrorState, LoadingGrid } from "./components/StatusViews";
import { useFavorites } from "./hooks/useFavorites";
import { useNow } from "./hooks/useNow";
import { useUpcomingLaunches } from "./hooks/useUpcomingLaunches";
import type { Launch } from "./types/launch";
import {
  EMPTY_FILTERS,
  filterLaunches,
  findNextLaunch,
  formatLaunchDate,
  statusLabel,
  uniqueSorted,
  type LaunchFilters as Filters,
} from "./utils/launch";

export function App() {
  const { status, launches, error, retry } = useUpcomingLaunches(30);
  const { favorites, toggleFavorite } = useFavorites();
  const now = useNow(1000);
  const [filters, setFilters] = useState<Filters>(EMPTY_FILTERS);
  const [selected, setSelected] = useState<Launch | null>(null);

  const agencies = useMemo(() => uniqueSorted(launches.map((l) => l.agency)), [launches]);
  const statuses = useMemo(() => uniqueSorted(launches.map((l) => l.statusAbbrev)), [launches]);
  const rockets = useMemo(() => uniqueSorted(launches.map((l) => l.rocket)), [launches]);
  const visible = useMemo(() => filterLaunches(launches, filters, favorites), [launches, filters, favorites]);
  const next = useMemo(() => findNextLaunch(launches, now), [launches, now]);
  const favoritesCount = launches.filter((l) => favorites.includes(l.id)).length;

  return (
    <div className="app-shell">
      <header className="topbar">
        <div className="brand">
          <span className="brand-mark" aria-hidden="true">
            <Rocket size={24} />
          </span>
          <div>
            <h1>Launch Tracker</h1>
            <p>Próximos lançamentos espaciais com contagem regressiva ao vivo</p>
          </div>
        </div>
        <a className="source-link" href="https://thespacedevs.com/llapi" target="_blank" rel="noreferrer">
          Dados: Launch Library 2
        </a>
      </header>

      {status === "success" && next && (
        <section className="next-launch" aria-labelledby="next-title">
          {next.image && <img className="next-bg" src={next.image} alt="" aria-hidden="true" />}
          <div className="next-content">
            <span className="eyebrow" id="next-title">
              Próximo lançamento
            </span>
            <h2>{next.name}</h2>
            <p className="next-meta">
              {next.agency} · {next.rocket} · {next.locationName || next.padName}
            </p>
            <p className="next-date">{formatLaunchDate(next.net)}</p>
            <StatusBadge abbrev={next.statusAbbrev} name={next.statusName} />
            <Countdown target={next.net} now={now} />
            <button type="button" className="btn btn-primary" onClick={() => setSelected(next)}>
              Ver detalhes
            </button>
          </div>
        </section>
      )}

      <LaunchFilters
        filters={filters}
        agencies={agencies}
        statuses={statuses}
        rockets={rockets}
        favoritesCount={favoritesCount}
        statusLabelFor={statusLabel}
        onChange={setFilters}
      />

      <main>
        <div className="results-header">
          <h2>Lançamentos programados</h2>
          {status === "success" && (
            <span aria-live="polite">
              {visible.length} de {launches.length} lançamentos
            </span>
          )}
          {status === "success" && (
            <button type="button" className="btn btn-ghost btn-sm" onClick={retry}>
              <RefreshCw size={14} aria-hidden="true" /> Atualizar
            </button>
          )}
        </div>

        {status === "loading" && <LoadingGrid />}
        {status === "error" && <ErrorState message={error} onRetry={retry} />}
        {status === "success" && visible.length === 0 && (
          <EmptyState favoritesOnly={filters.favoritesOnly} onReset={() => setFilters(EMPTY_FILTERS)} />
        )}
        {status === "success" && visible.length > 0 && (
          <div className="launch-grid">
            {visible.map((launch) => (
              <LaunchCard
                key={launch.id}
                launch={launch}
                now={now}
                favorite={favorites.includes(launch.id)}
                onToggleFavorite={toggleFavorite}
                onOpen={setSelected}
              />
            ))}
          </div>
        )}
      </main>

      <footer className="footer">
        Dados fornecidos pela{" "}
        <a href="https://ll.thespacedevs.com/2.2.0/" target="_blank" rel="noreferrer">
          Launch Library 2
        </a>{" "}
        (The Space Devs). Horários exibidos no fuso do seu navegador.
      </footer>

      {selected && (
        <LaunchDetailModal
          launch={selected}
          now={now}
          favorite={favorites.includes(selected.id)}
          onToggleFavorite={toggleFavorite}
          onClose={() => setSelected(null)}
        />
      )}
    </div>
  );
}
