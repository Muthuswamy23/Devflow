import { useEffect, useMemo, useState } from "react";
import { CheckCircle2, Circle, ListTodo, Plus, Search, SlidersHorizontal } from "lucide-react";
import { Link, useSearchParams } from "react-router-dom";
import api from "../services/api";
import CreateTask from "../components/CreateTask";
import EditTask from "../components/EditTask";
import TaskDetails from "../components/TaskDetails";
import { MessageBanner, MetricCard, PageHeader, StatePanel } from "../components/PagePrimitives";
import { formatDate, getErrorMessage, getProjectId } from "../utils/pageUtils";
import useWorkspaceProjects from "../hooks/useWorkspaceProjects";
import "../styles/page-shared.css";
import "../styles/tasks.css";

export default function Tasks() {
  const { projects, loading: projectsLoading, error: projectError } = useWorkspaceProjects();
  const [searchParams] = useSearchParams();
  const [tasks, setTasks] = useState([]);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState("");
  const [actionError, setActionError] = useState("");
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("all");
  const [priorityFilter, setPriorityFilter] = useState("all");
  const [projectFilter, setProjectFilter] = useState(searchParams.get("project") || "all");
  const [creating, setCreating] = useState(false);
  const [createProjectId, setCreateProjectId] = useState("");
  const [editingTask, setEditingTask] = useState(null);
  const [viewingTask, setViewingTask] = useState(null);
  const [busyTaskId, setBusyTaskId] = useState(null);
  const [revision, setRevision] = useState(0);

  useEffect(() => {
    if (projectsLoading) return undefined;
    let active = true;

    async function loadTasks() {
      setLoading(true);
      setLoadError("");
      try {
        const response = await api.get("/tasks");
        if (!active) return;
        const projectById = new Map(projects.map((project) => [project._id, project]));
        setTasks((response.data.data || []).map((task) => {
          const projectId = getProjectId(task.project);
          return { ...task, projectId, projectName: projectById.get(projectId)?.name || "Project" };
        }));
      } catch (requestError) {
        if (active) {
          setTasks([]);
          setLoadError(getErrorMessage(requestError, "Could not load tasks."));
        }
      } finally {
        if (active) setLoading(false);
      }
    }

    loadTasks();
    return () => { active = false; };
  }, [projects, projectsLoading, revision]);

  const visibleTasks = useMemo(() => {
    const normalizedSearch = search.trim().toLowerCase();
    return tasks.filter((task) => {
      const matchesSearch = !normalizedSearch || `${task.title} ${task.description || ""} ${task.projectName}`.toLowerCase().includes(normalizedSearch);
      const matchesStatus = statusFilter === "all" || task.status === statusFilter;
      const matchesPriority = priorityFilter === "all" || task.priority === priorityFilter;
      const matchesProject = projectFilter === "all" || task.projectId === projectFilter;
      return matchesSearch && matchesStatus && matchesPriority && matchesProject;
    });
  }, [tasks, search, statusFilter, priorityFilter, projectFilter]);

  async function handleStatusChange(task, status) {
    try {
      setActionError("");
      setBusyTaskId(task._id);
      const response = await api.put(`/tasks/${task._id}`, { status });
      const updatedTask = response.data.data || { ...task, status };
      setTasks((previous) => previous.map((item) => item._id === task._id ? { ...item, ...updatedTask, projectId: task.projectId, projectName: task.projectName } : item));
    } catch (requestError) {
      setActionError(getErrorMessage(requestError, "Could not update this task."));
    } finally {
      setBusyTaskId(null);
    }
  }

  async function handleDelete(task) {
    if (!window.confirm(`Delete “${task.title}”? Its comments and attached files will also be removed.`)) return;
    try {
      setActionError("");
      setBusyTaskId(task._id);
      await api.delete(`/tasks/${task._id}`);
      setTasks((previous) => previous.filter((item) => item._id !== task._id));
      if (viewingTask?._id === task._id) setViewingTask(null);
      if (editingTask?._id === task._id) setEditingTask(null);
    } catch (requestError) {
      setActionError(getErrorMessage(requestError, "Could not delete this task."));
    } finally {
      setBusyTaskId(null);
    }
  }

  function startCreate() {
    const nextProjectId = projectFilter !== "all" && projects.some((project) => project._id === projectFilter)
      ? projectFilter
      : projects[0]?._id || "";
    setCreateProjectId(nextProjectId);
    setCreating(true);
  }

  const activeCount = tasks.filter((task) => task.status !== "completed").length;
  const completeCount = tasks.filter((task) => task.status === "completed").length;

  return (
    <div className="df-page tasks-page">
      <PageHeader
        eyebrow="PLAN YOUR NEXT STEP"
        title="My Tasks"
        description="A clear view of the work across your projects."
        action={<button className="df-primary-button" type="button" disabled={projects.length === 0} onClick={startCreate}><Plus size={17} /> New task</button>}
      />

      <div className="df-metrics-grid">
        <MetricCard icon={ListTodo} label="All tasks" value={tasks.length} detail="Across your projects" />
        <MetricCard icon={Circle} label="In progress or to do" value={activeCount} detail="Still moving forward" />
        <MetricCard icon={CheckCircle2} label="Completed" value={completeCount} detail="Finished tasks" />
      </div>

      <section className="df-section-card">
        <div className="tasks-toolbar-heading">
          <div><h2>Task list</h2><p>Change status here, or open a task to edit details and comments.</p></div>
          <span className="tasks-result-count">{visibleTasks.length} shown</span>
        </div>
        <div className="tasks-filters">
          <label className="tasks-search"><Search size={16} /><input value={search} onChange={(event) => setSearch(event.target.value)} placeholder="Search tasks or projects" aria-label="Search tasks or projects" /></label>
          <label className="df-select-wrap"><span>Status</span><select value={statusFilter} onChange={(event) => setStatusFilter(event.target.value)}><option value="all">All statuses</option><option value="todo">To do</option><option value="in-progress">In progress</option><option value="completed">Completed</option></select></label>
          <label className="df-select-wrap"><span>Priority</span><select value={priorityFilter} onChange={(event) => setPriorityFilter(event.target.value)}><option value="all">All priorities</option><option value="high">High</option><option value="medium">Medium</option><option value="low">Low</option></select></label>
          <label className="df-select-wrap"><span>Project</span><select value={projectFilter} onChange={(event) => setProjectFilter(event.target.value)}><option value="all">All projects</option>{projects.map((project) => <option key={project._id} value={project._id}>{project.name}</option>)}</select></label>
        </div>

        <MessageBanner>{actionError || loadError || projectError}</MessageBanner>

        {loading || projectsLoading ? (
          <StatePanel title="Loading tasks" description="Gathering tasks from your projects…" />
        ) : projects.length === 0 ? (
          <StatePanel title="Create a project first" description="Tasks belong to a project. Add a project, then come back to create and track its tasks." action={<Link className="df-secondary-button" to="/projects">Go to projects</Link>} />
        ) : tasks.length === 0 ? (
          <StatePanel title="No tasks yet" description="Create the first task to make the next steps visible to your team." action={<button className="df-primary-button" type="button" onClick={startCreate}><Plus size={16} /> Create task</button>} />
        ) : visibleTasks.length === 0 ? (
          <StatePanel title="No matching tasks" description="Try another search term or clear one of the filters." action={<button className="df-secondary-button" type="button" onClick={() => { setSearch(""); setStatusFilter("all"); setPriorityFilter("all"); setProjectFilter("all"); }}><SlidersHorizontal size={15} /> Clear filters</button>} />
        ) : (
          <div className="tasks-list" role="list">
            {visibleTasks.map((task) => (
              <article className="task-page-row" key={task._id} role="listitem">
                <div className="task-row-main">
                  <span className={`task-status-marker ${task.status || "todo"}`} aria-hidden="true" />
                  <div className="task-row-copy">
                    <h3>{task.title}</h3>
                    <p>{task.description || "No description"}</p>
                  </div>
                </div>
                <div className="task-row-project">{task.projectName}</div>
                <span className={`task-priority-badge ${task.priority || "medium"}`}>{task.priority || "medium"}</span>
                <label className="task-status-select-label"><span className="sr-only">Status for {task.title}</span><select value={task.status || "todo"} disabled={busyTaskId === task._id} onChange={(event) => handleStatusChange(task, event.target.value)}><option value="todo">To do</option><option value="in-progress">In progress</option><option value="completed">Completed</option></select></label>
                <div className="task-row-date">{formatDate(task.createdAt)}</div>
                <div className="task-row-actions">
                  <button className="task-action-text" type="button" onClick={() => setViewingTask(task)}>Details</button>
                  <button className="df-icon-button" type="button" aria-label={`Edit ${task.title}`} title="Edit task" onClick={() => setEditingTask(task)}><span className="sr-only">Edit</span>✎</button>
                  <button className="df-icon-button danger" type="button" aria-label={`Delete ${task.title}`} title="Delete task" disabled={busyTaskId === task._id} onClick={() => handleDelete(task)}>×</button>
                </div>
              </article>
            ))}
          </div>
        )}
      </section>

      {creating && <CreateTask projectId={createProjectId} onClose={() => setCreating(false)} onTaskCreated={() => { setCreating(false); setRevision((value) => value + 1); }} />}
      {editingTask && <EditTask task={editingTask} onClose={() => setEditingTask(null)} onTaskUpdated={() => { setEditingTask(null); setRevision((value) => value + 1); }} />}
      {viewingTask && <TaskDetails task={viewingTask} onClose={() => setViewingTask(null)} />}
    </div>
  );
}
