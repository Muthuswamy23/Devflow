import { useState } from "react";
import api from "../services/api";
import "../styles/createWorkspace.css";

export default function CreateProject({
  workspaceId,
  onClose,
  onProjectCreated,
}) {
  const [name, setName] = useState("");
  const [description, setDescription] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  async function handleSubmit(e) {
    e.preventDefault();

    if (!name.trim()) {
      setError("Project name is required");
      return;
    }

    try {
      setLoading(true);
      setError("");

      const response = await api.post("/project", {
        name: name.trim(),
        description: description.trim(),
        workspaceId,
      });

      onProjectCreated(response.data.data);
      onClose();
    } catch (err) {
      setError(
        err.response?.data?.message || "Failed to create project"
      );
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="workspace-modal-overlay">
      <div className="workspace-modal">
        <div className="workspace-modal-header">
          <h2>Create Project</h2>
          <button type="button" onClick={onClose}>
            &times;
          </button>
        </div>

        <p className="workspace-modal-subtitle">
          Create a project inside your selected workspace.
        </p>

        <form onSubmit={handleSubmit}>
          <div className="form-group">
            <label htmlFor="project-name">Project Name</label>
            <input
              id="project-name"
              type="text"
              placeholder="e.g. DevFlow Frontend"
              value={name}
              onChange={(e) => setName(e.target.value)}
              required
            />
          </div>

          <div className="form-group">
            <label htmlFor="project-description">Description</label>
            <textarea
              id="project-description"
              placeholder="Describe your project"
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              rows={4}
            />
          </div>

          {error && <p className="workspace-error">{error}</p>}

          <div className="workspace-modal-actions">
            <button
              type="button"
              onClick={onClose}
              disabled={loading}
            >
              Cancel
            </button>

            <button type="submit" disabled={loading}>
              {loading ? "Creating..." : "Create Project"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
