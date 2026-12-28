import { useEffect, useState } from "react";

import api from "../services/api";
import CreateWorkspace from "../components/CreateWorkspace";
import CreateProject from "../components/CreateProject";
import CreateTask from "../components/CreateTask";
import EditTask from "../components/EditTask";
import EditWorkspace from "../components/EditWorkspace";
import EditProject from "../components/EditProject";
import TaskDetails from "../components/TaskDetails";
import ProjectFiles from "../components/ProjectFiles";
import TeamMembersModal from "../components/TeamMembersModal";
import {
  FolderKanban,
  ListTodo,
  CheckCircle,
  Users,
  Plus,
  UsersRound,
  Pencil,
  Folder,
  CodeXml,
  Trash,
  Briefcase,
} from "lucide-react";
import "../styles/dashboard.css";

export default function Dashboard() {
  const [workspaces, setWorkspaces] = useState([]);
  const [selectedWorkspace, setSelectedWorkspace] = useState(null);
  const [projects, setProjects] = useState([]);

  const [loading, setLoading] = useState(true);
  const [projectsLoading, setProjectsLoading] = useState(false);
  const [error, setError] = useState("");
  const [projectError, setProjectError] = useState("");
  const [userName, setUserName] = useState("");

  const [showCreateWorkspace, setShowCreateWorkspace] = useState(false);
  const [showCreateProject, setShowCreateProject] = useState(false);

  const [tasks, setTasks] = useState([]);
  const [tasksLoading, setTasksLoading] = useState(false);
  const [tasksError, setTasksError] = useState("");

  const [showCreateTask, setShowCreateTask] = useState(false);
  const [showTaskForm, setShowTaskForm] = useState(false);
  const [selectedProject, setSelectedProject] = useState("");

  const [editingTask, setEditingTask] = useState(null);
  const [viewingTask, setViewingTask] = useState(null);
  const [taskActionError, setTaskActionError] = useState("");
  const [updatingTaskId, setUpdatingTaskId] = useState(null);
  const [deletingTaskId, setDeletingTaskId] = useState(null);

  const [searchTask, setSearchTask] = useState("");
  const [filterStatus, setFilterStatus] = useState("all");
  const [filterPriority, setFilterPriority] = useState("all");
  const [sortOrder, setSortOrder] = useState("newest");

  const [editingWorkspace, setEditingWorkspace] = useState(null);
  const [editingProject, setEditingProject] = useState(null);

  const [deletingWorkspaceId, setDeletingWorkspaceId] = useState(null);
  const [deletingProjectId, setDeletingProjectId] = useState(null);
  const [filesProjectId, setFilesProjectId] = useState("");
  const [managingWorkspace, setManagingWorkspace] = useState(null);

  // Keep the file selector on a valid project without synchronizing state in an effect.
  const effectiveFilesProjectId = projects.some(
    (project) => project._id === filesProjectId
  ) ? filesProjectId : (projects[0]?._id || "");

  // Fetch workspaces.
  useEffect(() => {
    let cancelled = false;

    const fetchWorkspaces = async () => {
      try {
        setError("");

        const response = await api.get("/workspaces");

        if (cancelled) return;

        const fetchedWorkspaces = response.data.data || [];

        setWorkspaces(fetchedWorkspaces);

        if (fetchedWorkspaces.length > 0) {
          setSelectedWorkspace(fetchedWorkspaces[0]);
        }
      } catch (err) {
        console.error("Failed to fetch workspaces:", err);

        if (!cancelled) {
          setError(
            err.response?.data?.message || "Failed to load workspaces"
          );
        }
      } finally {
        if (!cancelled) {
          setLoading(false);
        }
      }
    };

    fetchWorkspaces();

    return () => {
      cancelled = true;
    };
  }, []);

  // Fetch projects and tasks concurrently for the selected workspace.
  useEffect(() => {
    if (!selectedWorkspace?._id) {
      return undefined;
    }

    let cancelled = false;
    const workspaceId = selectedWorkspace._id;

    const fetchProjects = async () => {
      try {
        setProjects([]);
        setProjectError("");
        setProjectsLoading(true);

        const response = await api.get(
          `/project/workspace/${workspaceId}`
        );

        const fetchedProjects = response.data.data || [];

        if (!cancelled) {
          setProjects(fetchedProjects);
        }

        return fetchedProjects;
      } catch (err) {
        console.error("Failed to fetch projects:", err);

        if (!cancelled) {
          setProjects([]);
          setProjectError(
            err.response?.data?.message || "Failed to load projects"
          );
        }

        return [];
      } finally {
        if (!cancelled) {
          setProjectsLoading(false);
        }
      }
    };

    const fetchTasks = async () => {
      try {
        setTasks([]);
        setTasksLoading(true);
        setTasksError("");

        const limit = 100;

        // Fetch the first page of tasks.
        const firstResponse = await api.get("/tasks", {
          params: {
            workspace: workspaceId,
            page: 1,
            limit,
          },
        });

        const firstPage = firstResponse.data;
        const fetchedTasks = [...(firstPage.data || [])];

        const totalTasks = Number(
          firstPage.total ?? fetchedTasks.length
        );

        const totalPages = Math.ceil(totalTasks / limit);

        // Fetch additional pages sequentially.
        for (let page = 2; page <= totalPages; page += 1) {
          if (cancelled) return [];

          const response = await api.get("/tasks", {
            params: {
              workspace: workspaceId,
              page,
              limit,
            },
          });

          fetchedTasks.push(...(response.data.data || []));
        }

        return fetchedTasks;
      } catch (err) {
        console.error("Failed to fetch workspace tasks:", err);

        if (!cancelled) {
          setTasks([]);
          setTasksError(
            err.response?.data?.message || "Failed to load tasks."
          );
        }

        return [];
      } finally {
        if (!cancelled) {
          setTasksLoading(false);
        }
      }
    };

    const loadWorkspaceData = async () => {
      // Both requests start concurrently.
      const [fetchedProjects, fetchedTasks] = await Promise.all([
        fetchProjects(),
        fetchTasks(),
      ]);

      if (cancelled) return;

      // Create a lookup for project names.
      const projectNameById = new Map(
        fetchedProjects.map((project) => [
          String(project._id),
          project.name,
        ])
      );

      // Attach project names to tasks.
      const tasksWithProjectNames = fetchedTasks.map((task) => {
        const taskProjectId =
          typeof task.project === "object"
            ? task.project?._id
            : task.project;

        return {
          ...task,
          projectName:
            projectNameById.get(String(taskProjectId)) ||
            task.project?.name ||
            "Unknown Project",
        };
      });

      setTasks(tasksWithProjectNames);
    };

    loadWorkspaceData();

    return () => {
      cancelled = true;
    };
  }, [selectedWorkspace]);

  // Dashboard statistics.
  const totalProjects = projects.length;

  const activeTasks = tasks.filter(
    (task) => task.status !== "completed"
  ).length;

  const completedTasks = tasks.filter(
    (task) => task.status === "completed"
  ).length;

  const teamMembers = selectedWorkspace?.members?.length || 0;

  const stats = [
    {
      title: "Total Projects",
      value: totalProjects,
      icon: FolderKanban,
    },
    {
      title: "Active Tasks",
      value: activeTasks,
      icon: ListTodo,
    },
    {
      title: "Completed Tasks",
      value: completedTasks,
      icon: CheckCircle,
    },
    {
      title: "Team Members",
      value: teamMembers,
      icon: Users,
    },
  ];

  async function handleDeleteWorkspace(workspaceId) {
    const confirmDelete = window.confirm(
      "Delete this workspace? All its projects, tasks, comments, notes and files will also be deleted. This cannot be undone."
    );

    if (!confirmDelete) return;

    try {
      setError("");
      setDeletingWorkspaceId(workspaceId);

      await api.delete(`/workspaces/${workspaceId}`);

      const remainingWorkspaces = workspaces.filter(
        (workspace) => workspace._id !== workspaceId
      );

      setWorkspaces(remainingWorkspaces);

      if (selectedWorkspace?._id === workspaceId) {
        setSelectedWorkspace(remainingWorkspaces[0] || null);
      }

      if (editingWorkspace?._id === workspaceId) {
        setEditingWorkspace(null);
      }
    } catch (err) {
      console.error("Failed to delete workspace:", err);

      setError(
        err.response?.data?.message || "Failed to delete workspace"
      );
    } finally {
      setDeletingWorkspaceId(null);
    }
  }

  async function handleDeleteProject(projectId) {
    const confirmDelete = window.confirm(
      "Delete this project? Its tasks, comments, notes and files will also be deleted. This cannot be undone."
    );

    if (!confirmDelete) return;

    try {
      setProjectError("");
      setDeletingProjectId(projectId);

      await api.delete(`/project/${projectId}`);

      setProjects((previous) =>
        previous.filter((project) => project._id !== projectId)
      );

      setTasks((previous) =>
        previous.filter((task) => {
          const taskProjectId =
            typeof task.project === "object"
              ? task.project?._id
              : task.project;

          return String(taskProjectId) !== String(projectId);
        })
      );

      if (editingProject?._id === projectId) {
        setEditingProject(null);
      }
    } catch (err) {
      console.error("Failed to delete project:", err);

      setProjectError(
        err.response?.data?.message || "Failed to delete project"
      );
    } finally {
      setDeletingProjectId(null);
    }
  }

  // Filter and sort tasks.
  const filteredTasks = tasks
    .filter((task) => {
      const searchValue = searchTask.toLowerCase().trim();

      const matchesSearch =
        task.title?.toLowerCase().includes(searchValue) ||
        task.description?.toLowerCase().includes(searchValue) ||
        task.projectName?.toLowerCase().includes(searchValue);

      const matchesStatus =
        filterStatus === "all" ||
        task.status === filterStatus;

      const matchesPriority =
        filterPriority === "all" ||
        task.priority === filterPriority;

      return (
        matchesSearch &&
        matchesStatus &&
        matchesPriority
      );
    })
    .sort((a, b) => {
      const dateA = new Date(a.createdAt || 0).getTime();
      const dateB = new Date(b.createdAt || 0).getTime();

      return sortOrder === "newest"
        ? dateB - dateA
        : dateA - dateB;
    });

  const handleWorkspaceCreated = (newWorkspace) => {
    setWorkspaces((previous) => [...previous, newWorkspace]);
    setSelectedWorkspace(newWorkspace);
  };

  const handleProjectCreated = (newProject) => {
    setProjects((previous) => [newProject, ...previous]);
  };

  const handleTaskCreated = (newTask) => {
    const project = projects.find(
      (item) => item._id === selectedProject
    );

    setTasks((previous) => [
      {
        ...newTask,
        projectName: project?.name || "Unknown Project",
      },
      ...previous,
    ]);

    setShowCreateTask(false);
    setShowTaskForm(false);
    setSelectedProject("");
  };

  const handleWorkspaceUpdated = (updatedWorkspace) => {
    setWorkspaces((previous) =>
      previous.map((workspace) =>
        workspace._id === updatedWorkspace._id
          ? updatedWorkspace
          : workspace
      )
    );

    setSelectedWorkspace(updatedWorkspace);
    setEditingWorkspace(null);
  };

  const handleProjectUpdated = (updatedProject) => {
    setProjects((previous) =>
      previous.map((project) =>
        project._id === updatedProject._id
          ? updatedProject
          : project
      )
    );

    setEditingProject(null);
  };

  const handleCloseTask = () => {
    setShowCreateTask(false);
    setShowTaskForm(false);
    setSelectedProject("");
  };

  function handleTaskUpdated(updatedTask) {
    setTasks((previous) =>
      previous.map((task) =>
        task._id === updatedTask._id
          ? {
              ...task,
              ...updatedTask,
            }
          : task
      )
    );

    setEditingTask(null);
    setTaskActionError("");
  }

  async function handleTaskStatusChange(taskId, newStatus) {
    try {
      setTaskActionError("");
      setUpdatingTaskId(taskId);

      const response = await api.put(`/tasks/${taskId}`, {
        status: newStatus,
      });

      const updatedTask = response.data.data || {};

      setTasks((previous) =>
        previous.map((task) =>
          task._id === taskId
            ? {
                ...task,
                ...updatedTask,
                status: newStatus,
              }
            : task
        )
      );
    } catch (err) {
      console.error("Failed to update task status:", err);

      setTaskActionError(
        err.response?.data?.message ||
          "Failed to update task status"
      );
    } finally {
      setUpdatingTaskId(null);
    }
  }

  async function handleDeleteTask(taskId) {
    const confirmDelete = window.confirm(
      "Are you sure you want to delete this task?"
    );

    if (!confirmDelete) {
      return;
    }

    try {
      setTaskActionError("");
      setDeletingTaskId(taskId);

      await api.delete(`/tasks/${taskId}`);

      setTasks((previous) =>
        previous.filter((task) => task._id !== taskId)
      );

      if (editingTask?._id === taskId) {
        setEditingTask(null);
      }
    } catch (err) {
      console.error("Failed to delete task:", err);

      setTaskActionError(
        err.response?.data?.message || "Failed to delete task"
      );
    } finally {
      setDeletingTaskId(null);
    }
  }
  useEffect(() => {
  let cancelled = false;

  const fetchUserProfile = async () => {
    try {
      const response = await api.get("/users/me");

      if (!cancelled) {
        setUserName(response.data.name || "");
      }
    } catch (error) {
      console.error("Failed to load user profile:", error);
    }
  };

  fetchUserProfile();

  return () => {
    cancelled = true;
  };
}, []);
  return (
    <div className="dashboard-page">
      <section className="dashboard_welcome">
        <div>
          <h1>
            Welcome back, <span className="user-name">{userName ? ` ${userName}` : ""} !</span> 👋
          </h1>
          <p>Here's what's happening with your projects today</p>
        </div>

        <button
          className="create-project-button"
          onClick={() => setShowCreateWorkspace(true)}
        >
          <Plus size={20} />
          <span>Create Workspace</span>
        </button>
      </section>

      <section className="my-workspaces">
        <div className="section-header workspace-header">
          <div>
            <h2 className="header-title">
              <Briefcase className="header-icon" />
              <span className="section-title">My Workspaces</span>
            </h2>
            <p>Manage your development workspaces</p>
          </div>

          <select
            className="workspace-select"
            value={selectedWorkspace?._id || ""}
            onChange={(e) => {
              const workspace = workspaces.find(
                (item) => item._id === e.target.value
              );

              setSelectedWorkspace(workspace || null);
            }}
          >
            <option value="">Select workspace</option>

            {workspaces.map((workspace) => (
              <option key={workspace._id} value={workspace._id}>
                {workspace.name}
              </option>
            ))}
          </select>
        </div>

        {loading && <p>Loading workspaces...</p>}

        {error && <p>{error}</p>}

        {!loading && !error && workspaces.length === 0 && (
          <p className="empty-state">
            No workspaces found. Create your first workspace to get started.
          </p>
        )}

        <div className="projects-grid workspace-grid">
          {!loading &&
            workspaces.map((workspace) => (
              <div
                className={`workspace-card ${
                  selectedWorkspace?._id === workspace._id
                    ? "selected"
                    : ""
                }`}
                onClick={() => setSelectedWorkspace(workspace)}
                key={workspace._id}
              >
                <div className="workspace-card-content">
                  <UsersRound className="workspace-icon" />

                  <div className="workspace_name">
                    <h3>{workspace.name}</h3>
                    <p className="project-description">
                      {workspace.description ||
                        "No description provided"}
                    </p>
                  </div>
                </div>

                <div className="workspace-actions">
                  <button
                    className="edit-task-button"
                    type="button"
                    title="Manage workspace members"
                    aria-label={`Manage members of ${workspace.name}`}
                    onClick={(e) => {
                      e.stopPropagation();
                      setManagingWorkspace(workspace);
                    }}
                  >
                    <Users size={18} />
                  </button>
                  <button
                    className="edit-task-button"
                    type="button"
                    onClick={(e) => {
                      e.stopPropagation();
                      setEditingWorkspace(workspace);
                    }}
                  >
                    <Pencil size={18} />
                  </button>

                  <button
                    type="button"
                    className="delete-task-button"
                    disabled={deletingWorkspaceId === workspace._id}
                    onClick={(e) => {
                      e.stopPropagation();
                      handleDeleteWorkspace(workspace._id);
                    }}
                  >
                    <Trash size={18} />
                  </button>
                </div>
              </div>
            ))}
        </div>
      </section>

      <section className="dashboard-stats">
        {stats.map((stat) => {
          const Icon = stat.icon;

          return (
            <div className="stat-card" key={stat.title}>
              <div className="stat-info">
                <p>{stat.title}</p>
                <h2>{stat.value}</h2>
              </div>

              <div className="stat-icon">
                <Icon size={30} />
              </div>
            </div>
          );
        })}
      </section>

      <section className="recent-projects">
        <div className="section-header">
          <div>
            <h2 className="header-title">
              <Folder className="header-icon" />
              <span className="section-title">Recent Projects</span>
            </h2>
            <p>Track the progress of your projects</p>
          </div>

          <button
            className="create-project-button"
            disabled={!selectedWorkspace}
            onClick={() => setShowCreateProject(true)}
          >
            <Plus size={18} />
            Create Project
          </button>
        </div>

        {!selectedWorkspace ? (
          <p className="empty-state">
            Select a workspace above to view its projects.
          </p>
        ) : projectsLoading ? (
          <p>Loading projects...</p>
        ) : projectError ? (
          <p>{projectError}</p>
        ) : projects.length === 0 ? (
          <p className="empty-state">
            No projects in this workspace yet. Create a project to get started.
          </p>
        ) : (
          <div className="projects-grid">
            {projects.map((project) => (
              <div className="project-card" key={project._id}>
                <div className="project-icon">
                  <CodeXml className="p-icon" />
                </div>

                <div className="project-content">
                  <h3>{project.name}</h3>

                  <p className="project-description">
                    {project.description ||
                      "No description provided"}
                  </p>

                  <div className="workspace-action">
                    <button
                      className="edit-task-button"
                      type="button"
                      onClick={() => setEditingProject(project)}
                    >
                      <Pencil size={18} />
                    </button>

                    <button
                      type="button"
                      className="delete-task-button-p"
                      disabled={deletingProjectId === project._id}
                      onClick={() => handleDeleteProject(project._id)}
                    >
                      <Trash size={18} />
                    </button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </section>

      <section className="project-files-area">
        <div className="section-header">
          <div>
            <h2>Project Files</h2>
            <p>Upload and manage shared project documents</p>
          </div>

          <select
            className="workspace-select"
            value={effectiveFilesProjectId}
            disabled={projects.length === 0 || projectsLoading}
            onChange={(event) => setFilesProjectId(event.target.value)}
          >
            {projects.length === 0 ? (
              <option value="">No projects available</option>
            ) : (
              projects.map((project) => (
                <option key={project._id} value={project._id}>
                  {project.name}
                </option>
              ))
            )}
          </select>
        </div>

        {selectedWorkspace &&
        effectiveFilesProjectId &&
        !projectsLoading && (
          <ProjectFiles
            key={effectiveFilesProjectId}
            project={projects.find(
              (project) => project._id === effectiveFilesProjectId
            )}
          />
        )}
      </section>

      <section className="task-overview">
        <div className="section-header">
          <div>
            <h2>Recent Tasks</h2>
            <p>Keep track of your latest activities</p>
          </div>

          <button
            className="create-project-button"
            disabled={
              projects.length === 0 ||
              projectsLoading ||
              tasksLoading
            }
            onClick={() => {
              setSelectedProject(
                projects.length === 1 ? projects[0]._id : ""
              );

              setShowTaskForm(false);
              setShowCreateTask(true);
            }}
          >
            <Plus size={18} />
            Create Task
          </button>
        </div>

        <div className="task-filters">
          <input
            type="text"
            placeholder="Search tasks..."
            value={searchTask}
            onChange={(e) => setSearchTask(e.target.value)}
          />

          <select
            value={filterStatus}
            onChange={(e) => setFilterStatus(e.target.value)}
          >
            <option value="all">All Statuses</option>
            <option value="todo">To Do</option>
            <option value="in-progress">In Progress</option>
            <option value="completed">Completed</option>
          </select>

          <select
            value={filterPriority}
            onChange={(e) => setFilterPriority(e.target.value)}
          >
            <option value="all">All Priorities</option>
            <option value="low">Low Priority</option>
            <option value="medium">Medium Priority</option>
            <option value="high">High Priority</option>
          </select>

          <select
            value={sortOrder}
            onChange={(e) => setSortOrder(e.target.value)}
          >
            <option value="newest">Newest First</option>
            <option value="oldest">Oldest First</option>
          </select>

          <button
            type="button"
            onClick={() => {
              setSearchTask("");
              setFilterStatus("all");
              setFilterPriority("all");
              setSortOrder("newest");
            }}
          >
            Reset
          </button>
        </div>

        {showCreateTask && !showTaskForm && (
          <div className="form-group">
            <label htmlFor="task-project" className="form-head">
              Select Project
            </label>

            <select
              className="workspace-select"
              id="task-project"
              value={selectedProject}
              onChange={(e) => setSelectedProject(e.target.value)}
            >
              <option value="">Choose a project</option>

              {projects.map((project) => (
                <option key={project._id} value={project._id}>
                  {project.name}
                </option>
              ))}
            </select>

            <div className="workspace-modal-actions">
              <button type="button" onClick={handleCloseTask}>
                Cancel
              </button>

              <button
                type="button"
                disabled={!selectedProject}
                onClick={() => setShowTaskForm(true)}
              >
                Continue
              </button>
            </div>
          </div>
        )}

        {taskActionError && (
          <p className="workspace-error">{taskActionError}</p>
        )}

        {tasksLoading ? (
          <p>Loading tasks...</p>
        ) : tasksError ? (
          <p>{tasksError}</p>
        ) : tasks.length === 0 ? (
          <p className="empty-state">
            No tasks in this workspace yet. Create a task to get started.
          </p>
        ) : filteredTasks.length === 0 ? (
          <p className="empty-state">
            No tasks match your search or filters. Try changing your search or resetting the filters.
          </p>
        ) : (
          <div className="tasks-container">
            {filteredTasks.map((task) => (
              <div className="task-row" key={task._id}>
                <div className="task-details">
                  <h3>{task.title}</h3>

                  <p>
                    {task.projectName ||
                      (typeof task.project === "object"
                        ? task.project?.name
                        : "") ||
                      "Project"}
                  </p>
                </div>

                <span
                  className={`task-priority ${(
                    task.priority || "medium"
                  ).toLowerCase()}`}
                >
                  {task.priority || "medium"}
                </span>

                <select
                  className={`task-status-select ${(task.status || "todo").toLowerCase()}`}
                  value={task.status || "todo"}
                  disabled={updatingTaskId === task._id}
                  onChange={(e) =>
                    handleTaskStatusChange(
                      task._id,
                      e.target.value
                    )
                  }
                >
                  <option value="todo">To Do</option>
                  <option value="in-progress">In Progress</option>
                  <option value="completed">Completed</option>
                </select>

                <div className="task-actions">
                  <button
                    type="button"
                    onClick={() => setViewingTask(task)}
                  >
                    Details
                  </button>

                  <button
                    type="button"
                    onClick={() => setEditingTask(task)}
                  >
                    Edit
                  </button>

                  <button
                    type="button"
                    className="delete-task-button"
                    disabled={deletingTaskId === task._id}
                    onClick={() => handleDeleteTask(task._id)}
                  >
                    {deletingTaskId === task._id
                      ? "Deleting..."
                      : "Delete"}
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </section>

      {managingWorkspace && (
        <TeamMembersModal
          mode="workspace"
          entity={managingWorkspace}
          onClose={() => setManagingWorkspace(null)}
          onChanged={() => {
            // Refresh workspace data so removed members and role changes are reflected.
            api.get("/workspaces").then((response) => {
              const nextWorkspaces = response.data.data || [];
              setWorkspaces(nextWorkspaces);
              const current = nextWorkspaces.find((item) => item._id === managingWorkspace._id);
              if (current) setSelectedWorkspace(current);
            }).catch((requestError) => console.error("Could not refresh workspaces:", requestError));
          }}
        />
      )}

      {showCreateWorkspace && (
        <CreateWorkspace
          onClose={() => setShowCreateWorkspace(false)}
          onWorkspaceCreated={handleWorkspaceCreated}
        />
      )}

      {showCreateProject && selectedWorkspace && (
        <CreateProject
          workspaceId={selectedWorkspace._id}
          onClose={() => setShowCreateProject(false)}
          onProjectCreated={handleProjectCreated}
        />
      )}

      {showCreateTask && showTaskForm && selectedProject && (
        <CreateTask
          projectId={selectedProject}
          onClose={handleCloseTask}
          onTaskCreated={handleTaskCreated}
        />
      )}

      {viewingTask && (
        <TaskDetails
          task={viewingTask}
          onClose={() => setViewingTask(null)}
        />
      )}

      {editingTask && (
        <EditTask
          key={editingTask._id}
          task={editingTask}
          onClose={() => setEditingTask(null)}
          onTaskUpdated={handleTaskUpdated}
        />
      )}

      {editingWorkspace && (
        <EditWorkspace
          workspace={editingWorkspace}
          onClose={() => setEditingWorkspace(null)}
          onWorkspaceUpdated={handleWorkspaceUpdated}
        />
      )}

      {editingProject && (
        <EditProject
          project={editingProject}
          onClose={() => setEditingProject(null)}
          onProjectUpdated={handleProjectUpdated}
        />
      )}
    </div>
  );
}
