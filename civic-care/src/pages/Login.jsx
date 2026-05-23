import { useState } from "react";
import api from "../services/api";
import { useNavigate } from "react-router-dom";

function Login({ setUser }) {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();

  const handleLogin = async () => {
    if (!email || !password) { alert("Please fill in all fields"); return; }
    setLoading(true);
    try {
      const res = await api.post("/auth/login", { email, password });
      const user = res.data;
      localStorage.setItem("user", JSON.stringify(user));
      localStorage.setItem("userId", user.id);
      if (user.department) localStorage.setItem("department", user.department);
      setUser(user);
      if (user.role === "USER") navigate("/user/dashboard");
      else if (user.role === "DEPARTMENT") navigate("/department/dashboard");
      else if (user.role === "ADMIN") navigate("/admin");
    } catch {
      alert("Invalid credentials");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="auth-page">
      <div className="auth-bg-blur a1" />
      <div className="auth-bg-blur a2" />

      <div className="auth-box fade-up fade-up-1">
        <div className="auth-logo">CivicCare</div>
        <div className="auth-heading">Welcome back</div>
        <p className="auth-sub">Sign in to your account to continue</p>

        <div className="input-group">
          <label className="input-label">Email address</label>
          <input
            type="email"
            placeholder="you@example.com"
            value={email}
            onChange={e => setEmail(e.target.value)}
            onKeyDown={e => e.key === 'Enter' && handleLogin()}
          />
        </div>

        <div className="input-group">
          <label className="input-label">Password</label>
          <input
            type="password"
            placeholder="Enter your password"
            value={password}
            onChange={e => setPassword(e.target.value)}
            onKeyDown={e => e.key === 'Enter' && handleLogin()}
          />
        </div>

        <button
          className="btn-primary"
          style={{ width: '100%', justifyContent: 'center', padding: '13px', fontSize: 15, marginTop: 4 }}
          onClick={handleLogin}
          disabled={loading}
        >
          {loading ? "Signing in..." : "Sign In →"}
        </button>

        <div className="auth-footer-link">
          Don't have an account?{" "}
          <span onClick={() => navigate("/register")}>Create one</span>
        </div>
      </div>
    </div>
  );
}

export default Login;
