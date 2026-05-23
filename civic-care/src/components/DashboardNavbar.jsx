import { useNavigate } from "react-router-dom";
import { NotificationBell } from "./NotificationPanel";

function DashboardNavbar() {
  const navigate = useNavigate();
  const user = JSON.parse(localStorage.getItem("user"));

  const handleLogout = () => {
    localStorage.removeItem("user");
    navigate("/login");
  };

  if (!user) return null;

  return (
    <nav className="dashboard-navbar">
      <div className="navbar-brand">
        <div className="nav-logo-mark">🏙️</div>
        <div>
          <div className="nav-title">CivicCare</div>
          <div className="nav-subtitle">Citizen Portal</div>
        </div>
      </div>

      <div className="nav-right">
        <span className="role-badge">Citizen</span>
        <button
          className="btn-ghost"
          style={{ padding: '7px 14px', fontSize: 13 }}
          onClick={() => navigate("/raise-complaint")}
        >
          + New Complaint
        </button>

        {/* User notification bell — shows status updates for their complaints */}
        <NotificationBell role="USER" userId={user.id} />

        <button
          className="btn-ghost"
          style={{ padding: '7px 14px', fontSize: 13 }}
          onClick={() => navigate("/profile")}
        >
          Profile
        </button>
        <button
          className="btn-danger"
          style={{ padding: '7px 14px', fontSize: 13 }}
          onClick={handleLogout}
        >
          Logout
        </button>
      </div>
    </nav>
  );
}

export default DashboardNavbar;
