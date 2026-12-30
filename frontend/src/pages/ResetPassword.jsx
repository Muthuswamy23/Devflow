
import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import {
  ArrowLeft,
  LockKeyhole,
  Eye,
  EyeOff,
  CheckCircle,
} from "lucide-react";

import api from "../services/api";
import "../styles/login.css";

export default function ResetPassword() {
  const [token] = useState(() => {
    const params = new URLSearchParams(window.location.search);
    const receivedToken = params.get("token");

    // Remove the token from the visible browser URL.
    window.history.replaceState(
      {},
      document.title,
      window.location.pathname
    );

    return receivedToken || "";
  });

  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");

  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState(false);

  const navigate = useNavigate();

  async function handleSubmit(e) {
    e.preventDefault();

    setError("");

    if (!token) {
      setError("Invalid or missing password reset link.");
      return;
    }

    if (password.length < 8) {
      setError("Password must contain at least 8 characters.");
      return;
    }

    if (new TextEncoder().encode(password).length > 72) {
      setError("Password must not exceed 72 bytes.");
      return;
    }

    if (password !== confirmPassword) {
      setError("Passwords do not match.");
      return;
    }

    setLoading(true);

    try {
      await api.post("/auth/reset-password", {
        token,
        password,
      });

      setSuccess(true);
    } catch (err) {
      setError(
        err.response?.data?.message ||
          "Unable to reset password. Your link may have expired."
      );
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="login-page">
      <div className="login-container">
        <div className="login-greeting">
          <h1>Reset Password</h1>
          <p>Create a new password for your DevFlow account.</p>
        </div>

        {success ? (
          <div className="reset-success" role="status">
            <CheckCircle size={42} />
            <h3>Password updated successfully!</h3>
            <p>You can now sign in using your new password.</p>

            <button
              type="button"
              className="login-button"
              onClick={() => navigate("/login", { replace: true })}
            >
              <p>Go to Login</p>
            </button>
          </div>
        ) : !token ? (
          <div className="reset-success" role="alert">
            <p>Invalid or missing password reset link.</p>
            <Link to="/forgot-password" className="link">
              Request another reset link
            </Link>
          </div>
        ) : (
          <form className="login-form" onSubmit={handleSubmit}>
            <div className="login-data">
              <label>
                <LockKeyhole />
              </label>

              <input
                type={showPassword ? "text" : "password"}
                placeholder="New password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                required
                autoComplete="new-password"
              />

              <button
                type="button"
                className="eye"
                onClick={() => setShowPassword((prev) => !prev)}
                aria-label={showPassword ? "Hide password" : "Show password"}
              >
                {showPassword ? <Eye /> : <EyeOff />}
              </button>
            </div>

            <div className="login-data">
              <label>
                <LockKeyhole />
              </label>

              <input
                type={showConfirmPassword ? "text" : "password"}
                placeholder="Confirm new password"
                value={confirmPassword}
                onChange={(e) => setConfirmPassword(e.target.value)}
                required
                autoComplete="new-password"
              />

              <button
                type="button"
                className="eye"
                onClick={() =>
                  setShowConfirmPassword((prev) => !prev)
                }
                aria-label={
                  showConfirmPassword
                    ? "Hide password"
                    : "Show password"
                }
              >
                {showConfirmPassword ? <Eye /> : <EyeOff />}
              </button>
            </div>

            {error && (
              <p className="msg" role="alert">
                {error}
              </p>
            )}

            <button
              type="submit"
              className="login-button"
              disabled={loading}
            >
              <p>{loading ? "Updating..." : "Update Password"}</p>
            </button>
          </form>
        )}

        <p className="create-account">
          <Link to="/login" className="link">
            <ArrowLeft /> Back to Login
          </Link>
        </p>
      </div>
    </div>
  );
}
