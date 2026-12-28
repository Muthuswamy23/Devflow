import { useEffect, useRef, useState } from "react";
import { Download, FileText, Trash2, Upload } from "lucide-react";
import api from "../services/api";
import "../styles/project-files.css";

function formatSize(bytes) {
  if (!bytes) return "0 B";
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
}

export default function ProjectFiles({ project }) {
  const [files, setFiles] = useState([]);
  const [loading, setLoading] = useState(true);
  const [uploading, setUploading] = useState(false);
  const [deletingId, setDeletingId] = useState(null);
  const [error, setError] = useState("");
  const inputRef = useRef(null);

const projectId = project?._id;

  async function loadFiles() {
    if (!projectId) {
      setFiles([]);
      setLoading(false);
      return;
    }

    try {
      const response = await api.get(`/files/project/${projectId}`);
      setFiles(response.data.data || []);
      setError("");
    } catch (err) {
      setError(err.response?.data?.message || "Failed to load project files.");
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    if (!projectId) return undefined;

    let cancelled = false;

    async function fetchFiles() {
      try {
        const response = await api.get(`/files/project/${projectId}`);
        if (!cancelled) {
          setFiles(response.data.data || []);
          setError("");
        }
      } catch (err) {
        if (!cancelled) {
          setError(err.response?.data?.message || "Failed to load project files.");
        }
      } finally {
        if (!cancelled) setLoading(false);
      }
    }

    fetchFiles();
    return () => { cancelled = true; };
  }, [projectId]);

  async function handleUpload(event) {
    const selectedFile = event.target.files?.[0];
    if (!selectedFile) return;

    const formData = new FormData();
    formData.append("file", selectedFile);
    if (!projectId) return;
    formData.append("projectId", projectId);

    try {
      setUploading(true);
      setError("");
      await api.post("/upload", formData, {
        headers: { "Content-Type": "multipart/form-data" },
      });
      await loadFiles();
    } catch (err) {
      setError(err.response?.data?.message || "File upload failed.");
    } finally {
      setUploading(false);
      event.target.value = "";
    }
  }

  async function handleDownload(file) {
    try {
      setError("");
      const response = await api.get(`/files/${file._id}/download`, {
        responseType: "blob",
      });
      const blobUrl = window.URL.createObjectURL(response.data);
      const anchor = document.createElement("a");
      anchor.href = blobUrl;
      anchor.download = file.originalName;
      document.body.appendChild(anchor);
      anchor.click();
      anchor.remove();
      window.URL.revokeObjectURL(blobUrl);
    } catch (err) {
      setError(err.response?.data?.message || "File download failed.");
    }
  }

  async function handleDelete(file) {
    if (!window.confirm(`Delete ${file.originalName}? This cannot be undone.`)) return;

    try {
      setDeletingId(file._id);
      setError("");
      await api.delete(`/files/${file._id}`);
      setFiles((previous) => previous.filter((item) => item._id !== file._id));
    } catch (err) {
      setError(err.response?.data?.message || "File deletion failed.");
    } finally {
      setDeletingId(null);
    }
  }

  return (
    <section className="project-files-section">
      <div className="project-files-header">
        <div>
          <h2>Project Files</h2>
          <p>Share documents and resources with this project.</p>
        </div>
        <button
          type="button"
          className="project-files-upload-button"
          disabled={uploading}
          onClick={() => inputRef.current?.click()}
        >
          <Upload size={16} /> {uploading ? "Uploading..." : "Upload file"}
        </button>
        <input
          ref={inputRef}
          type="file"
          accept=".pdf,.png,.jpg,.jpeg,.txt,application/pdf,image/png,image/jpeg,text/plain"
          hidden
          onChange={handleUpload}
        />
      </div>

      <p className="project-files-hint">PDF, PNG, JPG and TXT files · Maximum 10 MB</p>
      {error && <p className="project-files-error">{error}</p>}
      {loading ? (
        <p className="project-files-empty">Loading files...</p>
      ) : files.length === 0 ? (
        <p className="project-files-empty">No files uploaded to this project yet.</p>
      ) : (
        <div className="project-files-list">
          {files.map((file) => (
            <div className="project-file-row" key={file._id}>
              <div className="project-file-icon"><FileText size={20} /></div>
              <div className="project-file-info">
                <strong title={file.originalName}>{file.originalName}</strong>
                <span>{formatSize(file.size)} · {file.uploadedBy?.name || "Team member"}</span>
              </div>
              <button type="button" title="Download file" onClick={() => handleDownload(file)}>
                <Download size={17} />
              </button>
              <button
                type="button"
                title="Delete file"
                disabled={deletingId === file._id}
                onClick={() => handleDelete(file)}
              >
                <Trash2 size={17} />
              </button>
            </div>
          ))}
        </div>
      )}
    </section>
  );
}
