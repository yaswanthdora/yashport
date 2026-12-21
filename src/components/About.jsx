import { Component, useCallback, useState } from 'react';
import { ABOUT, CONFIG } from '../data.js';
import ModelViewer from './ModelViewer.jsx';
import './About.css';

// Keeps a failed or unsupported 3D load from taking down the page.
class ModelErrorBoundary extends Component {
  state = { failed: false };

  static getDerivedStateFromError() {
    return { failed: true };
  }

  componentDidCatch() {
    this.props.onError?.();
  }

  render() {
    if (this.state.failed) {
      return (
        <div className="about__model-fallback">
          The 3D model could not be loaded right now.
        </div>
      );
    }

    return this.props.children;
  }
}

const PROFILE_INITIALS = CONFIG.name
  .split(/\s+/)
  .map((word) => word[0])
  .slice(0, 3)
  .join('');

export default function About() {
  const [modelState, setModelState] = useState('loading');
  const [photoFailed, setPhotoFailed] = useState(false);

  const handleModelLoaded = useCallback(() => setModelState('ready'), []);
  const handleModelError = useCallback(() => setModelState('error'), []);

  return (
    <section id="about" className="section about" aria-labelledby="about-title">
      <div className="container">
        <h2 id="about-title" className="section-title">
          About me
        </h2>

        <div className="about__grid">
          <div className="about__intro">
            <div className="about__copy">
              {ABOUT.paragraphs.map((paragraph) => (
                <p key={paragraph}>{paragraph}</p>
              ))}
            </div>

            <ul className="about__interests" aria-label="Interests">
              {ABOUT.interests.map((interest) => (
                <li key={interest.title} className="about__interest">
                  <h3 className="about__interest-title">{interest.title}</h3>
                  <p className="about__interest-text">{interest.description}</p>
                </li>
              ))}
            </ul>
          </div>

          <div className="about__visual">
            <figure className="about__profile">
              <div className="about__profile-frame">
                {photoFailed ? (
                  <div
                    className="about__profile-fallback"
                    role="img"
                    aria-label={CONFIG.name}
                  >
                    <span className="about__profile-initials" aria-hidden="true">
                      {PROFILE_INITIALS}
                    </span>
                    <span className="about__profile-note" aria-hidden="true">
                      Photo unavailable
                    </span>
                  </div>
                ) : (
                  <img
                    className="about__profile-image"
                    src={CONFIG.profileImage}
                    alt={CONFIG.name}
                    width={800}
                    height={1000}
                    loading="lazy"
                    decoding="async"
                    onError={() => setPhotoFailed(true)}
                  />
                )}
              </div>
              <figcaption className="about__profile-caption">
                The person behind the code
              </figcaption>
            </figure>

            <div className="about__viewer">
              <div className="about__model" role="img" aria-label="A rotating 3D model">
                <ModelErrorBoundary onError={handleModelError}>
                  <ModelViewer
                    url={CONFIG.modelUrl}
                    width="100%"
                    height={360}
                    autoRotate
                    zoom={false}
                    className="about__model-canvas"
                    onModelLoaded={handleModelLoaded}
                  />
                </ModelErrorBoundary>
              </div>

              {modelState === 'loading' && (
                <div className="about__model-status" role="status">
                  Loading 3D model…
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
