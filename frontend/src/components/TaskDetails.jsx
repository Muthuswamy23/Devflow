import { useEffect, useState } from "react";
import api from "../services/api";
import "../styles/task-details.css";

export default function TaskDetails({ task, onClose }) {
  const [comments, setComments] = useState([]);
  const [content, setContent] = useState("");
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    let cancelled = false;

    async function fetchComments() {
      try {
        setLoading(true);
        setError("");
        const response = await api.get(`/comments/task/${task._id}`);
        if (!cancelled) {
          setComments(response.data.comment || response.data.data || []);
        }
      } catch (err) {
        if (!cancelled) {
          setError(err.response?.data?.message || "Failed to load comments.");
        }
      } finally {
        if (!cancelled) setLoading(false);
      }
    }

    fetchComments();
    return () => { cancelled = true; };
  }, [task._id]);

  async function handleAddComment(event) {
    event.preventDefault();
    const trimmedContent = content.trim();

    if (trimmedContent.length < 3) {
      setError("Comment must contain at least 3 characters.");
      return;
    }

    try {
      setSubmitting(true);
      setError("");
      const response = await api.post("/comments", {
        content: trimmedContent,
        taskId: task._id,
      });
      const newComment = response.data.data;
      if (newComment) setComments((previous) => [...previous, newComment]);
      setContent("");
    } catch (err) {
      setError(err.response?.data?.message || "Failed to add comment.");
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div className="task-details-overlay" onMouseDown={(event) => {
      if (event.target === event.currentTarget) onClose();
    }}>
      <section className="task-details-modal" role="dialog" aria-modal="true" aria-labelledby="task-details-title">
        <header className="task-details-header">
          <div>
            <p className="task-details-eyebrow">TASK</p>
            <h2 id="task-details-title">{task.title}</h2>
          </div>
          <button type="button" className="task-details-close" onClick={onClose} aria-label="Close task details">×</button>
        </header>

        <div className="task-details-meta">
          <span>Status: {task.status || "todo"}</span>
          <span>Priority: {task.priority || "medium"}</span>
          <span>Project: {task.projectName || "Project"}</span>
        </div>

        <div className="task-details-description">
          <h3>Description</h3>
          <p>{task.description || "No description provided."}</p>
        </div>

        <div className="task-comments-section">
          <div className="task-comments-heading">
            <h3>Discussion</h3>
            <span>{comments.length} {comments.length === 1 ? "comment" : "comments"}</span>
          </div>

          {loading ? (
            <p className="task-comments-empty">Loading comments...</p>
          ) : comments.length === 0 ? (
            <p className="task-comments-empty">No comments yet. Start the discussion.</p>
          ) : (
            <div className="task-comments-list">
              {comments.map((comment) => (
                <article className="task-comment" key={comment._id}>
                  <div className="task-comment-topline">
                    <strong>{comment.user?.name || "Team member"}</strong>
                    <time>{comment.createdAt ? new Date(comment.createdAt).toLocaleString() : ""}</time>
                  </div>
                  <p>{comment.content}</p>
                </article>
              ))}
            </div>
          )}

          {error && <p className="task-details-error" role="alert">{error}</p>}

          <form className="task-comment-form" onSubmit={handleAddComment}>
            <textarea
              value={content}
              onChange={(event) => setContent(event.target.value)}
              placeholder="Write a comment..."
              rows={3}
              minLength={3}
              maxLength={500}
              required
            />
            <div className="task-comment-form-footer">
              <small>{content.length}/500</small>
              <button type="submit" disabled={submitting || content.trim().length < 3}>
                {submitting ? "Posting..." : "Post comment"}
              </button>
            </div>
          </form>
        </div>
      </section>
    </div>
  );
}
