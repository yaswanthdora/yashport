import { SKILLS } from '../data.js';
import './Skills.css';

export default function Skills() {
  return (
    <section id="skills" className="section skills" aria-labelledby="skills-title">
      <div className="container">
        <h2 id="skills-title" className="section-title">
          Skills
        </h2>

        <div className="skills__grid">
          {SKILLS.map((group) => (
            <div key={group.id} className="skills__group">
              <h3 className="skills__group-title">{group.title}</h3>
              <ul className="skills__chips" aria-label={`${group.title} skills`}>
                {group.items.map((skill) => (
                  <li key={skill} className="chip">
                    {skill}
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
