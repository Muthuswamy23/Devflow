import { useMemo, useState } from "react";
import { CalendarDays, FolderKanban, Pencil, Plus, Trash2, Users } from "lucide-react";
import { Link } from "react-router-dom";
import api from "../services/api";
import CreateProject from "../components/CreateProject";
import EditProject from "../components/EditProject";
import TeamMembersModal from "../components/TeamMembersModal";
import { MessageBanner, MetricCard, PageHeader, StatePanel } from "../components/PagePrimitives";
import { formatDate, getErrorMessage } from "../utils/pageUtils";
import useWorkspaceProjects from "../hooks/useWorkspaceProjects";
import "../styles/page-shared.css";
import "../styles/projects.css";

export default function Projects() {
  const { workspaces, projects, loading, error, refresh } = useWorkspaceProjects();
  const [workspaceFilter, setWorkspaceFilter] = useState("all");
  const [creating, setCreating] = useState(false);
  const [editingProject, setEditingProject] = useState(null);
  const [actionError, setActionError] = useState("");
  const [deletingId, setDeletingId] = useState(null);
  const [managingProject, setManagingProject] = useState(null);

  const visibleProjects = useMemo(
    () => workspaceFilter === "all"
      ? projects
      : projects.filter((project) => project.workspaceId === workspaceFilter),
    [projects, workspaceFilter]
  );

  async function handleDelete(project) {
    const confirmed = window.confirm(
      `Delete “${project.name}”? The backend also removes its related tasks, notes, comments, and files.`
    );
    if (!confirmed) return;

    try {
      setActionError("");
      setDeletingId(project._id);
      await api.delete(`/project/${project._id}`);
      refresh();
    } catch (requestError) {
      setActionError(getErrorMessage(requestError, "Could not delete this project."));
    } finally {
      setDeletingId(null);
    }
  }

  return (
    <div className="df-page projects-page">
      <PageHeader
        eyebrow="YOUR WORK"
        title="Projects"
        description="Keep each workspace’s work organized and easy to find."
        action={(
          <button className="df-primary-button" type="button" onClick={() => setCreating(true)} disabled={workspaces.length === 0}>
            <Plus size={17} /> New project
          </button>
        )}
      />

      <div className="df-metrics-grid">
        <MetricCard icon={FolderKanban} label="Projects" value={projects.length} detail="Across your workspaces" />
        <MetricCard icon={CalendarDays} label="Workspaces" value={workspaces.length} detail="Available to you" />
      </div>

      <section className="df-section-card">
        <div className="projects-toolbar">
          <div>
            <h2>All projects</h2>
            <p>{visibleProjects.length} {visibleProjects.length === 1 ? "project" : "projects"} shown</p>
          </div>
          <label className="df-select-wrap">
            <span>Workspace</span>
            <select value={workspaceFilter} onChange={(event) => setWorkspaceFilter(event.target.value)}>
              <option value="all">All workspaces</option>
              {workspaces.map((workspace) => <option key={workspace._id} value={workspace._id}>{workspace.name}</option>)}
            </select>
          </label>
        </div>

        <MessageBanner>{actionError || error}</MessageBanner>

        {loading ? (
          <StatePanel title="Loading projects" description="Fetching your workspaces and projects…" />
        ) : visibleProjects.length === 0 ? (
          <StatePanel
            title={projects.length === 0 ? "Start with a project" : "No projects in this workspace"}
            description={projects.length === 0 ? "Create a project in one of your workspaces to give your team a place to plan tasks and notes." : "Choose another workspace to see its projects."}
            action={workspaces.length > 0 && projects.length === 0 ? (
              <button className="df-primary-button" type="button" onClick={() => setCreating(true)}><Plus size={16} /> Create project</button>
            ) : null}
          />
        ) : (
          <div className="projects-grid">
            {visibleProjects.map((project) => (
              <article className="project-page-card" key={project._id}>
                <div className="project-card-topline">
                  <span className="project-card-mark" aria-hidden="true">{project.name?.slice(0, 1).toUpperCase() || "P"}</span>
                  <span className="project-workspace-chip">{project.workspaceName || "Workspace"}</span>
                  <div className="project-card-actions">
                    <button className="df-icon-button" type="button" aria-label={`Manage members of ${project.name}`} title="Manage project members" onClick={() => setManagingProject(project)}>
                      <Users size={15} />
                    </button>
                    <button className="df-icon-button" type="button" aria-label={`Edit ${project.name}`} title="Edit project" onClick={() => setEditingProject(project)}>
                      <Pencil size={15} />
                    </button>
                    <button className="df-icon-button danger" type="button" aria-label={`Delete ${project.name}`} title="Delete project" disabled={deletingId === project._id} onClick={() => handleDelete(project)}>
                      <Trash2 size={15} />
                    </button>
                  </div>
                </div>
                <h3>{project.name}</h3>
                <p className="project-card-description">{project.description || "No description added yet."}</p>
                <div className="project-card-meta"><CalendarDays size={14} /> Created {formatDate(project.createdAt)}</div>
                <div className="project-card-footer">
                  <Link to={`/tasks?project=${project._id}`}>View tasks <span aria-hidden="true">→</span></Link>
                </div>
              </article>
            ))}
          </div>
        )}
      </section>

      {creating && (
        <CreateProject
          workspaceId={workspaceFilter !== "all" ? workspaceFilter : workspaces[0]?._id}
          onClose={() => setCreating(false)}
          onProjectCreated={() => { setCreating(false); refresh(); }}
        />
      )}
      {managingProject && (
        <TeamMembersModal
          mode="project"
          entity={managingProject}
          onClose={() => setManagingProject(null)}
          onChanged={refresh}
        />
      )}
      {editingProject && (
        <EditProject
          project={editingProject}
          onClose={() => setEditingProject(null)}
          onProjectUpdated={() => { setEditingProject(null); refresh(); }}
        />
      )}
    </div>
  );
}
