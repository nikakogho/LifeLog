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
  { x: '10%', delay: '-3.9s', duration: '3.3s', drift: '9px', distance: '96vh', size: '4px' },
  { x: '25%', delay: '-4.6s', duration: '3.1s', drift: '12px', distance: '98vh', size: '5px' },
  { x: '39%', delay: '-4.2s', duration: '2.9s', drift: '10px', distance: '88vh', size: '4px' },
  { x: '54%', delay: '-4.9s', duration: '3.4s', drift: '13px', distance: '102vh', size: '5px' },
  { x: '69%', delay: '-4.4s', duration: '3.2s', drift: '8px', distance: '90vh', size: '4px' },
  { x: '78%', delay: '-5.1s', duration: '2.8s', drift: '12px', distance: '99vh', size: '5px' },
  { x: '92%', delay: '-4.8s', duration: '3.5s', drift: '9px', distance: '94vh', size: '4px' },
];

const RAIN_SPLASHES = [
  { x: '18%', y: '69%', delay: '-0.7s', duration: '1.55s', scale: '0.92', tilt: '-5deg' },
  { x: '30%', y: '76%', delay: '-1.1s', duration: '1.7s', scale: '1.18', tilt: '2deg' },
  { x: '47%', y: '70%', delay: '-0.2s', duration: '1.48s', scale: '1', tilt: '-2deg' },
  { x: '58%', y: '67%', delay: '-1.8s', duration: '1.84s', scale: '1.08', tilt: '4deg' },
  { x: '72%', y: '65%', delay: '-0.4s', duration: '1.62s', scale: '0.96', tilt: '-3deg' },
  { x: '84%', y: '65%', delay: '-1.3s', duration: '1.74s', scale: '0.9', tilt: '3deg' },
  { x: '22%', y: '82%', delay: '-1.6s', duration: '1.58s', scale: '1.2', tilt: '5deg' },
  { x: '40%', y: '73%', delay: '-0.9s', duration: '1.44s', scale: '0.98', tilt: '-4deg' },
  { x: '64%', y: '70%', delay: '-1.9s', duration: '1.68s', scale: '0.94', tilt: '2deg' },
  { x: '91%', y: '64%', delay: '-1.2s', duration: '1.52s', scale: '0.92', tilt: '-2deg' },
  { x: '12%', y: '78%', delay: '-1.4s', duration: '1.64s', scale: '0.86', tilt: '4deg' },
  { x: '36%', y: '66%', delay: '-0.5s', duration: '1.5s', scale: '0.82', tilt: '-3deg' },
  { x: '53%', y: '76%', delay: '-1.5s', duration: '1.72s', scale: '1.06', tilt: '3deg' },
  { x: '79%', y: '67%', delay: '-0.8s', duration: '1.6s', scale: '0.98', tilt: '-4deg' },
];

const EMBERS = [
  { x: '8%', y: '72%', delay: '-0.2s', duration: '5.2s', drift: '28px', size: '3px' },
  { x: '14%', y: '62%', delay: '-2.8s', duration: '6.4s', drift: '38px', size: '4px' },
  { x: '22%', y: '82%', delay: '-4.1s', duration: '5.7s', drift: '22px', size: '3px' },
  { x: '34%', y: '70%', delay: '-1.3s', duration: '6s', drift: '32px', size: '4px' },
  { x: '46%', y: '88%', delay: '-3.6s', duration: '5.4s', drift: '24px', size: '3px' },
  { x: '58%', y: '78%', delay: '-0.9s', duration: '6.7s', drift: '35px', size: '4px' },
  { x: '72%', y: '84%', delay: '-5.2s', duration: '6.2s', drift: '26px', size: '3px' },
  { x: '86%', y: '68%', delay: '-2.2s', duration: '5.6s', drift: '30px', size: '4px' },
  { x: '94%', y: '74%', delay: '-4.7s', duration: '6.5s', drift: '18px', size: '3px' },
];

export function WorldBackdrop({ backdrop, scene }: WorldBackdropProps) {
  const shouldShowRain = scene.ambientEffect === 'rain' || backdrop.environment === 'rainy';
  const shouldShowEmbers = scene.ambientEffect === 'embers';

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
        {shouldShowRain ? (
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
                    '--splash-scale': splash.scale,
                    '--splash-tilt': splash.tilt,
                  } as CSSProperties
                }
              >
                <span className="splash-impact" />
                <span className="splash-ring splash-ring-primary" />
                <span className="splash-ring splash-ring-secondary" />
                <span className="splash-crown" />
                <span className="splash-droplet splash-droplet-far-left" />
                <span className="splash-droplet splash-droplet-left" />
                <span className="splash-droplet splash-droplet-center" />
                <span className="splash-droplet splash-droplet-right" />
                <span className="splash-droplet splash-droplet-far-right" />
                <span className="splash-mist" />
              </span>
            ))}
          </div>
        ) : null}
        {shouldShowEmbers ? (
          <div className="ember-field">
            {EMBERS.map((ember, index) => (
              <span
                className="ember-spark"
                key={`ember-${ember.x}-${index}`}
                style={
                  {
                    '--ember-x': ember.x,
                    '--ember-y': ember.y,
                    '--ember-delay': ember.delay,
                    '--ember-duration': ember.duration,
                    '--ember-drift': ember.drift,
                    '--ember-size': ember.size,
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
