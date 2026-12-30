
import { useState } from "react";
import { Link } from "react-router-dom";
import { ArrowLeft, Mail, Send } from "lucide-react";

import api from "../services/api";
import "../styles/login.css";

export default function ForgotPassword() {
  const [email, setEmail] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState(false);

  async function handleSubmit(e) {
    e.preventDefault();

    setError("");
    setSuccess(false);
    setLoading(true);

    try {
      await api.post("/auth/forgot-password", {
        email: email.trim().toLowerCase(),
      });

      setSuccess(true);
    } catch (err) {
      setError(
        err.response?.data?.message ||
          "Unable to process your request. Please try again."
      );
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="login-page">
      <div className="login-container">
        <div className="login-greeting">
          <h1>Forgot Password?</h1>
          <p>
            Enter your registered email address. If an account exists,
            we will send you a password reset link.
          </p>
        </div>

        {!success ? (
          <form className="login-form" onSubmit={handleSubmit}>
            <div className="login-data">
              <label>
                <Mail />
              </label>

              <input
                type="email"
                placeholder="Email address"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                required
                autoComplete="email"
              />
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
              {loading ? (
                <p>Sending...</p>
              ) : (
                <p>
                  <Send />
                  <span>Send Reset Link</span>
                </p>
              )}
            </button>
          </form>
        ) : (
          <div className="reset-success" role="status">
            <h3>Check your inbox</h3>
            <p>
              If an account exists with that email address,
              you will receive instructions to reset your password.
              Please also check your spam folder.
            </p>
          </div>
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
