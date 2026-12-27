
import { useState } from "react";
import api from "../services/api";
import "../styles/createWorkspace.css";

export default function EditWorkspace({
  workspace,
  onClose,
  onWorkspaceUpdated,
}) {
  const [name, setName] = useState(workspace.name || "");
  const [description, setDescription] = useState(
    workspace.description || ""
  );
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  async function handleSubmit(e) {
    e.preventDefault();

    if (!name.trim()) {
      setError("Workspace name is required");
      return;
    }

    try {
      setLoading(true);
      setError("");

      const response = await api.put(
        `/workspaces/${workspace._id}`,
        {
          name: name.trim(),
          description: description.trim(),
        }
      );

      onWorkspaceUpdated(response.data.data);
    } catch (err) {
      setError(
        err.response?.data?.message ||
          "Failed to update workspace"
      );
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="workspace-modal-overlay">
      <div className="workspace-modal">
        <div className="workspace-modal-header">
          <h2>Edit Workspace</h2>

          <button type="button" onClick={onClose}>
            &times;
          </button>
        </div>

        <p className="workspace-modal-subtitle">
          Update your workspace details.
        </p>

        <form onSubmit={handleSubmit}>
          <div className="form-group">
            <label htmlFor="workspace-name">
              Workspace Name
            </label>

            <input
              id="workspace-name"
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="Enter workspace name"
              required
            />
          </div>

          <div className="form-group">
            <label htmlFor="workspace-description">
              Description
            </label>

            <textarea
              id="workspace-description"
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="Describe your workspace"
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
