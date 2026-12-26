import { AlertTriangle, RefreshCw, Rocket, SearchX } from "lucide-react";

export function LoadingGrid() {
  return (
    <div className="launch-grid" role="status" aria-live="polite" aria-label="Carregando lançamentos">
      <span className="sr-only">Carregando lançamentos…</span>
      {Array.from({ length: 6 }, (_, i) => (
        <div key={i} className="launch-card skeleton" aria-hidden="true">
          <div className="skeleton-img" />
          <div className="skeleton-line" />
          <div className="skeleton-line short" />
        </div>
      ))}
    </div>
  );
}

export function ErrorState({ message, onRetry }: { message: string; onRetry: () => void }) {
  return (
    <div className="state-box state-error" role="alert">
      <AlertTriangle size={36} aria-hidden="true" />
      <h2>Não foi possível carregar os lançamentos</h2>
      <p>{message}</p>
      <button type="button" className="btn btn-primary" onClick={onRetry}>
        <RefreshCw size={16} aria-hidden="true" /> Tentar novamente
      </button>
    </div>
  );
}

export function EmptyState({ favoritesOnly, onReset }: { favoritesOnly: boolean; onReset: () => void }) {
  return (
    <div className="state-box" role="status">
      {favoritesOnly ? <Rocket size={36} aria-hidden="true" /> : <SearchX size={36} aria-hidden="true" />}
      <h2>{favoritesOnly ? "Nenhum favorito para mostrar" : "Nenhum lançamento encontrado"}</h2>
      <p>
        {favoritesOnly
          ? "Marque a estrela em um lançamento para acompanhá-lo aqui."
          : "Ajuste a busca ou os filtros de agência, status e foguete."}
      </p>
      <button type="button" className="btn btn-ghost" onClick={onReset}>
        Limpar filtros
      </button>
    </div>
  );
}
