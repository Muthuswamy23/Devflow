import { useCallback, useEffect, useState } from "react";
import { Bell, Check, CircleUserRound, LogOut, ShieldCheck } from "lucide-react";
import { Link, useNavigate } from "react-router-dom";
import api from "../services/api";
import { useAuth } from "../context/useAuth";
import { MessageBanner, PageHeader, StatePanel } from "../components/PagePrimitives";
import { getErrorMessage } from "../utils/pageUtils";
import "../styles/page-shared.css";
import "../styles/settings.css";

export default function Settings() {
  const { logout } = useAuth();
  const navigate = useNavigate();
  const [profile, setProfile] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const loadProfile = useCallback(async () => {
    setLoading(true);
    setError("");
    try {
      const response = await api.get("/users/me");
      setProfile(response.data);
    } catch (requestError) {
      setError(getErrorMessage(requestError, "Could not load your account details."));
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    let active = true;
    api.get("/users/me")
      .then((response) => {
        if (active) setProfile(response.data);
      })
      .catch((requestError) => {
        if (active) setError(getErrorMessage(requestError, "Could not load your account details."));
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => { active = false; };
  }, []);

  async function handleLogout() {
    await logout();
    navigate("/login", { replace: true });
  }

  const initials = profile?.name
    ? profile.name.trim().split(/\s+/).slice(0, 2).map((part) => part[0]).join("").toUpperCase()
    : "DF";

  return (
    <div className="df-page settings-page">
      <PageHeader eyebrow="YOUR ACCOUNT" title="Settings" description="Review your account details and available preferences." />
      <MessageBanner>{error}</MessageBanner>

      {loading ? (
        <StatePanel title="Loading account details" description="Retrieving your signed-in profile…" />
      ) : error ? (
        <StatePanel title="Profile unavailable" description={error} tone="error" action={<button className="df-secondary-button" type="button" onClick={loadProfile}>Try again</button>} />
      ) : (
        <div className="settings-layout">
          <section className="df-section-card settings-profile-card">
            <div className="settings-section-heading"><span className="settings-section-icon"><CircleUserRound size={18} /></span><div><h2>Profile</h2><p>Basic details for the account you’re signed in with.</p></div></div>
            <div className="settings-profile-summary"><span className="settings-avatar">{initials}</span><div><h3>{profile?.name || "DevFlow member"}</h3><p>{profile?.email || "Email unavailable"}</p></div><span className="settings-signed-in"><span /> Signed in</span></div>
            <div className="settings-detail-grid">
              <div><span>Name</span><strong>{profile?.name || "—"}</strong></div>
              <div><span>Email</span><strong>{profile?.email || "—"}</strong></div>
            </div>
            <p className="settings-readonly-note">Profile editing is not available in the current backend.</p>
          </section>

          <section className="df-section-card settings-option-card">
            <div className="settings-section-heading"><span className="settings-section-icon"><Bell size={18} /></span><div><h2>Notifications</h2><p>Review the updates currently available for your account.</p></div></div>
            <div className="settings-option-row"><div><strong>Project activity</strong><p>View recent project and task updates in your inbox.</p></div><Link className="df-secondary-button" to="/notifications">Open inbox</Link></div>
            <p className="settings-readonly-note">Notification preference controls are not available in the current backend.</p>
          </section>

          <section className="df-section-card settings-option-card">
            <div className="settings-section-heading"><span className="settings-section-icon"><ShieldCheck size={18} /></span><div><h2>Security</h2><p>Keep track of the account actions supported by this version.</p></div></div>
            <div className="settings-security-status"><span><Check size={16} /></span><div><strong>Signed in securely</strong><p>Your session uses the existing DevFlow authentication token.</p></div></div>
            <p className="settings-readonly-note">Password changes and session management need additional backend routes.</p>
          </section>

          <section className="df-section-card settings-session-card">
            <div><h2>Session</h2><p>Sign out of DevFlow on this device.</p></div>
            <button className="df-danger-button" type="button" onClick={handleLogout}><LogOut size={16} /> Log out</button>
          </section>
        </div>
      )}
    </div>
  );
}
