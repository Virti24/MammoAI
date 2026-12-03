import { motion } from "framer-motion";
import { useState } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import { FcGoogle } from "react-icons/fc";
import {
  signInWithPopup,
  signInWithEmailAndPassword,
  sendPasswordResetEmail,
  setPersistence,
  browserLocalPersistence,
  browserSessionPersistence,
} from "firebase/auth";
import { auth, googleProvider } from "../firebase";
import {
  Mail,
  Lock,
  Eye,
  EyeOff,
  ShieldCheck,
} from "lucide-react";



import "./../styles/auth.css";

import logo from "@/assets/logo.jpeg";
import leftImage from "@/assets/login-left.jpeg";

export default function Login() {
    const [showPassword, setShowPassword] = useState(false);
    const [email, setEmail] = useState("");

const [password, setPassword] = useState("");
      const navigate = useNavigate();
const location = useLocation();

const redirectPath =
  (location.state as { from?: { pathname?: string } } | null)
    ?.from?.pathname || "/dashboard";
      const [rememberMe, setRememberMe] = useState(false);

  const handleGoogleLogin = async () => {
  try {
    await setPersistence(
      auth,
      rememberMe
        ? browserLocalPersistence
        : browserSessionPersistence
    );

    const result = await signInWithPopup(auth, googleProvider);

    console.log("User:", result.user);

   navigate(redirectPath, { replace: true });
  } catch (error) {
    console.error(error);
    alert("Google Sign-In failed");
  }
};
  const handleEmailLogin = async () => {
  try {
    // Set Firebase authentication persistence
    await setPersistence(
      auth,
      rememberMe
        ? browserLocalPersistence
        : browserSessionPersistence
    );

    // Sign in the user
    await signInWithEmailAndPassword(auth, email, password);

    alert("Login successful!");

    navigate(redirectPath, { replace: true });
  } catch (error: any) {
    console.error(error);
    alert(error.message);
  }
};
const handleForgotPassword = async () => {
  if (!email) {
    alert("Please enter your email address first.");
    return;
  }

  try {
    await sendPasswordResetEmail(auth, email);

    alert("Password reset email sent! Please check your inbox.");
  } catch (error: any) {
    console.error(error);
    alert(error.message);
  }
};


  return (
    <div className="login-page">

      {/* Animated Background */}
      <div className="blob blob1"></div>
      <div className="blob blob2"></div>
      <div className="blob blob3"></div>

      <motion.div
        className="login-card"
        initial={{ opacity: 0, scale: .95 }}
        animate={{ opacity: 1, scale: 1 }}
        transition={{ duration: .6 }}
      >

        {/* LEFT */}

        <motion.div
          className="left-side"
          initial={{ x: -60, opacity: 0 }}
          animate={{ x: 0, opacity: 1 }}
          transition={{ duration: .8 }}
        >

          <motion.img
    src={leftImage}
    alt="MammoAI"
    className="left-banner"
    animate={{ y: [0, -8, 0] }}
    transition={{
        duration: 6,
        repeat: Infinity,
        ease: "easeInOut"
    }}
/>

        </motion.div>

        {/* RIGHT */}

        <motion.div
          className="right-side"
          initial={{ x: 60, opacity: 0 }}
          animate={{ x: 0, opacity: 1 }}
          transition={{ duration: .8 }}
        >

          <h2>Welcome Back</h2>

<p className="subtitle">
  Login to your account to continue
</p>

{/* Social Login Buttons */}

<div className="social-buttons">

  

  <button className="social-btn" onClick={handleGoogleLogin}>
    <FcGoogle size={22} />
    <span>Continue with Google</span>
  </button>

  

</div>

{/* Divider */}

<div className="divider">
  <span></span>
  <p>OR</p>
  <span></span>
</div>

<h3 className="email-heading">Continue with Email</h3>

{/* Email */}

<label className="input-label">Email</label>

<div className="input-box">
  <input
  type="email"
  placeholder="Enter your email"
  className="login-input"
  value={email}
  onChange={(e) => setEmail(e.target.value)}
/>
</div>

{/* Password */}

<label className="input-label">Password</label>

<div className="input-box">
  <input
    type={showPassword ? "text" : "password"}
    placeholder="Enter your password"
    className="login-input"
    value={password}
    onChange={(e) => setPassword(e.target.value)}
  />
</div>

{/* Remember + Forgot */}

<div className="login-options">

  <label className="remember-me">
    <input
      type="checkbox"
      checked={rememberMe}
      onChange={(e) => setRememberMe(e.target.checked)}
    />
    <span>Remember me</span>
  </label>

  <button
  type="button"
  className="forgot-link"
  onClick={handleForgotPassword}
>
  Forgot Password?
</button>

</div>

{/* Login */}

<button className="login-btn" onClick={handleEmailLogin}>
  Login
</button>

{/* Signup */}

<p className="signup-text">
  Don't have an account?
  <Link to="/signup" className="signup-link">
  Sign Up
</Link>
</p>

        </motion.div>
      </motion.div>
      
    </div>
    );
    
    }

