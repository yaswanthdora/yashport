import { useCallback, useState } from 'react';
import { CONFIG } from '../data.js';
import ParticleText from './ParticleText.jsx';
import ShapeWaves from './ShapeWaves.jsx';
import StackLayers from './StackLayers.jsx';
import './Hero.css';

export default function Hero({ colors }) {
  const [wavesUnavailable, setWavesUnavailable] = useState(false);

  // If WebGPU cannot start, drop the effect and let the plain theme background show.
  const handleWavesError = useCallback(() => setWavesUnavailable(true), []);

  return (
    <section className="hero" aria-labelledby="hero-title">
      <div className="hero__waves" aria-hidden="true">
        {!wavesUnavailable && (
          <ShapeWaves
            backgroundColor={colors.background}
            color={colors.border}
            hoverColor={colors.accent}
            shapes="mixed"
            cellSize={12}
            fade={0.35}
            glow={0}
            onError={handleWavesError}
          />
        )}
      </div>

      <div className="container hero__inner">
        <div className="hero__intro">
          <h1 id="hero-title" className="hero__title">
            <span className="sr-only">{CONFIG.name}</span>
            <span className="hero__particle-wrap" aria-hidden="true">
              <ParticleText
                className="hero__particle"
                text={CONFIG.name}
                color={colors.text}
                highlightColor={colors.accent}
                trigger="hover"
                fontFamily="Bricolage Grotesque"
                fontWeight={800}
                glow={false}
                style={{ height: 200, minHeight: 200 }}
              />
            </span>
          </h1>

          <p className="hero__lead">
            Full-stack developer building web apps with Python and JavaScript. Now learning machine
            learning and data science.
          </p>

          <div className="hero__actions">
            <a className="btn btn--primary" href="#projects">
              See my projects
            </a>
            <a className="btn btn--outline" href="#connect">
              Get in touch
            </a>
          </div>
        </div>

        <div className="hero__stack">
          <StackLayers />
        </div>
      </div>
    </section>
  );
}
