import { useEffect } from "react";
import { useSearchParams, useNavigate } from "react-router-dom";
import { verifyMagicLink } from "../api/auth";
import { useAuthStore } from "../store/authStore";

export default function MagicLinkVerify() {
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();
  const login = useAuthStore((state) => state.login);

  useEffect(() => {
    const token = searchParams.get("token");
    const next = searchParams.get("next");

    if (!token) {
      navigate("/login");
      return;
    }

    async function verify() {
      try {
        const data = await verifyMagicLink(token);
        login(data.access_token, data.refresh_token);
        navigate(next || "/portal/dashboard", { replace: true });
      } catch {
        navigate("/login?error=invalid-token", { replace: true });
      }
    }

    verify();
  }, [login, navigate, searchParams]);

  return <div>Verifying magic link…</div>;
}
