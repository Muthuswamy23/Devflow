import { useEffect, useState } from "react";
import { LoaderCircle, Plus, Trash2, X } from "lucide-react";
import api from "../services/api";
import { createPortal } from "react-dom";
import "../styles/team-members.css";
import "../styles/page-shared.css";

const PROJECT_ROLES = ["MANAGER", "CONTRIBUTOR", "VIEWER"];


function getId(value) {
  return typeof value === "object" && value !== null ? value._id : value;
}

function getDisplayName(user) {
  if (!user) return "Unknown user";
  return user.name || user.email || "Unknown user";
}

export default function TeamMembersModal({ mode, entity, onClose, onChanged }) {
  const isProject = mode === "project";
  const entityId = entity?._id;
  const [owner, setOwner] = useState(null);
  const [members, setMembers] = useState([]);
  const [email, setEmail] = useState("");
  const [role, setRole] = useState("CONTRIBUTOR");
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [busyUserId, setBusyUserId] = useState("");
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");

  async function loadMembers() {
    if (!entityId) return;
    setLoading(true);
    setError("");
    try {
      const path = isProject
        ? `/project/${entityId}/members`
        : `/workspaces/${entityId}/members`;
      const response = await api.get(path);
      setOwner(response.data.data?.owner || null);
      setMembers(response.data.data?.members || []);
    } catch (requestError) {
      setError(requestError.response?.data?.message || "Could not load members.");
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    if (!entityId) return undefined;

    let cancelled = false;

    async function fetchMembers() {
      try {
        const path = isProject
          ? `/project/${entityId}/members`
          : `/workspaces/${entityId}/members`;
        const response = await api.get(path);
        if (!cancelled) {
          setOwner(response.data.data?.owner || null);
          setMembers(response.data.data?.members || []);
          setError("");
        }
      } catch (requestError) {
        if (!cancelled) {
          setError(requestError.response?.data?.message || "Could not load members.");
        }
      } finally {
        if (!cancelled) setLoading(false);
      }
    }

    fetchMembers();
    return () => { cancelled = true; };
  }, [entityId, isProject]);

  async function handleAdd(event) {
    event.preventDefault();
    if (!email.trim()) {
      setError("Enter the registered user's email address.");
      return;
    }
    setSaving(true);
    setError("");
    setNotice("");
    try {
      const path = isProject
        ? `/project/${entityId}/members`
        : `/workspaces/${entityId}/members`;
      await api.post(path, isProject ? { email: email.trim(), role } : { email: email.trim() });
      setEmail("");
      setNotice(isProject ? "Project member assigned successfully." : "Workspace member added successfully.");
      await loadMembers();
      onChanged?.();
    } catch (requestError) {
      setError(requestError.response?.data?.message || "Could not add this member.");
    } finally {
      setSaving(false);
    }
  }

  async function handleRemove(userId) {
    if (!window.confirm("Remove this member? Their access will be revoked.")) return;
    setBusyUserId(userId);
    setError("");
    setNotice("");
    try {
      const path = isProject
        ? `/project/${entityId}/members/${userId}`
        : `/workspaces/${entityId}/members/${userId}`;
      await api.delete(path);
      setNotice("Member removed successfully.");
      await loadMembers();
      onChanged?.();
    } catch (requestError) {
      setError(requestError.response?.data?.message || "Could not remove this member.");
    } finally {
      setBusyUserId("");
    }
  }

  async function handleRoleChange(userId, nextRole) {
    setBusyUserId(userId);
    setError("");
    try {
      await api.patch(`/project/${entityId}/members/${userId}`, { role: nextRole });
      setMembers((current) => current.map((member) =>
        getId(member.user) === userId ? { ...member, role: nextRole } : member
      ));
      setNotice("Member role updated.");
      onChanged?.();
    } catch (requestError) {
      setError(requestError.response?.data?.message || "Could not update this role.");
      await loadMembers();
    } finally {
      setBusyUserId("");
    }
  }

  const title = isProject ? "Project members" : "Workspace members";

  return createPortal(
  (
    <div className="df-dialog-backdrop" role="presentation" onMouseDown={(event) => {
      if (event.target === event.currentTarget) onClose();
    }}>
      <section className="df-dialog team-members-dialog" role="dialog" aria-modal="true" aria-labelledby="team-members-title">
        <header className="df-dialog-header">
          <div>
            <h2 id="team-members-title">{title}</h2>
            <p>{entity?.name || "Selected workspace"} · {isProject ? "Only assigned members can access this project." : "Add registered users to this workspace."}</p>
          </div>
          <button className="df-icon-button" type="button" onClick={onClose} aria-label="Close members dialog"><X size={19} /></button>
        </header>

        <form className="df-form team-members-form" onSubmit={handleAdd}>
          <label className="df-field">
            Email address
            <input type="email" value={email} onChange={(event) => setEmail(event.target.value)} placeholder="teammate@example.com" required />
          </label>
          {isProject && (
            <label className="df-field">
              Project role
              <select value={role} onChange={(event) => setRole(event.target.value)}>
                {PROJECT_ROLES.map((item) => <option key={item} value={item}>{item}</option>)}
              </select>
            </label>
          )}
          <div className="team-members-submit">
            <button className="df-primary-button" type="submit" disabled={saving || !email.trim()}>
              {saving ? <LoaderCircle className="df-spin" size={16} /> : <Plus size={16} />}
              {saving ? "Adding…" : "Add member"}
            </button>
          </div>
        </form>

        {error && <p className="df-form-error team-members-feedback" role="alert">{error}</p>}
        {notice && <p className="team-members-notice" role="status">{notice}</p>}

        <div className="team-members-list-wrap">
          <h3>People with access</h3>
          {loading ? (
            <p className="team-members-empty"><LoaderCircle className="df-spin" size={17} /> Loading members…</p>
          ) : (
            <div className="team-members-list">
              {owner && (
                <div className="team-member-row" key={`owner-${getId(owner)}`}>
                  <div className="team-member-avatar">{getDisplayName(owner).slice(0, 1).toUpperCase()}</div>
                  <div className="team-member-identity"><strong>{getDisplayName(owner)}</strong><span>{owner.email || "Workspace/project owner"}</span></div>
                  <span className="team-member-role">{isProject ? "OWNER" : "OWNER"}</span>
                </div>
              )}
              {members.map((member) => {
                const user = member.user;
                const userId = getId(user);
                if (!userId || (owner && userId === getId(owner))) return null;
                return (
                  <div className="team-member-row" key={userId}>
                    <div className="team-member-avatar">{getDisplayName(user).slice(0, 1).toUpperCase()}</div>
                    <div className="team-member-identity"><strong>{getDisplayName(user)}</strong><span>{user?.email || ""}</span></div>
                    {isProject ? (
                      <select className="team-member-role-select" aria-label={`Role for ${getDisplayName(user)}`} value={member.role || "CONTRIBUTOR"} disabled={busyUserId === userId} onChange={(event) => handleRoleChange(userId, event.target.value)}>
                        {PROJECT_ROLES.map((item) => <option key={item} value={item}>{item}</option>)}
                      </select>
                    ) : <span className="team-member-role">{member.role || "MEMBER"}</span>}
                    <button className="df-icon-button danger" type="button" title="Remove member" aria-label={`Remove ${getDisplayName(user)}`} disabled={busyUserId === userId} onClick={() => handleRemove(userId)}><Trash2 size={16} /></button>
                  </div>
                );
              })}
              {!owner && members.length === 0 && <p className="team-members-empty">No members found.</p>}
              {owner && members.length === 0 && <p className="team-members-empty">No additional members yet.</p>}
            </div>
          )}
        </div>
        <footer className="team-members-footer"><button className="df-secondary-button" type="button" onClick={onClose}>Done</button></footer>
      </section>
     </div>
  ),
  document.body
);
}
