import type { CSSProperties } from 'react';
import type { BackdropState } from '../shared/scoring';

type WorldBackdropProps = {
  backdrop: BackdropState;
};

export function WorldBackdrop({ backdrop }: WorldBackdropProps) {
  return (
    <section
      className={`world-backdrop environment-${backdrop.environment}`}
      data-environment={backdrop.environment}
      aria-label={`${backdrop.realmName} ${backdrop.environment} backdrop`}
      style={{ '--realm-accent': backdrop.accentColor, '--realm-energy': backdrop.energy } as CSSProperties}
    >
      <img
        className="world-art"
        src="/backgrounds/lifelog-castle-courtyard.png"
        alt="Fantasy castle background"
        draggable="false"
      />
      <div className="weather-layer" aria-hidden="true" />
      <div className="world-vignette" aria-hidden="true" />
      <div className="realm-name">
        <p className="eyebrow">Realm</p>
        <h2>{backdrop.realmName}</h2>
      </div>
    </section>
  );
}
