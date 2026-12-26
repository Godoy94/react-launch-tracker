import { Search, Star } from "lucide-react";
import type { LaunchFilters as Filters } from "../utils/launch";

interface Props {
  filters: Filters;
  agencies: string[];
  statuses: string[];
  rockets: string[];
  favoritesCount: number;
  statusLabelFor: (abbrev: string) => string;
  onChange: (next: Filters) => void;
}

export function LaunchFilters({ filters, agencies, statuses, rockets, favoritesCount, statusLabelFor, onChange }: Props) {
  return (
    <form className="filters" role="search" aria-label="Filtros de lançamentos" onSubmit={(e) => e.preventDefault()}>
      <label className="search-field">
        <Search size={18} aria-hidden="true" />
        <span className="sr-only">Buscar lançamento</span>
        <input
          type="search"
          placeholder="Buscar por missão, foguete, agência ou local"
          value={filters.search}
          onChange={(e) => onChange({ ...filters, search: e.target.value })}
        />
      </label>
      <label className="select-field">
        <span>Agência</span>
        <select value={filters.agency} onChange={(e) => onChange({ ...filters, agency: e.target.value })}>
          <option value="">Todas</option>
          {agencies.map((a) => (
            <option key={a} value={a}>
              {a}
            </option>
          ))}
        </select>
      </label>
      <label className="select-field">
        <span>Status</span>
        <select value={filters.status} onChange={(e) => onChange({ ...filters, status: e.target.value })}>
          <option value="">Todos</option>
          {statuses.map((s) => (
            <option key={s} value={s}>
              {statusLabelFor(s)}
            </option>
          ))}
        </select>
      </label>
      <label className="select-field">
        <span>Foguete</span>
        <select value={filters.rocket} onChange={(e) => onChange({ ...filters, rocket: e.target.value })}>
          <option value="">Todos</option>
          {rockets.map((r) => (
            <option key={r} value={r}>
              {r}
            </option>
          ))}
        </select>
      </label>
      <button
        type="button"
        className={`btn btn-fav ${filters.favoritesOnly ? "is-active" : ""}`}
        aria-pressed={filters.favoritesOnly}
        onClick={() => onChange({ ...filters, favoritesOnly: !filters.favoritesOnly })}
      >
        <Star size={16} aria-hidden="true" fill={filters.favoritesOnly ? "currentColor" : "none"} /> Favoritos ({favoritesCount})
      </button>
    </form>
  );
}
