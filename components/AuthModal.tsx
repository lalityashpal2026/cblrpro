"use client";

import { useState } from "react";
import { createClient } from "@/lib/supabase/client";

export default function AuthModal({
  initialMode,
  onClose,
}: {
  initialMode: "login" | "signup";
  onClose: () => void;
}) {
  const supabase = createClient();
  const [mode, setMode] = useState<"login" | "signup">(initialMode);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [signupDone, setSignupDone] = useState(false);

  // login fields
  const [loginEmail, setLoginEmail] = useState("");
  const [loginPass, setLoginPass] = useState("");

  // signup fields
  const [signupName, setSignupName] = useState("");
  const [signupEmail, setSignupEmail] = useState("");
  const [signupPass, setSignupPass] = useState("");

  async function handleLogin(e: React.FormEvent) {
    e.preventDefault();
    setError("");
    setLoading(true);
    const { error } = await supabase.auth.signInWithPassword({
      email: loginEmail,
      password: loginPass,
    });
    setLoading(false);
    if (error) {
      setError("Email ya password galat hai.");
      return;
    }
    onClose();
    window.location.href = "/dashboard";
  }

  async function handleSignup(e: React.FormEvent) {
    e.preventDefault();
    setError("");
    setLoading(true);
    const { error } = await supabase.auth.signUp({
      email: signupEmail,
      password: signupPass,
      options: { data: { full_name: signupName } },
    });
    setLoading(false);
    if (error) {
      setError(error.message);
      return;
    }
    setSignupDone(true);
  }

  return (
    <div className="lp-modal-overlay" onClick={onClose}>
      <div className="lp-modal" onClick={(e) => e.stopPropagation()}>
        <button className="lp-modal-close" onClick={onClose} aria-label="Close">
          ×
        </button>

        {signupDone ? (
          <div>
            <h3>Email Check Kijiye</h3>
            <p style={{ marginTop: 10, color: "var(--muted)" }}>
              Humne {signupEmail} par verification link bheja hai. Link par click karke login kar lijiye.
            </p>
            <button
              className="lp-btn lp-btn-primary lp-btn-block"
              style={{ marginTop: 16 }}
              onClick={() => {
                setSignupDone(false);
                setMode("login");
              }}
            >
              Login Karein
            </button>
          </div>
        ) : (
          <>
            <div className="lp-auth-tabs">
              <button
                className={`lp-auth-tab ${mode === "login" ? "lp-active" : ""}`}
                onClick={() => setMode("login")}
                type="button"
              >
                Login
              </button>
              <button
                className={`lp-auth-tab ${mode === "signup" ? "lp-active" : ""}`}
                onClick={() => setMode("signup")}
                type="button"
              >
                Sign Up
              </button>
            </div>

            {mode === "login" ? (
              <form onSubmit={handleLogin}>
                <h3>Welcome Back</h3>
                <div className="lp-form-group">
                  <label>Email Address</label>
                  <input
                    type="email"
                    required
                    value={loginEmail}
                    onChange={(e) => setLoginEmail(e.target.value)}
                    placeholder="student@example.com"
                  />
                </div>
                <div className="lp-form-group">
                  <label>Password</label>
                  <input
                    type="password"
                    required
                    value={loginPass}
                    onChange={(e) => setLoginPass(e.target.value)}
                    placeholder="Enter password"
                  />
                </div>
                {error && <p style={{ color: "var(--danger)", fontSize: "0.88rem", marginBottom: 10 }}>{error}</p>}
                <button type="submit" disabled={loading} className="lp-btn lp-btn-primary lp-btn-block">
                  {loading ? "Login Ho Raha Hai..." : "Login to Dashboard"}
                </button>
              </form>
            ) : (
              <form onSubmit={handleSignup}>
                <h3>Create Student Account</h3>
                <div className="lp-form-group">
                  <label>Full Name</label>
                  <input
                    type="text"
                    required
                    value={signupName}
                    onChange={(e) => setSignupName(e.target.value)}
                    placeholder="Your full name"
                  />
                </div>
                <div className="lp-form-group">
                  <label>Email Address</label>
                  <input
                    type="email"
                    required
                    value={signupEmail}
                    onChange={(e) => setSignupEmail(e.target.value)}
                    placeholder="student@example.com"
                  />
                </div>
                <div className="lp-form-group">
                  <label>Create Password</label>
                  <input
                    type="password"
                    required
                    minLength={6}
                    value={signupPass}
                    onChange={(e) => setSignupPass(e.target.value)}
                    placeholder="Min. 6 characters"
                  />
                </div>
                {error && <p style={{ color: "var(--danger)", fontSize: "0.88rem", marginBottom: 10 }}>{error}</p>}
                <button type="submit" disabled={loading} className="lp-btn lp-btn-primary lp-btn-block">
                  {loading ? "Account Ban Raha Hai..." : "Sign Up Free"}
                </button>
              </form>
            )}
          </>
        )}
      </div>
    </div>
  );
}
