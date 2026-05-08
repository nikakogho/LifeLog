import type { CSSProperties } from 'react';
import type { BackdropState } from '../shared/scoring';
import type { WorldScene } from '../shared/worldScenes';

type WorldBackdropProps = {
  backdrop: BackdropState;
  scene: WorldScene;
};

const RAIN_DROPS = [
  { x: '6%', delay: '-0.3s', duration: '2.9s', drift: '14px', distance: '98vh', size: '5px' },
  { x: '14%', delay: '-1.7s', duration: '3.4s', drift: '10px', distance: '94vh', size: '4px' },
  { x: '21%', delay: '-0.9s', duration: '2.7s', drift: '15px', distance: '101vh', size: '5px' },
  { x: '28%', delay: '-2.4s', duration: '3.7s', drift: '8px', distance: '86vh', size: '4px' },
  { x: '35%', delay: '-1.1s', duration: '3.1s', drift: '13px', distance: '92vh', size: '5px' },
  { x: '43%', delay: '-3.2s', duration: '3.8s', drift: '11px', distance: '97vh', size: '4px' },
  { x: '51%', delay: '-0.6s', duration: '2.8s', drift: '15px', distance: '91vh', size: '5px' },
  { x: '58%', delay: '-2.1s', duration: '3.5s', drift: '9px', distance: '103vh', size: '4px' },
  { x: '66%', delay: '-1.3s', duration: '3s', drift: '12px', distance: '95vh', size: '5px' },
  { x: '73%', delay: '-2.9s', duration: '3.9s', drift: '7px', distance: '88vh', size: '4px' },
  { x: '81%', delay: '-0.8s', duration: '3.2s', drift: '13px', distance: '100vh', size: '5px' },
  { x: '89%', delay: '-2.6s', duration: '3.6s', drift: '10px', distance: '93vh', size: '4px' },
  { x: '96%', delay: '-1.5s', duration: '2.6s', drift: '14px', distance: '90vh', size: '5px' },
];

const RAIN_SPLASHES = [
  { x: '18%', y: '69%', delay: '-0.7s', duration: '2.8s' },
  { x: '30%', y: '76%', delay: '-2.1s', duration: '3.4s' },
  { x: '47%', y: '70%', delay: '-1.2s', duration: '3s' },
  { x: '58%', y: '83%', delay: '-2.8s', duration: '3.6s' },
  { x: '72%', y: '78%', delay: '-0.4s', duration: '2.9s' },
  { x: '84%', y: '65%', delay: '-1.9s', duration: '3.3s' },
];

export function WorldBackdrop({ backdrop, scene }: WorldBackdropProps) {
  return (
    <section
      className={`world-backdrop environment-${backdrop.environment} scene-${scene.id}`}
      data-scene={scene.id}
      data-environment={backdrop.environment}
      aria-label={`${scene.name} ${backdrop.environment} backdrop`}
      style={{ '--realm-accent': backdrop.accentColor, '--realm-energy': backdrop.energy } as CSSProperties}
    >
      <img
        className="world-art"
        src={scene.backgroundUrl}
        alt={scene.backgroundAlt}
        draggable="false"
      />
      <div className="weather-layer" aria-hidden="true">
        {backdrop.environment === 'rainy' ? (
          <div className="rain-field">
            {RAIN_DROPS.map((drop, index) => (
              <span
                className="rain-drop"
                key={`drop-${drop.x}-${index}`}
                style={
                  {
                    '--drop-x': drop.x,
                    '--drop-delay': drop.delay,
                    '--drop-duration': drop.duration,
                    '--drop-drift': drop.drift,
                    '--drop-distance': drop.distance,
                    '--drop-size': drop.size,
                  } as CSSProperties
                }
              />
            ))}
            {RAIN_SPLASHES.map((splash, index) => (
              <span
                className="rain-splash"
                key={`splash-${splash.x}-${index}`}
                style={
                  {
                    '--splash-x': splash.x,
                    '--splash-y': splash.y,
                    '--splash-delay': splash.delay,
                    '--splash-duration': splash.duration,
                  } as CSSProperties
                }
              />
            ))}
          </div>
        ) : null}
      </div>
      <div className="world-vignette" aria-hidden="true" />
      <div className="realm-name">
        <p className="eyebrow">Realm</p>
        <h2>{scene.name}</h2>
      </div>
    </section>
  );
}
