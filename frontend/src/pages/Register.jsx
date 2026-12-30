import { useState } from 'react'
import { Link } from "react-router-dom" 
import api from "../services/api"
import {
  Mail,
  LockKeyhole,
  Eye,
  EyeOff,
  UserPlus,
  ArrowRight,
  UserRound,
} from "lucide-react";
import '../styles/register.css'

export default function Register() {
 
  const [name, setName]=useState("")
  const [email, setEmail]=useState("")
  const [password, setPassword]=useState("")
  const [confirmPassword, setConfirmPassword]=useState("")

  const [loading, setLoading]=useState(false)
  const [error, setError]=useState("")
  const [message, setMessage]=useState("")
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);

  async function handleRegister(e) {
    e.preventDefault()
    setError("")
    setMessage("")
    setLoading(true)
    try {
      if(password === confirmPassword){
        const response =await api.post("/auth/register", {
          name,
          email,
          password,
        })
        setMessage(response.data.message || "Account created successfully!");
      }else{
        setMessage("Password doesn't match")
      }
    } catch (error) {
      setError(
        error.response?.data?.message ||
          "Registration failed. Please try again."
      )
    } finally {
      setLoading(false)
    }

  }
  return (
    <div className="register-page">
      <div className="register-container">
        <div className="greetings">
          <span className="logo"><svg  xmlns="http://www.w3.org/2000/svg"  width="200"  height="40"  viewBox="0 0 500 140"  fill="none">    <g    stroke="#00BFAE"    	strokeWidth="18"    strokeLinecap="round"    strokeLinejoin="round"  >    <path d="M20 55 H65" />    <path d="M8 80 H90" />    <path d="M22 105 H65" />    <path d="M105 35 L150 80 L105 125" />  </g>  <text    x="185"    y="108"    fill="#333333"    fontFamily="Inter, Arial, Helvetica, sans-serif"    fontSize="88"    fontWeight="700"    letterSpacing="-3"  >Devflow</text></svg></span>
          <h1>Create account</h1>
          <p>Start organizing your projects and tasks.</p>
        </div>

        <form onSubmit={handleRegister}>
          <div className="data">
            <label htmlFor="name"><UserRound/></label>
            <input
              id="name"
              type="text"
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="Full name"
              required
            />
          </div>

          <div className="data">
            <label htmlFor="email"><Mail/></label>
            <input
              id="email"
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="Email address"
              required
            />
          </div>

          <div className="data">
            <label htmlFor="password"><LockKeyhole/></label>
            <input
              id="password"
              type={showPassword?"text":"password"}
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="Create password"
              required
            />
            <label className="eye" onClick={()=>setShowPassword(!showPassword)}>
              {showPassword ? <Eye /> : <EyeOff />}
            </label>
          </div>
          
          <div className="data">
            <label htmlFor="confirm-password"><LockKeyhole/></label>
            <input
              id="confirm-password"
              type={showConfirmPassword?"text":"password"}
              value={confirmPassword}
              onChange={(e) => setConfirmPassword(e.target.value)}
              placeholder="Confirm password"
              required
            />
            <label className="eye" onClick={()=>setShowConfirmPassword(!showConfirmPassword)}>
              {showConfirmPassword ? <Eye /> : <EyeOff />}
            </label>
          </div>
          <div className="accept">
            <input
              type="checkbox"
              id="accept-terms"
              name="acceptTerms"
              required
            />
            <label htmlFor="accept-terms">
              I agree to the{" "}
              <Link to="/terms" className="link">
                Terms of Service
              </Link>{" "}
              and{" "}
              <Link to="/privacy" className="link">
                Privacy Policy
              </Link>
              .
            </label>
          </div>
          <button type="submit" className='button' disabled={loading}>
            {loading ? <p>Creating account...</p> : <p><UserPlus /><span>Create account</span></p>}
          </button>
          <p className='login'>
            Already have an account?{" "}
            <Link to="/login" className='link'><span>Login</span><span className="i"><ArrowRight /> </span></Link>
          </p>
        </form>

        {error && <p className="msg">{error}</p>}
        {message && <p className="msg">{message}</p>}
      </div>
      <div className="register-main">
        <div className="intro">
          <span className="logo"><svg  xmlns="http://www.w3.org/2000/svg"  width="200"  height="50"  viewBox="0 0 500 160"  fill="none">    <g    stroke="#00BFAE"    	strokeWidth="18"    strokeLinecap="round"    strokeLinejoin="round"  >    <path d="M20 55 H65" />    <path d="M8 80 H90" />    <path d="M22 105 H65" />    <path d="M105 35 L150 80 L105 125" />  </g>  <text    x="185"    y="108"    fill="#333333"    fontFamily="Inter, Arial, Helvetica, sans-serif"    fontSize="88"    fontWeight="700"    letterSpacing="-3"  >Devflow</text></svg></span>
          <h1 className='head'>Join <span className='highlight'>Devflow</span> and get started!</h1>
          <p>Turn ideas into acheivement together.</p>
        </div>
        <img
          src="/assets/image2.png"
          alt="DevFlow registration illustration"
          width={100}
          className="image2"
        />
      </div>
    </div>
  );
}
