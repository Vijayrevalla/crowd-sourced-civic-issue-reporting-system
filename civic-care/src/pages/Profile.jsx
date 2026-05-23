import DashboardNavbar from "../components/DashboardNavbar";
import Footer from "../components/Footer";
import { useNavigate } from "react-router-dom";

function Profile() {
  const user = JSON.parse(localStorage.getItem("user"));
  const navigate = useNavigate();

  const handleLogout = () => {
    localStorage.removeItem("user");
    navigate("/");
  };

  const initials = user?.name?.split(" ").map(n => n[0]).join("").toUpperCase().slice(0, 2);

  return (
    <div className="page-wrapper">
      <DashboardNavbar />
      <div className="main-content">
        <div className="profile-page">
          <div className="page-header">
            <h1>My Profile</h1>
            <p>View and manage your account details</p>
          </div>

          <div className="card">
            <div className="profile-avatar">{initials}</div>
            <div className="profile-field">
              <span className="profile-field-label">Full Name</span>
              <span className="profile-field-value">{user?.name}</span>
            </div>
            <div className="profile-field">
              <span className="profile-field-label">Email</span>
              <span className="profile-field-value">{user?.email}</span>
            </div>
            <div className="profile-field">
              <span className="profile-field-label">Role</span>
              <span className="role-badge">{user?.role}</span>
            </div>
            {user?.department && (
              <div className="profile-field">
                <span className="profile-field-label">Department</span>
                <span className="dept-tag">🏛️ {user.department}</span>
              </div>
            )}
            <div style={{ marginTop: 28, display: 'flex', gap: 12 }}>
              <button className="btn-danger" onClick={handleLogout}>Logout</button>
            </div>
          </div>
        </div>
      </div>
      <Footer />
    </div>
  );
}

export default Profile;
