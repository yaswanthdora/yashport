import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext.jsx';
import { PROJECTS, SKILLS } from '../data.js';
import { supabase } from '../lib/supabase.js';
import {
  addProject,
  deleteProject,
  getProjects,
  updateProject
} from '../services/projects.js';
import {
  addSkill,
  deleteSkill,
  getSkills,
  updateSkill
} from '../services/skills.js';
import './AuthPages.css';
import './Admin.css';

const EMPTY_PROJECT_FORM = {
  title: '',
  description: '',
  tech: '',
  demoUrl: '',
  sourceUrl: '',
  sortOrder: '0',
  image: null
};

const EMPTY_SKILL_FORM = {
  groupName: '',
  skillName: '',
  sortOrder: '0'
};

function parseSortOrder(value) {
  const text = String(value).trim();
  if (text === '') return 0;
  const number = Number(text);
  return Number.isInteger(number) ? number : null;
}

function getErrorMessage(error, fallback) {
  return typeof error?.message === 'string' && error.message.trim()
    ? error.message
    : fallback;
}

function buildProjectImportRows() {
  return PROJECTS.map((project, index) => ({
    title: project.title,
    description: project.description,
    tech: project.tech ?? [],
    demo_url: project.demoUrl || null,
    source_url: project.sourceUrl || null,
    image_url: null,
    sort_order: index
  }));
}

function buildSkillImportRows() {
  const rows = [];
  let order = 0;

  for (const group of SKILLS) {
    for (const item of group.items) {
      rows.push({
        group_name: group.title,
        skill_name: item,
        sort_order: order
      });
      order += 1;
    }
  }

  return rows;
}

async function uploadProjectImage(file) {
  const dot = file.name.lastIndexOf('.');
  const extension = dot > -1 ? file.name.slice(dot).toLowerCase() : '';
  const path = `${crypto.randomUUID()}${extension}`;

  const { error } = await supabase.storage
    .from('project-images')
    .upload(path, file, { cacheControl: '3600', upsert: false });

  if (error) {
    throw new Error(`Image upload failed: ${error.message}`);
  }

  const { data } = supabase.storage.from('project-images').getPublicUrl(path);
  if (!data?.publicUrl) {
    throw new Error('Image upload failed: Supabase did not return a public URL.');
  }

  return data.publicUrl;
}

