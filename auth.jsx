import React, { useState } from "react";
import { supabase } from "../supabaseClient";
import "./Auth.css";

const Auth = ({ onLogin }) => {
  const [mode, setMode] = useState("login");
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");

  const [form, setForm] = useState({
    fullName: "",
    email: "",
    password: "",
  });

  const handleChange = (e) => {
    setForm({
      ...form,
      [e.target.name]: e.target.value,
    });
  };

  const validateForm = () => {
    if (!form.email.trim()) {
      return "Please enter your email address.";
    }

    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email)) {
      return "Please enter a valid email address.";
    }

    if (mode !== "forgot" && form.password.length < 6) {
      return "Password must contain at least 6 characters.";
    }

    if (mode === "signup" && !form.fullName.trim()) {
      return "Please enter your full name.";
    }

    return "";
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    setError("");
    setMessage("");

    const validationError = validateForm();

    if (validationError) {
      setError(validationError);
      return;
    }

    setLoading(true);

    try {
      if (mode === "login") {
        // Login existing user
        const { data, error } =
          await supabase.auth.signInWithPassword({
            email: form.email.trim(),
            password: form.password,
          });

        if (error) throw error;

        setMessage("Login successful!");

        if (onLogin) {
          onLogin(data.user);
        }
      }

      else if (mode === "signup") {
        // Register new patient
        const { data, error } = await supabase.auth.signUp({
          email: form.email.trim(),
          password: form.password,
          options: {
            data: {
              full_name: form.fullName.trim(),
              role: "patient",
            },
          },
        });

        if (error) throw error;

        if (data.session) {
          setMessage("Account created successfully!");

          if (onLogin) {
            onLogin(data.user);
          }
        } else {
          setMessage(
            "Registration successful! Please verify your email to continue."
          );
        }
      }

      else if (mode === "forgot") {
        // Password reset email
        const { error } =
          await supabase.auth.resetPasswordForEmail(
            form.email.trim(),
            {
              redirectTo: `${window.location.origin}/reset-password`,
            }
          );

        if (error) throw error;

        setMessage(
          "Password reset instructions have been sent to your email."
        );
      }

    } catch (err) {
      console.error("Authentication error:", err);
      setError(err.message || "Something went wrong.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="auth-page">

      <div className="auth-card">

        {/* Brand */}
        <div className="auth-brand">
          <div className="auth-logo">✚</div>
          <h2>MediSync <span>AI</span></h2>
          <p>Smart Healthcare Management</p>
        </div>

        {/* Heading */}
        <div className="auth-heading">
          <h1>
            {mode === "login"
              ? "Welcome Back"
              : mode === "signup"
              ? "Create Account"
              : "Reset Password"}
          </h1>

          <p>
            {mode === "login"
              ? "Sign in to access your healthcare dashboard."
              : mode === "signup"
              ? "Join MediSync for smarter healthcare."
              : "Enter your email to receive a password reset link."}
          </p>
        </div>

        {/* Messages */}
        {error && (
          <div className="auth-message auth-error">
            {error}
          </div>
        )}

        {message && (
          <div className="auth-message auth-success">
            {message}
          </div>
        )}

        {/* Form */}
        <form onSubmit={handleSubmit}>

          {mode === "signup" && (
            <div className="auth-field">
              <label>Full Name</label>

              <input
                type="text"
                name="fullName"
                placeholder="Enter your full name"
                value={form.fullName}
                onChange={handleChange}
                autoComplete="name"
                required
              />
            </div>
          )}

          <div className="auth-field">
            <label>Email Address</label>

            <input
              type="email"
              name="email"
              placeholder="example@email.com"
              value={form.email}
              onChange={handleChange}
              autoComplete="email"
              required
            />
          </div>

          {mode !== "forgot" && (
            <div className="auth-field">
              <label>Password</label>

              <div className="auth-password">
                <input
                  type={showPassword ? "text" : "password"}
                  name="password"
                  placeholder="Enter your password"
                  value={form.password}
                  onChange={handleChange}
                  autoComplete={
                    mode === "login"
                      ? "current-password"
                      : "new-password"
                  }
                  minLength={6}
                  required
                />

                <button
                  type="button"
                  className="auth-eye"
                  onClick={() =>
                    setShowPassword(!showPassword)
                  }
                >
                  {showPassword ? "Hide" : "Show"}
                </button>
              </div>
            </div>
          )}

          {mode === "login" && (
            <div className="auth-forgot">
              <button
                type="button"
                onClick={() => {
                  setMode("forgot");
                  setMessage("");
                  setError("");
                }}
              >
                Forgot Password?
              </button>
            </div>
          )}

          <button
            type="submit"
            className="auth-submit"
            disabled={loading}
          >
            {loading
              ? "Please wait..."
              : mode === "login"
              ? "Sign In"
              : mode === "signup"
              ? "Create Account"
              : "Send Reset Link"}
          </button>

        </form>

        {/* Switch modes */}
        <div className="auth-switch">
          {mode === "login" ? (
            <>
              Don't have an account?{" "}
              <button
                onClick={() => {
                  setMode("signup");
                  setMessage("");
                  setError("");
                }}
              >
                Sign Up
              </button>
            </>
          ) : (
            <>
              Remember your account?{" "}
              <button
                onClick={() => {
                  setMode("login");
                  setMessage("");
                  setError("");
                }}
              >
                Sign In
              </button>
            </>
          )}
        </div>

        <div className="auth-footer">
          <span>🔒</span> Secure authentication powered by Supabase
        </div>

      </div>
    </div>
  );
};

export default Auth;