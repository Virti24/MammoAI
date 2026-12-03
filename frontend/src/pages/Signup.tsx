import { motion } from "framer-motion";
import { useState } from "react";
import { Link } from "react-router-dom";
import { FcGoogle } from "react-icons/fc";
import { MdPhoneAndroid } from "react-icons/md";
import { auth, googleProvider } from "../firebase";
import { useNavigate } from "react-router-dom";
import {
  createUserWithEmailAndPassword,
  updateProfile,
  GoogleAuthProvider,
  signInWithPopup,
} from "firebase/auth";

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

export default function Signup() {
    const [showPassword, setShowPassword] = useState(false);
    const [email, setEmail] = useState("");
const [password, setPassword] = useState("");
const [name, setName] = useState("");
const [confirmPassword, setConfirmPassword] = useState("");
      const navigate = useNavigate();
      const handleGoogleLogin = async () => {
  try {
    await signInWithPopup(auth, googleProvider);

    alert("Account created successfully!");
navigate("/dashboard");
  } catch (error) {
    console.error(error);
    alert("Google Sign-In failed");
  }
};

const handleEmailSignup = async () => {
  // Check if passwords match
  if (password !== confirmPassword) {
    alert("Passwords do not match!");
    return;
  }

  try {
    const userCredential = await createUserWithEmailAndPassword(
      auth,
      email,
      password
    );

    // Save user's name
    await updateProfile(userCredential.user, {
      displayName: name,
    });

    alert("Account created successfully!");

    navigate("/dashboard");
  } catch (error: any) {
    alert(error.message);
    console.error(error);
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

          <h2>Create Account</h2>

<p className="subtitle">
  Create your MammoAI account to get started
</p>

{/* Social Login Buttons */}

<div className="social-buttons">

  <button className="social-btn phone-btn">
    <MdPhoneAndroid size={22} />
    <span>Continue with Phone Number</span>
  </button>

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

<h3 className="email-heading">
  Create Account with Email
</h3>
<label className="input-label">Full Name</label>

<div className="input-box">
  <input
    type="text"
    placeholder="Enter your full name"
    className="login-input"
    value={name}
    onChange={(e) => setName(e.target.value)}
  />
</div>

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
    placeholder="Create a password"
    className="login-input"
    value={password}
    onChange={(e) => setPassword(e.target.value)}
  />
</div>
{/* Confirm Password */}

<label className="input-label">Confirm Password</label>

<div className="input-box">
  <input
    type={showPassword ? "text" : "password"}
    placeholder="Confirm your password"
    className="login-input"
    value={confirmPassword}
    onChange={(e) => setConfirmPassword(e.target.value)}
  />
</div>

{/* Login */}

<button className="login-btn" onClick={handleEmailSignup}>
  Create Account
</button>

{/* Signup */}

<p className="signup-text">
  Already have an account?{" "}
  <Link to="/login" className="signup-link">
    Login
  </Link>
</p>

        </motion.div>
      </motion.div>
    </div>
    );
    
    }

