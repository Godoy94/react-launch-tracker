import { useEffect, useRef } from "react";
import { X, Star, MapPin, ExternalLink } from "lucide-react";
import type { Launch } from "../types/launch";
import { agencyTypeLabel, formatLaunchDate } from "../utils/launch";
import { Countdown } from "./Countdown";
import { StatusBadge } from "./StatusBadge";

interface Props {
  launch: Launch;
  now: number;
  favorite: boolean;
  onToggleFavorite: (id: string) => void;
  onClose: () => void;
}

export function LaunchDetailModal({ launch, now, favorite, onToggleFavorite, onClose }: Props) {
  const closeRef = useRef<HTMLButtonElement>(null);
  useEffect(() => {
    closeRef.current?.focus();
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [onClose]);

  const mapUrl =
    launch.latitude !== null && launch.longitude !== null
      ? `https://www.openstreetmap.org/?mlat=${launch.latitude}&mlon=${launch.longitude}#map=10/${launch.latitude}/${launch.longitude}`
      : null;

  return (
    <div className="modal-backdrop" onClick={onClose}>
      <div className="modal" role="dialog" aria-modal="true" aria-labelledby="launch-detail-title" onClick={(e) => e.stopPropagation()}>
        <button ref={closeRef} type="button" className="modal-close" onClick={onClose} aria-label="Fechar detalhes">
          <X size={20} aria-hidden="true" />
        </button>
        {launch.image && (
          <div className="modal-hero">
            <img src={launch.image} alt="" />
          </div>
        )}
        <div className="modal-body">
          <div className="modal-title-row">
            <h2 id="launch-detail-title">{launch.name}</h2>
            <StatusBadge abbrev={launch.statusAbbrev} name={launch.statusName} />
          </div>
          <Countdown target={launch.net} now={now} />

          <div className="detail-columns">
            <section aria-labelledby="mission-title">
              <h3 id="mission-title">Missão</h3>
              <p className="detail-strong">{launch.missionName}</p>
              <p className="detail-text">{launch.missionDescription || "Sem descrição disponível para esta missão."}</p>
              <dl className="meta-list">
                {launch.missionType && (
                  <div>
                    <dt>Tipo</dt>
                    <dd>{launch.missionType}</dd>
                  </div>
                )}
                {launch.orbit && (
                  <div>
                    <dt>Órbita</dt>
                    <dd>{launch.orbit}</dd>
                  </div>
                )}
              </dl>
            </section>
            <section aria-labelledby="vehicle-title">
              <h3 id="vehicle-title">Veículo e operador</h3>
              <dl className="meta-list">
                <div>
                  <dt>Foguete</dt>
                  <dd>{launch.rocket}</dd>
                </div>
                <div>
                  <dt>Agência</dt>
                  <dd>
                    {launch.agency}
                    {launch.agencyType && <small> · {agencyTypeLabel(launch.agencyType)}</small>}
                  </dd>
                </div>
                <div>
                  <dt>Decolagem (NET)</dt>
                  <dd>{formatLaunchDate(launch.net)}</dd>
                </div>
                <div>
                  <dt>Janela</dt>
                  <dd>
                    {formatLaunchDate(launch.windowStart)} → {formatLaunchDate(launch.windowEnd)}
                  </dd>
                </div>
                {launch.probability !== null && (
                  <div>
                    <dt>Probabilidade</dt>
                    <dd>{launch.probability}%</dd>
                  </div>
                )}
              </dl>
            </section>
          </div>

          <section aria-labelledby="pad-title" className="pad-section">
            <h3 id="pad-title">Base de lançamento</h3>
            <p className="detail-strong">
              <MapPin size={16} aria-hidden="true" /> {launch.padName || "Plataforma não informada"}
            </p>
            <p className="detail-text">{launch.locationName}</p>
            {launch.latitude !== null && launch.longitude !== null && (
              <p className="detail-text">
                Coordenadas: {launch.latitude.toFixed(4)}, {launch.longitude.toFixed(4)}
              </p>
            )}
          </section>

          {launch.statusDescription && <p className="status-note">Status: {launch.statusDescription}</p>}

          <div className="modal-actions">
            <button type="button" className={`btn btn-fav ${favorite ? "is-active" : ""}`} aria-pressed={favorite} onClick={() => onToggleFavorite(launch.id)}>
              <Star size={16} aria-hidden="true" fill={favorite ? "currentColor" : "none"} />
              {favorite ? "Remover dos favoritos" : "Salvar nos favoritos"}
            </button>
            {mapUrl && (
              <a className="btn btn-ghost" href={mapUrl} target="_blank" rel="noreferrer">
                <ExternalLink size={16} aria-hidden="true" /> Ver base no mapa
              </a>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
