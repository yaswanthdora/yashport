import { useId, useState } from 'react';
import { STACK } from '../data.js';
import './StackLayers.css';

export default function StackLayers() {
  const [activeId, setActiveId] = useState(STACK[0].id);
  const headingId = useId();
  const hintId = useId();
  const panelId = useId();

  const activeLayer = STACK.find((layer) => layer.id === activeId) ?? STACK[0];

  return (
    <div className="stack" role="group" aria-labelledby={headingId}>
      <h2 id={headingId} className="stack__heading">
        How a web app fits together
      </h2>
      <p id={hintId} className="stack__hint">
        Select a layer to see what I work with there.
      </p>

      <div className="stack__layers">
        {STACK.map((layer, index) => (
          <button
            key={layer.id}
            type="button"
            className="stack__layer"
            style={{ '--layer-index': index }}
            aria-pressed={layer.id === activeId}
            aria-controls={panelId}
            onClick={() => setActiveId(layer.id)}
          >
            <span className="stack__layer-name">{layer.name}</span>
            <span className="stack__layer-role">{layer.role}</span>
          </button>
        ))}
      </div>

      <div id={panelId} className="stack__detail" aria-live="polite" aria-atomic="true">
        <p className="stack__detail-text">{activeLayer.description}</p>
        <ul className="stack__tools" aria-label={`${activeLayer.name} tools`}>
          {activeLayer.tools.map((tool) => (
            <li key={tool} className="chip stack__chip">
              {tool}
            </li>
          ))}
        </ul>
      </div>
    </div>
  );
}
