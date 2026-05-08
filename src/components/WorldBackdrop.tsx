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
      <svg className="world-art" viewBox="0 0 1600 1000" role="img" aria-label="Fantasy castle background">
        <defs>
          <linearGradient id="sky" x1="0" x2="0" y1="0" y2="1">
            <stop offset="0%" stopColor="#08111d" />
            <stop offset="52%" stopColor="#13253a" />
            <stop offset="100%" stopColor="#07100e" />
          </linearGradient>
          <linearGradient id="stone" x1="0" x2="0" y1="0" y2="1">
            <stop offset="0%" stopColor="#3b4750" />
            <stop offset="100%" stopColor="#10171d" />
          </linearGradient>
          <radialGradient id="portal" cx="50%" cy="50%" r="58%">
            <stop offset="0%" stopColor={backdrop.accentColor} stopOpacity="0.78" />
            <stop offset="72%" stopColor={backdrop.accentColor} stopOpacity="0.12" />
            <stop offset="100%" stopColor="#07100e" stopOpacity="0" />
          </radialGradient>
        </defs>
        <rect width="1600" height="1000" fill="url(#sky)" />
        <circle className="world-moon" cx="1185" cy="154" r="92" />
        <path className="far-mountain" d="M0 590 180 330l154 214 168-282 164 292 160-240 212 306 184-248 222 302 156-220v546H0z" />
        <path className="near-pines" d="M0 675c92-70 178-88 258-54 88-72 184-74 288-8 96-82 206-88 330-18 92-76 214-78 366-4 112-76 230-70 358 18v391H0z" />
        <g className="castle" transform="translate(450 205)">
          <ellipse cx="350" cy="650" rx="430" ry="82" className="castle-shadow" />
          <path className="castle-wall" d="M84 662V324h58v-76h72v76h88v-94h78v94h106v-94h78v94h92v-76h72v76h58v338z" />
          <path className="castle-keep" d="M244 662V226h70v-68h72v68h70v-68h72v68h70v436z" />
          <path className="roof" d="M224 226 351 74l128 152zM513 226 641 74l127 152zM72 324l108-130 108 130zM612 324l108-130 108 130z" />
          <rect x="322" y="500" width="116" height="162" rx="58" className="gate" />
          <path className="banner" d="M364 236h98v226l-49-34-49 34z" />
          <circle cx="380" cy="565" r="92" fill="url(#portal)" />
          <g className="windows">
            <rect x="160" y="392" width="32" height="54" rx="16" />
            <rect x="604" y="392" width="32" height="54" rx="16" />
            <rect x="338" y="302" width="30" height="52" rx="15" />
            <rect x="492" y="302" width="30" height="52" rx="15" />
          </g>
        </g>
        <path className="foreground" d="M0 840c190-84 338-90 520-34 164 50 272 42 418-20 158-68 324-70 662 26v188H0z" />
      </svg>
      <div className="weather-layer" aria-hidden="true" />
      <div className="world-vignette" aria-hidden="true" />
      <div className="realm-name">
        <p className="eyebrow">Realm</p>
        <h2>{backdrop.realmName}</h2>
      </div>
    </section>
  );
}
