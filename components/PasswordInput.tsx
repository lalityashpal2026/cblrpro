"use client";

import { useState } from "react";

// Password box with a Show / Hide button
export default function PasswordInput(props: React.InputHTMLAttributes<HTMLInputElement>) {
  const [show, setShow] = useState(false);
  return (
    <div style={{ position: "relative" }}>
      <input {...props} type={show ? "text" : "password"} style={{ ...props.style, paddingRight: 62 }} />
      <button
        type="button"
        onClick={() => setShow(!show)}
        aria-label={show ? "Hide password" : "Show password"}
        style={{
          position: "absolute", right: 12, top: "50%", transform: "translateY(-50%)",
          background: "none", border: 0, cursor: "pointer", fontSize: "0.8rem", fontWeight: 600, color: "#d97706",
        }}
      >
        {show ? "Hide" : "Show"}
      </button>
    </div>
  );
}
