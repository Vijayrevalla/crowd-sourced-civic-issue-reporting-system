import { useNavigate } from "react-router-dom";
import { NotificationBell } from "./NotificationPanel";

function AdminNavbar() {
  const navigate = useNavigate();
  const user = JSON.parse(localStorage.getItem("user"));

  const handleLogout = () => {
    localStorage.removeItem("user");
    localStorage.removeItem("userId");
    localStorage.removeItem("department");
    navigate("/login");
  };

  if (!user) return null;

  return (
    <nav className="dashboard-navbar">
      <div className="navbar-brand">
        <div className="nav-logo-mark">⚡</div>
        <div>
          <div className="nav-title">CivicCare</div>
          <div className="nav-subtitle">Admin Portal</div>
        </div>
      </div>

      <div className="nav-right">
        <span className="role-badge admin">Admin</span>
        <span style={{ fontSize: 14, color: 'var(--text-secondary)' }}>{user.name}</span>
        <NotificationBell role="ADMIN" />
        <button className="btn-ghost" style={{ padding: '7px 14px', fontSize: 13 }} onClick={() => navigate("/admin/profile")}>
          Profile
        </button>
        <button className="btn-danger" style={{ padding: '7px 14px', fontSize: 13 }} onClick={handleLogout}>
          Logout
        </button>
      </div>
    </nav>
  );
}

export default AdminNavbar;
