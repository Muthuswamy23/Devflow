import { useState } from "react";
import api from "../services/api";
import "../styles/createWorkspace.css";

export default function CreateWorkspace({ onClose, onWorkspaceCreated }) {
  const [name, setName] = useState("");
  const [description, setDescription] = useState("");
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

      const response = await api.post("/workspaces", {
        name: name.trim(),
        description: description.trim(),
      });
      onWorkspaceCreated(response.data.data);
      onClose();
    } catch (error) {
      setError(
        error.response?.data?.message || "Failed to create workspace"
      );
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="workspace-modal-overlay">
      <div className="workspace-modal">
        <div className="workspace-modal-header">
          <h2>Create Workspace</h2>
          <button type="button" onClick={onClose}>
            &times;
          </button>
        </div>
        <p className="workspace-modal-subtitle">
          Create a shared space to organize your projects and tasks.
        </p>
        <form onSubmit={handleSubmit}>
          <div className="form-group">
            <label htmlFor="workspace-name">Workspace Name</label>
            <input
              id="workspace-name"
              type="text"
              placeholder="e.g. DevFlow Team"
              value={name}
              onChange={(e) => setName(e.target.value)}
              required
            />
          </div>
          <div className="form-group">
            <label htmlFor="workspace-description">
              Description
            </label>
            <textarea
              id="workspace-description"
              placeholder="What is this workspace for?"
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              rows={4}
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
              {loading ? "Creating..." : "Create Workspace"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
