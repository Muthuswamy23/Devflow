
import { useEffect, useState } from "react";
import { User, Mail, ShieldCheck } from "lucide-react";
import api from "../services/api";
import "../styles/profile.css";

export default function Profile() {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    async function fetchProfile() {
      try {
        const response = await api.get("/users/me");

        setUser({
          id: response.data.id,
          name: response.data.name,
          email: response.data.email,
        });
      } catch (err) {
        setError(
          err.response?.data?.message || "Unable to load profile"
        );
      } finally {
        setLoading(false);
      }
    }

    fetchProfile();
  }, []);

  if (loading) return <p>Loading profile...</p>;
  if (error) return <p className="profile-error">{error}</p>;
  if (!user) return <p>Profile not found.</p>;

  const initial = user.name?.charAt(0).toUpperCase() || "U";

  return (
    <div className="profile-page">
      <div className="profile-heading">
        <div>
          <h2>My Profile</h2>
          <p>Manage your personal account information.</p>
        </div>
      </div>

      <section className="profile-card">
        <div className="profile-cover" />

        <div className="profile-main">
          <div className="profile-avatar">{initial}</div>

          <div className="profile-identity">
            <h2>{user.name}</h2>
            <p>{user.email}</p>
          </div>
        </div>

        <div className="profile-divider" />

        <h3>Personal Information</h3>

        <div className="profile-information">
          <div className="profile-field">
            <div className="profile-field-icon">
              <User size={19} />
            </div>
            <div>
              <span>Full Name</span>
              <strong>{user.name}</strong>
            </div>
          </div>

          <div className="profile-field">
            <div className="profile-field-icon">
              <Mail size={19} />
            </div>
            <div>
              <span>Email Address</span>
              <strong>{user.email}</strong>
            </div>
          </div>

          <div className="profile-field">
            <div className="profile-field-icon">
              <ShieldCheck size={19} />
            </div>
            <div>
              <span>Account Status</span>
              <strong>Active</strong>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
