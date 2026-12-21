import { CONFIG } from '../data.js';
import './Connect.css';

export default function Connect() {
  return (
    <section id="connect" className="section connect" aria-labelledby="connect-title">
      <div className="container">
        <h2 id="connect-title" className="section-title">
          Connect
        </h2>

        <p className="connect__lead">
          Have a project, an idea, or an opportunity? Send me an email.
        </p>

        <a className="connect__email" href={`mailto:${CONFIG.email}`}>
          {CONFIG.email}
        </a>

        <div className="connect__links">
          <a
            className="connect__link"
            href={CONFIG.github}
            target="_blank"
            rel="noopener noreferrer"
          >
            GitHub
            <span className="connect__arrow" aria-hidden="true">
              ↗
            </span>
            <span className="sr-only"> (opens in a new tab)</span>
          </a>

          <a
            className="connect__link"
            href={CONFIG.linkedin}
            target="_blank"
            rel="noopener noreferrer"
          >
            LinkedIn
            <span className="connect__arrow" aria-hidden="true">
              ↗
            </span>
            <span className="sr-only"> (opens in a new tab)</span>
          </a>
        </div>
      </div>
    </section>
  );
}
