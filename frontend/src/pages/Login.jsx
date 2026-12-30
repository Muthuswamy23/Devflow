
import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { useAuth } from "../context/useAuth";
import {
  Mail,
  LogIn,
  LockKeyhole,
  Eye,
  EyeOff,
  ArrowRight,
} from "lucide-react";
import "../styles/login.css";

export default function Login() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");

  const [loading, setLoading] = useState(false);
  const [rememberMe, setRememberMe] = useState(false);
  const [error, setError] = useState("");
  const [message, setMessage] = useState("");

  const { login } = useAuth();
  const [showPassword, setShowPassword] = useState(false);
  const navigate = useNavigate();

  async function handleLogin(e) {
    e.preventDefault();

    setError("");
    setMessage("");
    setLoading(true);

    try {
      await login(email, password, rememberMe);
      setMessage("Login successful!");
      navigate("/dashboard", { replace: true });
    } catch (error) {
      setError(
        error.response?.data?.message ||
          "Login failed. Please try again."
      );
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="login-page">
      <div className="login-main">
        <div className="intro">
          <span className="logo"><svg  xmlns="http://www.w3.org/2000/svg"  width="200"  height="50"  viewBox="0 0 500 160"  fill="none">    <g    stroke="#00BFAE"    	strokeWidth="18"    strokeLinecap="round"    strokeLinejoin="round"  >    <path d="M20 55 H65" />    <path d="M8 80 H90" />    <path d="M22 105 H65" />    <path d="M105 35 L150 80 L105 125" />  </g>  <text    x="185"    y="108"    fill="#333333"    fontFamily="Inter, Arial, Helvetica, sans-serif"    fontSize="88"    fontWeight="700"    letterSpacing="-3"  >Devflow</text></svg></span>
          <h2 className="heading">Plan. Automate. <span className="highlight">Acheive.<svg viewBox="0 0 500 10" preserveAspectRatio="none"><path d="M2 10 Q90 -7 190 10" /></svg></span></h2>
          <p>Collaborate on proects and automate your workflows with ease.</p>
        </div>
        <img
          src="/assets/image1.png"
          alt="DevFlow collaboration illustration"
          width={100}
          className="image1"
        />
      </div>
      <div className="login-container">
        <div className="login-greeting">
          <span className="logo"><svg  xmlns="http://www.w3.org/2000/svg"  width="200"  height="50"  viewBox="0 0 500 160"  fill="none">    <g    stroke="#00BFAE"    	strokeWidth="18"    strokeLinecap="round"    strokeLinejoin="round"  >    <path d="M20 55 H65" />    <path d="M8 80 H90" />    <path d="M22 105 H65" />    <path d="M105 35 L150 80 L105 125" />  </g>  <text    x="185"    y="108"    fill="#333333"    fontFamily="Inter, Arial, Helvetica, sans-serif"    fontSize="88"    fontWeight="700"    letterSpacing="-3"  >Devflow</text></svg></span>
          {/* <span className="logo"><svg  xmlns="http://www.w3.org/2000/svg"  width="50"  height="40"  viewBox="0 0 170 160"  fill="none">    <g    stroke="#00BFAE"    	strokeWidth="18"    strokeLinecap="round"    strokeLinejoin="round"  >    <path d="M20 55 H65" />    <path d="M8 80 H90" />    <path d="M22 105 H65" />    <path d="M105 35 L150 80 L105 125" />  </g>  <text    x="185"    y="108"    fill="#333333"    fontFamily="Inter, Arial, Helvetica, sans-serif"    fontSize="88"    fontWeight="700"    letterSpacing="-3"  ></text></svg></span> */}
          <h1>Welcome back!</h1>
          <p>Sign in to continue to devflow</p>
        </div>
        <form className="login-form" onSubmit={handleLogin}>
          <div className="login-data">
            <label><Mail /></label>
            <input
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="Email address"
            />
          </div>

          <div className="login-data">
            <label className="lock"><LockKeyhole /></label>
            <input
              type={showPassword?"text":"password"}
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="Enter your password"
            />
            <label className="eye" onClick={()=>setShowPassword(!showPassword)}>
              {showPassword ? <Eye /> : <EyeOff />}
            </label>
          </div>


          <div className="remember">
            <label className="re">
            <input
                type="checkbox"
                checked={rememberMe}
                onChange={(e) => setRememberMe(e.target.checked)}
              />
              Remember me
            </label>
            <p className="forget_password">
              <Link to="/forgot-password" className="link">
                Forgot Password?
              </Link></p>
          </div>


          <button type="submit" className='login-button' disabled={loading}>
            {loading ? <p>Loading...</p> : <p><LogIn /><span>Login</span></p>}
          </button>

          <p className="create-account">
            Don't have an account?{" "}
            <Link to="/register" className="link"><span>Register here</span><span className="i"><ArrowRight /> </span></Link>
          </p>
        </form>

        {error && <p className="msg">{error}</p>}
        {message && <p className="msg">{message}</p>}
      </div>
    </div>
  );
}