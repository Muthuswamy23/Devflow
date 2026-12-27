
import { useState } from "react";
import api from "../services/api";
import "../styles/createWorkspace.css";

export default function EditTask({
  task,
  onClose,
  onTaskUpdated,
}) {
  const [title, setTitle] = useState(task.title || "");
  const [description, setDescription] = useState(
    task.description || ""
  );
  const [priority, setPriority] = useState(
    task.priority || "medium"
  );
  const [status, setStatus] = useState(
    task.status || "todo"
  );
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  async function handleSubmit(e) {
    e.preventDefault();

    if (!title.trim()) {
      setError("Task title is required");
      return;
    }

    try {
      setLoading(true);
      setError("");

      const response = await api.put(`/tasks/${task._id}`, {
        title: title.trim(),
        description: description.trim(),
        priority,
        status,
      });

      onTaskUpdated(response.data.data);
    } catch (err) {
      setError(
        err.response?.data?.message || "Failed to update task"
      );
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="workspace-modal-overlay">
      <div className="workspace-modal">
        <div className="workspace-modal-header">
          <h2>Edit Task</h2>

          <button type="button" onClick={onClose}>
            &times;
          </button>
        </div>

        <p className="workspace-modal-subtitle">
          Update your task details.
        </p>

        <form onSubmit={handleSubmit}>
          <div className="form-group">
            <label htmlFor="edit-task-title">Task Title</label>

            <input
              id="edit-task-title"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="Enter task title"
              required
            />
          </div>

          <div className="form-group">
            <label htmlFor="edit-task-description">
              Description
            </label>

            <textarea
              id="edit-task-description"
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="Describe the task"
              rows={3}
            />
          </div>

          <div className="form-group">
            <label htmlFor="edit-task-priority">Priority</label>

            <select
              id="edit-task-priority"
              value={priority}
              onChange={(e) => setPriority(e.target.value)}
            >
              <option value="low">Low</option>
              <option value="medium">Medium</option>
              <option value="high">High</option>
            </select>
          </div>

          <div className="form-group">
            <label htmlFor="edit-task-status">Status</label>

            <select
              id="edit-task-status"
              value={status}
              onChange={(e) => setStatus(e.target.value)}
            >
              <option value="todo">To Do</option>
              <option value="in-progress">In Progress</option>
              <option value="completed">Completed</option>
            </select>
          </div>

          {error && (
            <p className="workspace-error">{error}</p>
          )}

          <div className="workspace-modal-actions">
            <button
              type="button"
              onClick={onClose}
              disabled={loading}
            >
              Cancel
            </button>

            <button type="submit" disabled={loading}>
              {loading ? "Updating..." : "Save Changes"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
