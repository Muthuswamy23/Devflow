import { useEffect, useMemo, useState } from "react";
import { FileText, Pencil, Plus, Search, Trash2 } from "lucide-react";
import api from "../services/api";
import { MessageBanner, MetricCard, PageDialog, PageHeader, StatePanel } from "../components/PagePrimitives";
import { formatDate, getErrorMessage, getProjectId } from "../utils/pageUtils";
import useWorkspaceProjects from "../hooks/useWorkspaceProjects";
import "../styles/page-shared.css";
import "../styles/notes.css";

export default function Notes() {
  const { projects, loading: projectsLoading, error: projectError } = useWorkspaceProjects();
  const [notes, setNotes] = useState([]);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState("");
  const [actionError, setActionError] = useState("");
  const [search, setSearch] = useState("");
  const [projectFilter, setProjectFilter] = useState("all");
  const [editingNote, setEditingNote] = useState(null);
  const [isCreating, setIsCreating] = useState(false);
  const [defaultProjectId, setDefaultProjectId] = useState("");
  const [busyId, setBusyId] = useState(null);
  const [revision, setRevision] = useState(0);

  useEffect(() => {
    if (projectsLoading) return undefined;
    let active = true;

    async function loadNotes() {
      setLoading(true);
      setLoadError("");
      if (projects.length === 0) {
        setNotes([]);
        setLoading(false);
        return;
      }

      const results = await Promise.allSettled(
        projects.map((project) => api.get(`/notes/project/${project._id}`))
      );
      if (!active) return;
      const projectById = new Map(projects.map((project) => [project._id, project]));
      const loadedNotes = results.flatMap((result) => {
        if (result.status !== "fulfilled") return [];
        return (result.value.data.data || []).map((note) => {
          const projectId = getProjectId(note.project);
          return { ...note, projectId, projectName: projectById.get(projectId)?.name || "Project" };
        });
      }).sort((left, right) => new Date(right.updatedAt || right.createdAt || 0) - new Date(left.updatedAt || left.createdAt || 0));
      setNotes(loadedNotes);
      if (results.some((result) => result.status === "rejected")) {
        setLoadError("Some project notes could not be loaded.");
      }
      setLoading(false);
    }

    loadNotes();
    return () => { active = false; };
  }, [projects, projectsLoading, revision]);

  const visibleNotes = useMemo(() => {
    const normalizedSearch = search.trim().toLowerCase();
    return notes.filter((note) => {
      const matchesProject = projectFilter === "all" || note.projectId === projectFilter;
      const matchesSearch = !normalizedSearch || `${note.title} ${note.content || ""} ${note.projectName}`.toLowerCase().includes(normalizedSearch);
      return matchesProject && matchesSearch;
    });
  }, [notes, projectFilter, search]);

  function startCreate() {
    setDefaultProjectId(projectFilter !== "all" ? projectFilter : projects[0]?._id || "");
    setIsCreating(true);
  }

  async function handleDelete(note) {
    if (!window.confirm(`Delete the note “${note.title}”?`)) return;
    try {
      setActionError("");
      setBusyId(note._id);
      await api.delete(`/notes/${note._id}`);
      setNotes((previous) => previous.filter((item) => item._id !== note._id));
    } catch (requestError) {
      setActionError(getErrorMessage(requestError, "Could not delete this note."));
    } finally {
      setBusyId(null);
    }
  }

  return (
    <div className="df-page notes-page">
      <PageHeader
        eyebrow="IDEAS AND REFERENCE"
        title="Notes"
        description="Keep project decisions, reminders, and useful details close to the work."
        action={<button className="df-primary-button" type="button" disabled={projects.length === 0} onClick={startCreate}><Plus size={17} /> New note</button>}
      />

      <div className="df-metrics-grid notes-metric-grid">
        <MetricCard icon={FileText} label="Saved notes" value={notes.length} detail="Across your projects" />
        <MetricCard icon={Search} label="Projects with notes" value={new Set(notes.map((note) => note.projectId)).size} detail="Notes stay linked to a project" />
      </div>

      <section className="df-section-card">
        <div className="notes-toolbar">
          <div><h2>Your notes</h2><p>Search notes or narrow the list by project.</p></div>
          <div className="notes-controls">
            <label className="notes-search"><Search size={16} /><input value={search} onChange={(event) => setSearch(event.target.value)} placeholder="Search notes" aria-label="Search notes" /></label>
            <label className="df-select-wrap"><span>Project</span><select value={projectFilter} onChange={(event) => setProjectFilter(event.target.value)}><option value="all">All projects</option>{projects.map((project) => <option key={project._id} value={project._id}>{project.name}</option>)}</select></label>
          </div>
        </div>
        <MessageBanner>{actionError || loadError || projectError}</MessageBanner>

        {loading || projectsLoading ? (
          <StatePanel title="Loading notes" description="Checking the notes in your projects…" />
        ) : projects.length === 0 ? (
          <StatePanel title="Notes live inside projects" description="Create a project first, then add notes to keep its decisions and references together." />
        ) : notes.length === 0 ? (
          <StatePanel title="No notes yet" description="Capture a decision or a reminder so your project context stays easy to find." action={<button className="df-primary-button" type="button" onClick={startCreate}><Plus size={16} /> Add a note</button>} />
        ) : visibleNotes.length === 0 ? (
          <StatePanel title="No matching notes" description="Try another search or select a different project." />
        ) : (
          <div className="notes-grid">
            {visibleNotes.map((note) => (
              <article className="note-page-card" key={note._id}>
                <div className="note-card-topline">
                  <span className="note-icon"><FileText size={17} /></span>
                  <span className="note-project-chip">{note.projectName}</span>
                  <div className="note-card-actions">
                    <button className="df-icon-button" type="button" aria-label={`Edit ${note.title}`} title="Edit note" onClick={() => setEditingNote(note)}><Pencil size={15} /></button>
                    <button className="df-icon-button danger" type="button" aria-label={`Delete ${note.title}`} title="Delete note" disabled={busyId === note._id} onClick={() => handleDelete(note)}><Trash2 size={15} /></button>
                  </div>
                </div>
                <h3>{note.title}</h3>
                <p className="note-card-content">{note.content || "No additional details."}</p>
                <footer>Updated {formatDate(note.updatedAt || note.createdAt)}</footer>
              </article>
            ))}
          </div>
        )}
      </section>

      {(isCreating || editingNote) && (
        <NoteEditor
          note={editingNote}
          projects={projects}
          defaultProjectId={defaultProjectId}
          onClose={() => { setIsCreating(false); setEditingNote(null); }}
          onSaved={() => { setIsCreating(false); setEditingNote(null); setRevision((value) => value + 1); }}
        />
      )}
    </div>
  );
}

