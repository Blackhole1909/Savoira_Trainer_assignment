import { useState } from "react";
import { useNavigate, useSearchParams } from "react-router-dom";

import { requestMagicLink } from "../api/auth";
import "../styles/Login.css";

export default function Login() {
  const [email, setEmail] = useState("");
  const [token, setToken] = useState("");

  const [searchParams] = useSearchParams();
  const navigate = useNavigate();

  async function handleRequest() {
    try {
      const data = await requestMagicLink(email);

      alert(`Token: ${data.magic_token}`);
    } catch {
      alert("Failed to request magic link");
    }
  }

  async function handleVerify() {
    if (!token) {
      alert("Token is required");
      return;
    }

    const next = searchParams.get("next");

    const nextParam = next
      ? `&next=${encodeURIComponent(next)}`
      : "";

    navigate(
      `/auth/verify?token=${encodeURIComponent(
        token
      )}${nextParam}`
    );
  }

  return (
    <div className="login-page">
      <div className="background-glow"></div>

      <div className="login-container">
        <div className="logo-section">
          <h1 className="logo">SAVOIRA</h1>
          <p className="logo-subtitle">
            Trainer Portal
          </p>
        </div>

        <div className="login-card">
          <h2>Trainer Login</h2>

          <p className="description">
            Enter your email and we will send you a
            secure sign-in code
          </p>

          <div className="form-group">
            <label>EMAIL</label>

            <input
              type="email"
              value={email}
              onChange={(e) =>
                setEmail(e.target.value)
              }
              placeholder="you@company.com"
            />
          </div>

          <button
            className="primary-btn"
            onClick={handleRequest}
          >
            Send Magic Link
          </button>

          <div className="divider">
            <span>OR</span>
          </div>

          <div className="token-section">
            <p className="token-label">
              Already have a token?
            </p>

            <div className="form-group">
              <label>MAGIC TOKEN</label>

              <input
                className="token-input"
                value={token}
                onChange={(e) =>
                  setToken(e.target.value)
                }
                placeholder="XXXX XXXX XXXX XXXX"
              />
            </div>

            <button
              className="secondary-btn"
              onClick={handleVerify}
            >
              Verify Token
            </button>
          </div>
        </div>

        <p className="footer-text">
          Secure passwordless sign-in · Links
          expire in 24 hours
        </p>
      </div>
    </div>
  );
}