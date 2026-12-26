import { getCountdown, pad2 } from "../utils/launch";

export function Countdown({ target, now, size = "lg" }: { target: string; now: number; size?: "lg" | "sm" }) {
  const c = getCountdown(target, now);
  if (c.launched) {
    return (
      <span className={`countdown countdown-${size} is-launched`} role="timer" aria-label="Janela de lançamento iniciada">
        Em andamento / realizado
      </span>
    );
  }
  const units: [number, string][] = [
    [c.days, "dias"],
    [c.hours, "horas"],
    [c.minutes, "min"],
    [c.seconds, "seg"],
  ];
  return (
    <div
      className={`countdown countdown-${size}`}
      role="timer"
      aria-label={`Faltam ${c.days} dias, ${c.hours} horas, ${c.minutes} minutos e ${c.seconds} segundos`}
    >
      {units.map(([value, label]) => (
        <span key={label} className="countdown-unit" aria-hidden="true">
          <strong>{label === "dias" ? value : pad2(value)}</strong>
          <small>{label}</small>
        </span>
      ))}
    </div>
  );
}