function NoteEditor({ note, projects, defaultProjectId, onClose, onSaved }) {
  const [title, setTitle] = useState(note?.title || "");
  const [content, setContent] = useState(note?.content || "");
  const [projectId, setProjectId] = useState(note?.projectId || defaultProjectId || projects[0]?._id || "");
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");

  async function handleSubmit(event) {
    event.preventDefault();
    if (title.trim().length < 3) {
      setError("A note title must contain at least 3 characters.");
      return;
    }
    try {
      setSaving(true);
      setError("");
      if (note) {
        await api.put(`/notes/${note._id}`, { title: title.trim(), content: content.trim() });
      } else {
        await api.post("/notes", { title: title.trim(), content: content.trim(), project: projectId });
      }
      onSaved();
    } catch (requestError) {
      setError(getErrorMessage(requestError, note ? "Could not update this note." : "Could not create this note."));
    } finally {
      setSaving(false);
    }
  }

  return (
    <PageDialog title={note ? "Edit note" : "Create a note"} description={note ? "Update the content saved with this project." : "Choose a project and capture the important details."} onClose={onClose}>
      <form className="df-form" onSubmit={handleSubmit}>
        {!note && (
          <label className="df-field"><span>Project</span><select value={projectId} onChange={(event) => setProjectId(event.target.value)} required>{projects.map((project) => <option key={project._id} value={project._id}>{project.name}</option>)}</select></label>
        )}
        {note && <p className="note-edit-project">Project: <strong>{note.projectName}</strong></p>}
        <label className="df-field"><span>Title</span><input value={title} onChange={(event) => setTitle(event.target.value)} minLength={3} maxLength={50} placeholder="e.g. API decisions" required /></label>
        <label className="df-field"><span>Note</span><textarea value={content} onChange={(event) => setContent(event.target.value)} rows={7} placeholder="Write a decision, reminder, or reference…" /></label>
        {error && <p className="df-form-error" role="alert">{error}</p>}
        <div className="df-form-actions"><button className="df-secondary-button" type="button" disabled={saving} onClick={onClose}>Cancel</button><button className="df-primary-button" type="submit" disabled={saving || (!note && !projectId)}>{saving ? "Saving…" : note ? "Save changes" : "Create note"}</button></div>
      </form>
    </PageDialog>
  );
}
