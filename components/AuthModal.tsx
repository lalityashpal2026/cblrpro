"use client";

import { useState } from "react";
import { createClient } from "@/lib/supabase/client";
import PasswordInput from "@/components/PasswordInput";
import { loginOneDevice, claimDeviceSession, OTHER_DEVICE_TITLE, OTHER_DEVICE_HELP } from "@/lib/deviceSession";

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
  const [busy, setBusy] = useState(false); // account is logged in on another device

  // login fields
  const [loginEmail, setLoginEmail] = useState("");
  const [loginPass, setLoginPass] = useState("");

  // signup fields
  const [signupName, setSignupName] = useState("");
  const [signupEmail, setSignupEmail] = useState("");
  const [signupPass, setSignupPass] = useState("");

  async function doLogin(force: boolean) {
    setError("");
    setBusy(false);
    setLoading(true);
    const result = await loginOneDevice(supabase, loginEmail, loginPass, force);
    setLoading(false);
    if (result === "wrong") {
      setError("Incorrect email or password.");
      return;
    }
    if (result === "busy") {
      setBusy(true);
      return;
    }
    onClose();
    window.location.href = "/dashboard";
  }

  function handleLogin(e: React.FormEvent) {
    e.preventDefault();
    doLogin(false);
  }

  async function handleSignup(e: React.FormEvent) {
    e.preventDefault();
    setError("");
    setLoading(true);
    const { data, error } = await supabase.auth.signUp({
      email: signupEmail,
      password: signupPass,
      options: { data: { full_name: signupName } },
    });
    setLoading(false);
    if (error) {
      setError(error.message);
      return;
    }
    if (data.session) await claimDeviceSession(supabase);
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
            <h3>Check Your Email</h3>
            <p style={{ marginTop: 10, color: "var(--muted)" }}>
              We&apos;ve sent a verification link to {signupEmail}. Click it, then log in.
            </p>
            <button
              className="lp-btn lp-btn-primary lp-btn-block"
              style={{ marginTop: 16 }}
              onClick={() => {
                setSignupDone(false);
                setMode("login");
              }}
            >
              Login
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
                  <PasswordInput
                    required
                    value={loginPass}
                    onChange={(e) => setLoginPass(e.target.value)}
                    placeholder="Enter password"
                  />
                  <div style={{ textAlign: "right", marginTop: 6 }}>
                    <a href="/forgot-password" style={{ fontSize: "0.85rem", fontWeight: 600, color: "var(--amber-dark, #d97706)" }}>
                      Forgot password?
                    </a>
                  </div>
                </div>
                {error && <p style={{ color: "var(--danger)", fontSize: "0.88rem", marginBottom: 10 }}>{error}</p>}
                {busy && (
                  <div
                    style={{
                      border: "1px solid #fcd34d",
                      background: "#fffbeb",
                      color: "#78350f",
                      borderRadius: 10,
                      padding: "12px 14px",
                      fontSize: "0.88rem",
                      marginBottom: 12,
                    }}
                  >
                    <p style={{ fontWeight: 700 }}>{OTHER_DEVICE_TITLE}</p>
                    <p style={{ marginTop: 4 }}>{OTHER_DEVICE_HELP}</p>
                    <button
                      type="button"
                      disabled={loading}
                      onClick={() => doLogin(true)}
                      className="lp-btn lp-btn-block"
                      style={{ marginTop: 10, border: "1.5px solid #1e3a5f", color: "#1e3a5f", background: "#fff" }}
                    >
                      {loading ? "Please wait..." : "Log out the other device & login here"}
                    </button>
                  </div>
                )}
                <button type="submit" disabled={loading} className="lp-btn lp-btn-primary lp-btn-block">
                  {loading ? "Logging In..." : "Login to Dashboard"}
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
                  <PasswordInput
                    required
                    minLength={6}
                    value={signupPass}
                    onChange={(e) => setSignupPass(e.target.value)}
                    placeholder="Min. 6 characters"
                  />
                </div>
                {error && <p style={{ color: "var(--danger)", fontSize: "0.88rem", marginBottom: 10 }}>{error}</p>}
                <button type="submit" disabled={loading} className="lp-btn lp-btn-primary lp-btn-block">
                  {loading ? "Creating Account..." : "Sign Up Free"}
                </button>
              </form>
            )}
          </>
        )}
      </div>
    </div>
  );
}
