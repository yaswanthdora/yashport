import { useEffect, useState } from 'react';
import { ORBIT_IMAGES, PROJECTS } from '../data.js';
import { getProjects } from '../services/projects.js';
import OrbitImages from './OrbitImages.jsx';
import './Projects.css';

function toProjectView(row) {
  return {
    id: row.id,
    title: row.title ?? '',
    description: row.description ?? '',
    tech: Array.isArray(row.tech) ? row.tech : [],
    demoUrl: row.demo_url ?? '',
    sourceUrl: row.source_url ?? ''
  };
}

export default function Projects() {
  const [projects, setProjects] = useState(null);

  useEffect(() => {
    let active = true;

    async function loadProjects() {
      let rows = null;

      try {
        rows = await getProjects();
      } catch {
        rows = null;
      }

      if (!active) return;

      setProjects(
        rows && rows.length > 0 ? rows.map(toProjectView) : PROJECTS
      );
    }

    loadProjects();

    return () => {
      active = false;
    };
  }, []);

  return (
    <section id="projects" className="section projects" aria-labelledby="projects-title">
      <div className="container">
        <h2 id="projects-title" className="section-title">
          Projects
        </h2>

        {projects === null ? (
          <p className="section-loading" role="status">
            Loading projects…
          </p>
        ) : (
          <div className="projects__body">
            <div className="projects__orbit" aria-hidden="true">
              <div className="projects__orbit-inner">
                <OrbitImages
                  images={ORBIT_IMAGES}
                  shape="ellipse"
                  duration={60}
                  itemSize={90}
                  responsive
                  width="100%"
                  height="auto"
                  intro={false}
                  draggable={false}
                  clickToFront={false}
                  hoverScale={1}
                  shadow={0.2}
                />
              </div>
            </div>

            <ul className="projects__list">
              {projects.map((project) => (
                <li key={project.id} className="project">
                  <h3 className="project__title">{project.title}</h3>

                  <div className="project__body">
                    <p className="project__description">{project.description}</p>

                    {project.tech.length > 0 && (
                      <ul className="project__tech" aria-label={`${project.title} technologies`}>
                        {project.tech.map((item) => (
                          <li key={item} className="chip">
                            {item}
                          </li>
                        ))}
                      </ul>
                    )}

                    {(project.demoUrl || project.sourceUrl) && (
                      <div className="project__links">
                        {project.demoUrl && (
                          <a
                            className="project__link"
                            href={project.demoUrl}
                            target="_blank"
                            rel="noopener noreferrer"
                            aria-label={`Live demo of ${project.title} (opens in a new tab)`}
                          >
                            Live demo
                            <span className="project__arrow" aria-hidden="true">
                              ↗
                            </span>
                          </a>
                        )}
                        {project.sourceUrl && (
                          <a
                            className="project__link"
                            href={project.sourceUrl}
                            target="_blank"
                            rel="noopener noreferrer"
                            aria-label={`Source code for ${project.title} (opens in a new tab)`}
                          >
                            Source code
                            <span className="project__arrow" aria-hidden="true">
                              ↗
                            </span>
                          </a>
                        )}
                      </div>
                    )}
                  </div>
                </li>
              ))}
            </ul>
          </div>
        )}
      </div>
    </section>
  );
}
