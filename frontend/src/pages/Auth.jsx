import { useState } from "react";
import "./Auth.css";

// Frontend-only authentication UI.
// No backend, MongoDB or JWT yet - this only validates the forms.

const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

const emptyLogin = { email: "", password: "" };
const emptySignup = { fullName: "", email: "", password: "", confirmPassword: "" };

function validateLogin(values) {
  const errors = {};
  if (!values.email.trim()) errors.email = "Please enter your email.";
  else if (!emailPattern.test(values.email.trim()))
    errors.email = "Please enter a valid email address.";
  if (!values.password) errors.password = "Please enter your password.";
  return errors;
}

function validateSignup(values) {
  const errors = {};
  if (!values.fullName.trim()) errors.fullName = "Please enter your full name.";
  if (!values.email.trim()) errors.email = "Please enter your email.";
  else if (!emailPattern.test(values.email.trim()))
    errors.email = "Please enter a valid email address.";
  if (!values.password) errors.password = "Please enter a password.";
  if (!values.confirmPassword)
    errors.confirmPassword = "Please confirm your password.";
  else if (values.password !== values.confirmPassword)
    errors.confirmPassword = "Passwords do not match.";
  return errors;
}

function Auth() {
  const [mode, setMode] = useState("login"); // "login" | "signup"
  const [loginValues, setLoginValues] = useState(emptyLogin);
  const [signupValues, setSignupValues] = useState(emptySignup);
  const [errors, setErrors] = useState({});
  const [successMessage, setSuccessMessage] = useState("");

  const switchMode = (newMode) => {
    setMode(newMode);
    setErrors({});
    setSuccessMessage("");
  };

  const handleLoginChange = (e) => {
    setLoginValues({ ...loginValues, [e.target.name]: e.target.value });
    setErrors({ ...errors, [e.target.name]: "" });
  };

  const handleSignupChange = (e) => {
    setSignupValues({ ...signupValues, [e.target.name]: e.target.value });
    setErrors({ ...errors, [e.target.name]: "" });
  };

  const handleLoginSubmit = (e) => {
    e.preventDefault();
    setSuccessMessage("");
    const newErrors = validateLogin(loginValues);
    setErrors(newErrors);
    if (Object.keys(newErrors).length === 0) {
      // TODO: connect to Node.js + MongoDB + JWT login API later
      setSuccessMessage("Login details look good. (Backend not connected yet.)");
      setLoginValues(emptyLogin);
    }
  };

  const handleSignupSubmit = (e) => {
    e.preventDefault();
    setSuccessMessage("");
    const newErrors = validateSignup(signupValues);
    setErrors(newErrors);
    if (Object.keys(newErrors).length === 0) {
      // TODO: connect to Node.js + MongoDB + JWT signup API later
      setSuccessMessage("Account details look good. (Backend not connected yet.)");
      setSignupValues(emptySignup);
    }
  };

  return (
    <div className="auth-page">
      <div className="auth-card">
        <h1 className="auth-title">
          {mode === "login" ? "Welcome back" : "Create your account"}
        </h1>
        <p className="auth-subtitle">
          {mode === "login"
            ? "Login to view and manage your medical reports."
            : "Sign up to start using MediExplain."}
        </p>

        <div className="auth-tabs">
          <button
            type="button"
            className={mode === "login" ? "auth-tab active" : "auth-tab"}
            onClick={() => switchMode("login")}
          >
            Login
          </button>
          <button
            type="button"
            className={mode === "signup" ? "auth-tab active" : "auth-tab"}
            onClick={() => switchMode("signup")}
          >
            Sign Up
          </button>
        </div>

        {successMessage && <div className="auth-success">{successMessage}</div>}

        {mode === "login" ? (
          <form className="auth-form" onSubmit={handleLoginSubmit} noValidate>
            <Field label="Email" name="email" type="email" value={loginValues.email}
              onChange={handleLoginChange} error={errors.email} placeholder="you@example.com" />
            <Field label="Password" name="password" type="password" value={loginValues.password}
              onChange={handleLoginChange} error={errors.password} placeholder="Enter your password" />
            <button type="submit" className="auth-submit">Login</button>
            <p className="auth-switch">
              Don't have an account?{" "}
              <button type="button" className="auth-link" onClick={() => switchMode("signup")}>
                Sign Up
              </button>
            </p>
          </form>
        ) : (
          <form className="auth-form" onSubmit={handleSignupSubmit} noValidate>
            <Field label="Full Name" name="fullName" value={signupValues.fullName}
              onChange={handleSignupChange} error={errors.fullName} placeholder="Your full name" />
            <Field label="Email" name="email" type="email" value={signupValues.email}
              onChange={handleSignupChange} error={errors.email} placeholder="you@example.com" />
            <Field label="Password" name="password" type="password" value={signupValues.password}
              onChange={handleSignupChange} error={errors.password} placeholder="Create a password" />
            <Field label="Confirm Password" name="confirmPassword" type="password"
              value={signupValues.confirmPassword} onChange={handleSignupChange}
              error={errors.confirmPassword} placeholder="Re-enter your password" />
            <button type="submit" className="auth-submit">Create Account</button>
            <p className="auth-switch">
              Already have an account?{" "}
              <button type="button" className="auth-link" onClick={() => switchMode("login")}>
                Login
              </button>
            </p>
          </form>
        )}
      </div>
    </div>
  );
}

// Small reusable input field with label and error message
function Field({ label, name, type = "text", value, onChange, error, placeholder }) {
  return (
    <div className="auth-field">
      <label htmlFor={name}>{label}</label>
      <input
        id={name}
        name={name}
        type={type}
        value={value}
        onChange={onChange}
        placeholder={placeholder}
        className={error ? "auth-input has-error" : "auth-input"}
      />
      {error && <span className="auth-error">{error}</span>}
    </div>
  );
}

export default Auth;