export default function Admin() {
  const { user, signOut } = useAuth();
  const navigate = useNavigate();

  const [activeTab, setActiveTab] = useState('projects');
  const [projects, setProjects] = useState([]);
  const [skills, setSkills] = useState([]);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState('');

  const [signingOut, setSigningOut] = useState(false);
  const [signOutError, setSignOutError] = useState('');

  const [importing, setImporting] = useState(false);
  const [importNotice, setImportNotice] = useState('');
  const [importError, setImportError] = useState('');

  // Project form state. The same form adds a project or edits the selected one.
  const [projectForm, setProjectForm] = useState(EMPTY_PROJECT_FORM);
  const [editingProjectId, setEditingProjectId] = useState(null);
  const [projectSaving, setProjectSaving] = useState(false);
  const [projectDeletingId, setProjectDeletingId] = useState(null);
  const [projectError, setProjectError] = useState('');
  const [projectNotice, setProjectNotice] = useState('');
  const projectFileInputRef = useRef(null);

  // Add-skill form state.
  const [skillForm, setSkillForm] = useState(EMPTY_SKILL_FORM);
  const [skillSaving, setSkillSaving] = useState(false);
  const [skillError, setSkillError] = useState('');
  const [skillNotice, setSkillNotice] = useState('');

  // Inline edit state for one skill row at a time.
  const [editingSkillId, setEditingSkillId] = useState(null);
  const [skillDraft, setSkillDraft] = useState({
    skillName: '',
    groupName: '',
    sortOrder: '0'
  });
  const [skillUpdating, setSkillUpdating] = useState(false);
  const [skillDeletingId, setSkillDeletingId] = useState(null);

  const loadAll = useCallback(async () => {
    setLoading(true);
    setLoadError('');

    try {
      const [projectRows, skillRows] = await Promise.all([
        getProjects(),
        getSkills()
      ]);
      setProjects(projectRows);
      setSkills(skillRows);
    } catch (error) {
      setLoadError(
        getErrorMessage(error, 'Could not load projects and skills from Supabase.')
      );
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadAll();
  }, [loadAll]);

  async function refreshProjects() {
    const rows = await getProjects();
    setProjects(rows);
  }

  async function refreshSkills() {
    const rows = await getSkills();
    setSkills(rows);
  }

  const editingProject = useMemo(
    () => projects.find((project) => project.id === editingProjectId) ?? null,
    [projects, editingProjectId]
  );

  const groupedSkills = useMemo(() => {
    const groups = new Map();

    for (const skill of skills) {
      if (!groups.has(skill.group_name)) {
        groups.set(skill.group_name, []);
      }
      groups.get(skill.group_name).push(skill);
    }

    return Array.from(groups, ([groupName, items]) => ({ groupName, items }));
  }, [skills]);

  const groupNames = useMemo(
    () => groupedSkills.map((group) => group.groupName),
    [groupedSkills]
  );

  async function handleSignOut() {
    setSignOutError('');
    setSigningOut(true);

    try {
      await signOut();
      navigate('/login', { replace: true });
    } catch (error) {
      setSignOutError(
        getErrorMessage(error, 'Could not sign out. Please try again.')
      );
      setSigningOut(false);
    }
  }

  async function handleImport() {
    setImportError('');
    setImportNotice('');
    setImporting(true);

    try {
      const [currentProjects, currentSkills] = await Promise.all([
        getProjects(),
        getSkills()
      ]);

      if (currentProjects.length > 0 || currentSkills.length > 0) {
        const warning = [
          'These tables already have rows:',
          `- projects: ${currentProjects.length}`,
          `- skills: ${currentSkills.length}`,
          '',
          'Import from data.js will add new rows and can create duplicates. Continue?'
        ].join('\n');

        if (!window.confirm(warning)) {
          return;
        }
      }

      const projectRows = buildProjectImportRows();
      const skillRows = buildSkillImportRows();

      if (projectRows.length === 0 && skillRows.length === 0) {
        setImportNotice('data.js has no projects or skills to import.');
        return;
      }

      for (const project of projectRows) {
        await addProject(project);
      }
      for (const skill of skillRows) {
        await addSkill(skill);
      }

      await loadAll();
      setImportNotice(
        `Imported ${projectRows.length} ${
          projectRows.length === 1 ? 'project' : 'projects'
        } and ${skillRows.length} ${
          skillRows.length === 1 ? 'skill' : 'skills'
        } from data.js.`
      );
    } catch (error) {
      setImportError(
        `${getErrorMessage(
          error,
          'Could not import from data.js.'
        )} Some rows may already have been added. Reload the page to check.`
      );
    } finally {
      setImporting(false);
    }
  }

  function updateProjectForm(field, value) {
    setProjectForm((current) => ({ ...current, [field]: value }));
  }

  function resetProjectForm() {
    setProjectForm(EMPTY_PROJECT_FORM);
    setEditingProjectId(null);
    if (projectFileInputRef.current) {
      projectFileInputRef.current.value = '';
    }
  }

  function startEditProject(project) {
    setProjectError('');
    setProjectNotice('');
    setEditingProjectId(project.id);
    setProjectForm({
      title: project.title ?? '',
      description: project.description ?? '',
      tech: Array.isArray(project.tech) ? project.tech.join(', ') : '',
      demoUrl: project.demo_url ?? '',
      sourceUrl: project.source_url ?? '',
      sortOrder: String(project.sort_order ?? 0),
      image: null
    });
    if (projectFileInputRef.current) {
      projectFileInputRef.current.value = '';
    }
  }

  async function handleProjectSubmit(event) {
    event.preventDefault();
    setProjectError('');
    setProjectNotice('');

    const title = projectForm.title.trim();
    if (!title) {
      setProjectError('Title is required.');
      return;
    }

    if (projectForm.image && !projectForm.image.type.startsWith('image/')) {
      setProjectError('Choose an image file for the project image.');
      return;
    }

    const sortOrder = parseSortOrder(projectForm.sortOrder);
    if (sortOrder === null) {
      setProjectError('Sort order must be a whole number.');
      return;
    }

    const wasEditing = editingProjectId !== null;
    setProjectSaving(true);

    let saved = false;

    try {
      let imageUrl = editingProject?.image_url ?? null;
      if (projectForm.image) {
        imageUrl = await uploadProjectImage(projectForm.image);
      }

      const payload = {
        title,
        description: projectForm.description.trim(),
        tech: projectForm.tech
          .split(',')
          .map((item) => item.trim())
          .filter(Boolean),
        demo_url: projectForm.demoUrl.trim() || null,
        source_url: projectForm.sourceUrl.trim() || null,
        image_url: imageUrl,
        sort_order: sortOrder
      };

      if (wasEditing) {
        await updateProject(editingProjectId, payload);
      } else {
        await addProject(payload);
      }
      saved = true;
    } catch (error) {
      setProjectError(
        getErrorMessage(
          error,
          wasEditing ? 'Could not update the project.' : 'Could not add the project.'
        )
      );
    }

    if (saved) {
      resetProjectForm();

      try {
        await refreshProjects();
        setProjectNotice(wasEditing ? 'Project updated.' : 'Project added.');
      } catch (error) {
        setProjectError(
          `The project was saved, but the list could not be refreshed. Reload the page to see it. ${getErrorMessage(
            error,
            ''
          )}`.trim()
        );
      }
    }

    setProjectSaving(false);
  }

  async function handleDeleteProject(project) {
    const confirmed = window.confirm(
      `Delete the project "${project.title}"? This cannot be undone.`
    );
    if (!confirmed) return;

    setProjectError('');
    setProjectNotice('');
    setProjectDeletingId(project.id);

    try {
      await deleteProject(project.id);
    } catch (error) {
      setProjectError(getErrorMessage(error, 'Could not delete the project.'));
      setProjectDeletingId(null);
      return;
    }

    if (editingProjectId === project.id) {
      resetProjectForm();
    }

    try {
      await refreshProjects();
      setProjectNotice('Project deleted.');
    } catch (error) {
      setProjectError(
        `The project was deleted, but the list could not be refreshed. Reload the page to see the change. ${getErrorMessage(
          error,
          ''
        )}`.trim()
      );
    }

    setProjectDeletingId(null);
  }

  function updateSkillForm(field, value) {
    setSkillForm((current) => ({ ...current, [field]: value }));
  }

  function updateSkillDraft(field, value) {
    setSkillDraft((current) => ({ ...current, [field]: value }));
  }

  async function handleAddSkill(event) {
    event.preventDefault();
    setSkillError('');
    setSkillNotice('');

    const groupName = skillForm.groupName.trim();
    const skillName = skillForm.skillName.trim();
    const sortOrder = parseSortOrder(skillForm.sortOrder);

    if (!groupName) {
      setSkillError('Group is required.');
      return;
    }
    if (!skillName) {
      setSkillError('Skill name is required.');
      return;
    }
    if (sortOrder === null) {
      setSkillError('Sort order must be a whole number.');
      return;
    }

    setSkillSaving(true);

    try {
      await addSkill({
        group_name: groupName,
        skill_name: skillName,
        sort_order: sortOrder
      });
    } catch (error) {
      setSkillError(getErrorMessage(error, 'Could not add the skill.'));
      setSkillSaving(false);
      return;
    }

    setSkillForm(EMPTY_SKILL_FORM);

    try {
      await refreshSkills();
      setSkillNotice('Skill added.');
    } catch (error) {
      setSkillError(
        `The skill was saved, but the list could not be refreshed. Reload the page to see it. ${getErrorMessage(
          error,
          ''
        )}`.trim()
      );
    }

    setSkillSaving(false);
  }

  function startEditSkill(skill) {
    setSkillError('');
    setSkillNotice('');
    setEditingSkillId(skill.id);
    setSkillDraft({
      skillName: skill.skill_name ?? '',
      groupName: skill.group_name ?? '',
      sortOrder: String(skill.sort_order ?? 0)
    });
  }

  function cancelEditSkill() {
    setEditingSkillId(null);
    setSkillDraft({ skillName: '', groupName: '', sortOrder: '0' });
  }

  async function handleUpdateSkill(event, skillId) {
    event.preventDefault();
    setSkillError('');
    setSkillNotice('');

    const groupName = skillDraft.groupName.trim();
    const skillName = skillDraft.skillName.trim();
    const sortOrder = parseSortOrder(skillDraft.sortOrder);

    if (!groupName) {
      setSkillError('Group is required.');
      return;
    }
    if (!skillName) {
      setSkillError('Skill name is required.');
      return;
    }
    if (sortOrder === null) {
      setSkillError('Sort order must be a whole number.');
      return;
    }

    setSkillUpdating(true);

    try {
      await updateSkill(skillId, {
        group_name: groupName,
        skill_name: skillName,
        sort_order: sortOrder
      });
    } catch (error) {
      setSkillError(getErrorMessage(error, 'Could not update the skill.'));
      setSkillUpdating(false);
      return;
    }

    cancelEditSkill();

    try {
      await refreshSkills();
      setSkillNotice('Skill updated.');
    } catch (error) {
      setSkillError(
        `The skill was saved, but the list could not be refreshed. Reload the page to see it. ${getErrorMessage(
          error,
          ''
        )}`.trim()
      );
    }

    setSkillUpdating(false);
  }

  async function handleDeleteSkill(skill) {
    const confirmed = window.confirm(
      `Delete the skill "${skill.skill_name}" from "${skill.group_name}"?`
    );
    if (!confirmed) return;

    setSkillError('');
    setSkillNotice('');
    setSkillDeletingId(skill.id);

    try {
      await deleteSkill(skill.id);
    } catch (error) {
      setSkillError(getErrorMessage(error, 'Could not delete the skill.'));
      setSkillDeletingId(null);
      return;
    }

    if (editingSkillId === skill.id) {
      cancelEditSkill();
    }

    try {
      await refreshSkills();
      setSkillNotice('Skill deleted.');
    } catch (error) {
      setSkillError(
        `The skill was deleted, but the list could not be refreshed. Reload the page to see the change. ${getErrorMessage(
          error,
          ''
        )}`.trim()
      );
    }

    setSkillDeletingId(null);
  }

  const projectBusy = projectSaving || projectDeletingId !== null;
  const skillBusy =
    skillSaving || skillUpdating || skillDeletingId !== null;

  return (
    <div className="auth-page">
      <header className="auth-header">
        <div className="container auth-header__inner">
          <Link className="auth-header__brand" to="/" aria-label="Yaswanth, back to portfolio">
            Yaswanth
          </Link>
          <Link className="auth-header__back" to="/">
            Back to portfolio
          </Link>
        </div>
      </header>

      <main id="main-content" className="container admin-main">
        <div className="admin-top">
          <div>
            <p className="auth-card__eyebrow">Admin</p>
            <h1 className="admin-title">Dashboard</h1>
            <p className="admin-account">
              Signed in as <strong>{user?.email}</strong>
            </p>
          </div>

          <div className="admin-top__actions">
            <button
              type="button"
              className="admin-button admin-button--accent"
              onClick={handleImport}
              disabled={importing || loading}
            >
              {importing ? 'Importing…' : 'Import from data.js'}
            </button>
            <button
              type="button"
              className="admin-button"
              onClick={handleSignOut}
              disabled={signingOut}
            >
              {signingOut ? 'Signing out…' : 'Sign out'}
            </button>
          </div>
        </div>

        {signOutError && (
          <p className="admin-alert admin-alert--error" role="alert">
            {signOutError}
          </p>
        )}
        {importError && (
          <p className="admin-alert admin-alert--error" role="alert">
            {importError}
          </p>
        )}
        {importNotice && (
          <p className="admin-alert admin-alert--success" role="status">
            {importNotice}
          </p>
        )}

        <div className="admin-tabs" role="tablist" aria-label="Dashboard sections">
          <button
            type="button"
            role="tab"
            id="tab-projects"
            className={`admin-tab${activeTab === 'projects' ? ' admin-tab--active' : ''}`}
            aria-selected={activeTab === 'projects'}
            aria-controls="panel-projects"
            onClick={() => setActiveTab('projects')}
          >
            Projects
            <span className="admin-tab__count">{projects.length}</span>
          </button>
          <button
            type="button"
            role="tab"
            id="tab-skills"
            className={`admin-tab${activeTab === 'skills' ? ' admin-tab--active' : ''}`}
            aria-selected={activeTab === 'skills'}
            aria-controls="panel-skills"
            onClick={() => setActiveTab('skills')}
          >
            Skills
            <span className="admin-tab__count">{skills.length}</span>
          </button>
        </div>

        {loading ? (
          <p className="admin-status" role="status">
            Loading projects and skills…
          </p>
        ) : loadError ? (
          <div className="admin-alert admin-alert--error" role="alert">
            <p>Could not load the dashboard: {loadError}</p>
            <button type="button" className="admin-button" onClick={loadAll}>
              Try again
            </button>
          </div>
        ) : (
          <>
            <section
              id="panel-projects"
              role="tabpanel"
              aria-labelledby="tab-projects"
              className="admin-panel"
              hidden={activeTab !== 'projects'}
            >
              {projectError && (
                <p className="admin-alert admin-alert--error" role="alert">
                  {projectError}
                </p>
              )}
              {projectNotice && (
                <p className="admin-alert admin-alert--success" role="status">
                  {projectNotice}
                </p>
              )}

              <div className="admin-grid">
                <section className="admin-card" aria-labelledby="project-form-title">
                  <div className="admin-card__header">
                    <h2 id="project-form-title" className="admin-card__title">
                      {editingProject ? 'Edit project' : 'Add project'}
                    </h2>
                  </div>

                  <form className="admin-form" onSubmit={handleProjectSubmit}>
                    <div className="admin-field">
                      <label className="admin-field__label" htmlFor="project-title">
                        Title
                      </label>
                      <input
                        id="project-title"
                        className="admin-input"
                        type="text"
                        value={projectForm.title}
                        onChange={(event) => updateProjectForm('title', event.target.value)}
                        disabled={projectSaving}
                        required
                      />
                    </div>

                    <div className="admin-field">
                      <label className="admin-field__label" htmlFor="project-description">
                        Description
                      </label>
                      <textarea
                        id="project-description"
                        className="admin-textarea"
                        rows={4}
                        value={projectForm.description}
                        onChange={(event) =>
                          updateProjectForm('description', event.target.value)
                        }
                        disabled={projectSaving}
                      />
                    </div>

                    <div className="admin-field">
                      <label className="admin-field__label" htmlFor="project-tech">
                        Tech
                      </label>
                      <input
                        id="project-tech"
                        className="admin-input"
                        type="text"
                        value={projectForm.tech}
                        onChange={(event) => updateProjectForm('tech', event.target.value)}
                        placeholder="React.js, Node.js, Supabase"
                        disabled={projectSaving}
                      />
                      <p className="admin-field__hint">
                        Separate each item with a comma.
                      </p>
                    </div>

                    <div className="admin-form__row admin-form__row--two">
                      <div className="admin-field">
                        <label className="admin-field__label" htmlFor="project-demo">
                          Demo URL
                        </label>
                        <input
                          id="project-demo"
                          className="admin-input"
                          type="url"
                          value={projectForm.demoUrl}
                          onChange={(event) =>
                            updateProjectForm('demoUrl', event.target.value)
                          }
                          placeholder="https://…"
                          disabled={projectSaving}
                        />
                      </div>

                      <div className="admin-field">
                        <label className="admin-field__label" htmlFor="project-source">
                          Source URL
                        </label>
                        <input
                          id="project-source"
                          className="admin-input"
                          type="url"
                          value={projectForm.sourceUrl}
                          onChange={(event) =>
                            updateProjectForm('sourceUrl', event.target.value)
                          }
                          placeholder="https://…"
                          disabled={projectSaving}
                        />
                      </div>
                    </div>

                    <div className="admin-form__row admin-form__row--two">
                      <div className="admin-field">
                        <label className="admin-field__label" htmlFor="project-sort-order">
                          Sort order
                        </label>
                        <input
                          id="project-sort-order"
                          className="admin-input"
                          type="number"
                          step="1"
                          value={projectForm.sortOrder}
                          onChange={(event) =>
                            updateProjectForm('sortOrder', event.target.value)
                          }
                          disabled={projectSaving}
                        />
                      </div>

                      <div className="admin-field">
                        <label className="admin-field__label" htmlFor="project-image">
                          Image
                        </label>
                        <input
                          id="project-image"
                          ref={projectFileInputRef}
                          className="admin-input admin-input--file"
                          type="file"
                          accept="image/*"
                          onChange={(event) =>
                            updateProjectForm('image', event.target.files?.[0] ?? null)
                          }
                          disabled={projectSaving}
                        />
                      </div>
                    </div>

                    {editingProject?.image_url && (
                      <div className="admin-current-image">
                        <img
                          className="admin-current-image__img"
                          src={editingProject.image_url}
                          alt="Current project image"
                        />
                        <p className="admin-field__hint">
                          Current image. Choose a new file to replace it.
                        </p>
                      </div>
                    )}

                    {projectForm.image && (
                      <p className="admin-field__hint">
                        Selected file: {projectForm.image.name}
                      </p>
                    )}

                    <div className="admin-form__actions">
                      <button
                        type="submit"
                        className="admin-button admin-button--accent"
                        disabled={projectBusy}
                      >
                        {projectSaving
                          ? editingProject
                            ? 'Saving…'
                            : 'Adding…'
                          : editingProject
                            ? 'Save changes'
                            : 'Add project'}
                      </button>

                      {editingProject && (
                        <button
                          type="button"
                          className="admin-button"
                          onClick={resetProjectForm}
                          disabled={projectSaving}
                        >
                          Cancel
                        </button>
                      )}
                    </div>
                  </form>
                </section>

                <section className="admin-card" aria-labelledby="project-list-title">
                  <div className="admin-card__header">
                    <h2 id="project-list-title" className="admin-card__title">
                      All projects
                    </h2>
                    <span className="admin-card__note">
                      {projects.length} {projects.length === 1 ? 'project' : 'projects'}
                    </span>
                  </div>

                  {projects.length === 0 ? (
                    <p className="admin-empty">
                      No projects yet. Add one with the form, or use “Import from
                      data.js”.
                    </p>
                  ) : (
                    <div className="admin-project-list">
                      {projects.map((project) => (
                        <article className="admin-project" key={project.id}>
                          {project.image_url ? (
                            <img
                              className="admin-project__thumb"
                              src={project.image_url}
                              alt=""
                            />
                          ) : (
                            <div className="admin-project__thumb admin-project__thumb--empty">
                              No image
                            </div>
                          )}

                          <div className="admin-project__body">
                            <div className="admin-project__head">
                              <h3 className="admin-project__title">{project.title}</h3>
                              <span className="admin-project__order">
                                Order {project.sort_order}
                              </span>
                            </div>

                            {project.description && (
                              <p className="admin-project__desc">
                                {project.description}
                              </p>
                            )}

                            {Array.isArray(project.tech) && project.tech.length > 0 && (
                              <ul className="admin-project__tech" aria-label="Tech stack">
                                {project.tech.map((item, index) => (
                                  <li className="chip" key={`${item}-${index}`}>
                                    {item}
                                  </li>
                                ))}
                              </ul>
                            )}

                            {(project.demo_url || project.source_url) && (
                              <p className="admin-project__links">
                                {project.demo_url && (
                                  <a
                                    href={project.demo_url}
                                    target="_blank"
                                    rel="noopener noreferrer"
                                  >
                                    Demo ↗
                                    <span className="sr-only">
                                      {' '}
                                      (opens in a new tab)
                                    </span>
                                  </a>
                                )}
                                {project.source_url && (
                                  <a
                                    href={project.source_url}
                                    target="_blank"
                                    rel="noopener noreferrer"
                                  >
                                    Source ↗
                                    <span className="sr-only">
                                      {' '}
                                      (opens in a new tab)
                                    </span>
                                  </a>
                                )}
                              </p>
                            )}

                            <div className="admin-project__actions">
                              <button
                                type="button"
                                className="admin-button admin-button--small"
                                onClick={() => startEditProject(project)}
                                disabled={projectBusy}
                              >
                                Edit
                              </button>
                              <button
                                type="button"
                                className="admin-button admin-button--small admin-button--danger"
                                onClick={() => handleDeleteProject(project)}
                                disabled={projectBusy}
                              >
                                {projectDeletingId === project.id
                                  ? 'Deleting…'
                                  : 'Delete'}
                              </button>
                            </div>
                          </div>
                        </article>
                      ))}
                    </div>
                  )}
                </section>
              </div>
            </section>

            <section
              id="panel-skills"
              role="tabpanel"
              aria-labelledby="tab-skills"
              className="admin-panel"
              hidden={activeTab !== 'skills'}
            >
              <datalist id="skill-group-options">
                {groupNames.map((name) => (
                  <option key={name} value={name} />
                ))}
              </datalist>

              {skillError && (
                <p className="admin-alert admin-alert--error" role="alert">
                  {skillError}
                </p>
              )}
              {skillNotice && (
                <p className="admin-alert admin-alert--success" role="status">
                  {skillNotice}
                </p>
              )}

              <div className="admin-grid">
                <section className="admin-card" aria-labelledby="skill-form-title">
                  <div className="admin-card__header">
                    <h2 id="skill-form-title" className="admin-card__title">
                      Add skill
                    </h2>
                  </div>

                  <form className="admin-form" onSubmit={handleAddSkill}>
                    <div className="admin-field">
                      <label className="admin-field__label" htmlFor="skill-form-group">
                        Group
                      </label>
                      <input
                        id="skill-form-group"
                        className="admin-input"
                        type="text"
                        list="skill-group-options"
                        value={skillForm.groupName}
                        onChange={(event) =>
                          updateSkillForm('groupName', event.target.value)
                        }
                        placeholder="e.g. Languages"
                        disabled={skillSaving}
                        required
                      />
                      <p className="admin-field__hint">
                        Pick an existing group or type a new one.
                      </p>
                    </div>

                    <div className="admin-field">
                      <label className="admin-field__label" htmlFor="skill-form-name">
                        Skill
                      </label>
                      <input
                        id="skill-form-name"
                        className="admin-input"
                        type="text"
                        value={skillForm.skillName}
                        onChange={(event) =>
                          updateSkillForm('skillName', event.target.value)
                        }
                        placeholder="e.g. TypeScript"
                        disabled={skillSaving}
                        required
                      />
                    </div>

                    <div className="admin-field">
                      <label className="admin-field__label" htmlFor="skill-form-order">
                        Sort order
                      </label>
                      <input
                        id="skill-form-order"
                        className="admin-input"
                        type="number"
                        step="1"
                        value={skillForm.sortOrder}
                        onChange={(event) =>
                          updateSkillForm('sortOrder', event.target.value)
                        }
                        disabled={skillSaving}
                      />
                      <p className="admin-field__hint">
                        Lower numbers appear first. Groups follow the lowest order
                        in each group.
                      </p>
                    </div>

                    <div className="admin-form__actions">
                      <button
                        type="submit"
                        className="admin-button admin-button--accent"
                        disabled={skillBusy}
                      >
                        {skillSaving ? 'Adding…' : 'Add skill'}
                      </button>
                    </div>
                  </form>
                </section>

                <section className="admin-card" aria-labelledby="skill-list-title">
                  <div className="admin-card__header">
                    <h2 id="skill-list-title" className="admin-card__title">
                      Skills by group
                    </h2>
                    <span className="admin-card__note">
                      {skills.length} {skills.length === 1 ? 'skill' : 'skills'}
                    </span>
                  </div>

                  {groupedSkills.length === 0 ? (
                    <p className="admin-empty">
                      No skills yet. Add one with the form, or use “Import from
                      data.js”.
                    </p>
                  ) : (
                    <div className="admin-skill-groups">
                      {groupedSkills.map((group, groupIndex) => (
                        <section
                          className="admin-skill-group"
                          key={group.groupName}
                          aria-labelledby={`skill-group-${groupIndex}`}
                        >
                          <h3
                            id={`skill-group-${groupIndex}`}
                            className="admin-skill-group__title"
                          >
                            <span>{group.groupName}</span>
                            <span className="admin-skill-group__count">
                              {group.items.length}{' '}
                              {group.items.length === 1 ? 'skill' : 'skills'}
                            </span>
                          </h3>

                          <ul className="admin-skill-list">
                            {group.items.map((skill) => (
                              <li className="admin-skill" key={skill.id}>
                                {editingSkillId === skill.id ? (
                                  <form
                                    className="admin-skill__edit"
                                    onSubmit={(event) =>
                                      handleUpdateSkill(event, skill.id)
                                    }
                                  >
                                    <div className="admin-field">
                                      <label
                                        className="admin-field__label admin-field__label--compact"
                                        htmlFor={`skill-name-${skill.id}`}
                                      >
                                        Skill name
                                      </label>
                                      <input
                                        id={`skill-name-${skill.id}`}
                                        className="admin-input admin-input--compact"
                                        type="text"
                                        value={skillDraft.skillName}
                                        onChange={(event) =>
                                          updateSkillDraft('skillName', event.target.value)
                                        }
                                        disabled={skillUpdating}
                                        required
                                      />
                                    </div>

                                    <div className="admin-field">
                                      <label
                                        className="admin-field__label admin-field__label--compact"
                                        htmlFor={`skill-group-edit-${skill.id}`}
                                      >
                                        Group
                                      </label>
                                      <input
                                        id={`skill-group-edit-${skill.id}`}
                                        className="admin-input admin-input--compact"
                                        type="text"
                                        list="skill-group-options"
                                        value={skillDraft.groupName}
                                        onChange={(event) =>
                                          updateSkillDraft('groupName', event.target.value)
                                        }
                                        disabled={skillUpdating}
                                        required
                                      />
                                    </div>

                                    <div className="admin-field">
                                      <label
                                        className="admin-field__label admin-field__label--compact"
                                        htmlFor={`skill-order-${skill.id}`}
                                      >
                                        Order
                                      </label>
                                      <input
                                        id={`skill-order-${skill.id}`}
                                        className="admin-input admin-input--compact"
                                        type="number"
                                        step="1"
                                        value={skillDraft.sortOrder}
                                        onChange={(event) =>
                                          updateSkillDraft('sortOrder', event.target.value)
                                        }
                                        disabled={skillUpdating}
                                      />
                                    </div>

                                    <div className="admin-skill__edit-actions">
                                      <button
                                        type="submit"
                                        className="admin-button admin-button--accent admin-button--small"
                                        disabled={skillBusy}
                                      >
                                        {skillUpdating ? 'Saving…' : 'Save'}
                                      </button>
                                      <button
                                        type="button"
                                        className="admin-button admin-button--small"
                                        onClick={cancelEditSkill}
                                        disabled={skillUpdating}
                                      >
                                        Cancel
                                      </button>
                                    </div>
                                  </form>
                                ) : (
                                  <>
                                    <span className="admin-skill__name">
                                      {skill.skill_name}
                                    </span>
                                    <span className="admin-skill__order">
                                      Order {skill.sort_order}
                                    </span>
                                    <div className="admin-skill__actions">
                                      <button
                                        type="button"
                                        className="admin-button admin-button--small"
                                        onClick={() => startEditSkill(skill)}
                                        disabled={skillBusy}
                                      >
                                        Edit
                                      </button>
                                      <button
                                        type="button"
                                        className="admin-button admin-button--small admin-button--danger"
                                        onClick={() => handleDeleteSkill(skill)}
                                        disabled={skillBusy}
                                      >
                                        {skillDeletingId === skill.id
                                          ? 'Deleting…'
                                          : 'Delete'}
                                      </button>
                                    </div>
                                  </>
                                )}
                              </li>
                            ))}
                          </ul>
                        </section>
                      ))}
                    </div>
                  )}
                </section>
              </div>
            </section>
          </>
        )}
      </main>
    </div>
  );
}
