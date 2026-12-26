import { Star, MapPin, Rocket } from "lucide-react";
import type { Launch } from "../types/launch";
import { formatLaunchDate } from "../utils/launch";
import { Countdown } from "./Countdown";
import { StatusBadge } from "./StatusBadge";

interface Props {
  launch: Launch;
  now: number;
  favorite: boolean;
  onToggleFavorite: (id: string) => void;
  onOpen: (launch: Launch) => void;
}

export function LaunchCard({ launch, now, favorite, onToggleFavorite, onOpen }: Props) {
  return (
    <article className="launch-card">
      <button type="button" className="launch-media" onClick={() => onOpen(launch)} aria-label={`Ver detalhes de ${launch.name}`}>
        {launch.image ? (
          <img src={launch.image} alt="" loading="lazy" />
        ) : (
          <span className="launch-media-fallback" aria-hidden="true">
            <Rocket size={36} />
          </span>
        )}
        <StatusBadge abbrev={launch.statusAbbrev} name={launch.statusName} />
      </button>
      <div className="launch-body">
        <div className="launch-title-row">
          <h3>{launch.name}</h3>
          <button
            type="button"
            className={`fav-btn ${favorite ? "is-fav" : ""}`}
            aria-pressed={favorite}
            aria-label={favorite ? `Remover ${launch.name} dos favoritos` : `Favoritar ${launch.name}`}
            onClick={() => onToggleFavorite(launch.id)}
          >
            <Star size={18} aria-hidden="true" fill={favorite ? "currentColor" : "none"} />
          </button>
        </div>
        <p className="launch-agency">
          <Rocket size={14} aria-hidden="true" /> {launch.agency} · {launch.rocket}
        </p>
        <p className="launch-location">
          <MapPin size={14} aria-hidden="true" /> {launch.padName}
          {launch.locationName ? `, ${launch.locationName}` : ""}
        </p>
        <p className="launch-date">{formatLaunchDate(launch.net)}</p>
        <Countdown target={launch.net} now={now} size="sm" />
        <button type="button" className="btn btn-ghost btn-sm" onClick={() => onOpen(launch)}>
          Detalhes da missão
        </button>
      </div>
    </article>
  );
}
