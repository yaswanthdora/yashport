import { useEffect, useState } from 'react';
import { SKILLS } from '../data.js';
import { getSkills } from '../services/skills.js';
import './Skills.css';

function toSkillGroups(rows) {
  const groups = new Map();

  for (const row of rows) {
    const title = row.group_name;

    if (!groups.has(title)) {
      groups.set(title, { id: title, title, items: [] });
    }

    groups.get(title).items.push(row.skill_name);
  }

  return Array.from(groups.values());
}

export default function Skills() {
  const [skillGroups, setSkillGroups] = useState(null);

  useEffect(() => {
    let active = true;

    async function loadSkills() {
      let rows = null;

      try {
        rows = await getSkills();
      } catch {
        rows = null;
      }

      if (!active) return;

      setSkillGroups(
        rows && rows.length > 0 ? toSkillGroups(rows) : SKILLS
      );
    }

    loadSkills();

    return () => {
      active = false;
    };
  }, []);

  return (
    <section id="skills" className="section skills" aria-labelledby="skills-title">
      <div className="container">
        <h2 id="skills-title" className="section-title">
          Skills
        </h2>

        {skillGroups === null ? (
          <p className="section-loading" role="status">
            Loading skills…
          </p>
        ) : (
          <div className="skills__grid">
            {skillGroups.map((group) => (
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
        )}
      </div>
    </section>
  );
}
