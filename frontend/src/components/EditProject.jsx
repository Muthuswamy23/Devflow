
import { useState } from "react";
import api from "../services/api";
import "../styles/createWorkspace.css";

export default function EditProject({
  project,
  onClose,
  onProjectUpdated,
}) {
  const [name, setName] = useState(project.name || "");
  const [description, setDescription] = useState(
    project.description || ""
  );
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

      const response = await api.put(
        `/project/${project._id}`,
        {
          name: name.trim(),
          description: description.trim(),
        }
      );

      onProjectUpdated(response.data.data);
    } catch (err) {
      setError(
        err.response?.data?.message ||
          "Failed to update project"
      );
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="workspace-modal-overlay">
      <div className="workspace-modal">
        <div className="workspace-modal-header">
          <h2>Edit Project</h2>

          <button type="button" onClick={onClose}>
            &times;
          </button>
        </div>

        <p className="workspace-modal-subtitle">
          Update your project details.
        </p>

        <form onSubmit={handleSubmit}>
          <div className="form-group">
            <label htmlFor="project-name">
              Project Name
            </label>

            <input
              id="project-name"
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="Enter project name"
              required
            />
          </div>

          <div className="form-group">
            <label htmlFor="project-description">
              Description
            </label>

            <textarea
              id="project-description"
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="Describe your project"
              rows={3}
            />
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
              {loading ? "Saving..." : "Save Changes"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
