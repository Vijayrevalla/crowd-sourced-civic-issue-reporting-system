import DepartmentNavbar from "../components/DepartmentNavbar";
import Footer from "../components/Footer";
import { useNavigate } from "react-router-dom";

function DepartmentProfile() {
  const user = JSON.parse(localStorage.getItem("user"));
  const navigate = useNavigate();
  const initials = user?.name?.split(" ").map(n => n[0]).join("").toUpperCase().slice(0, 2);

  const handleLogout = () => {
    localStorage.removeItem("user");
    navigate("/login");
  };

  return (
    <div className="page-wrapper">
      <DepartmentNavbar />
      <div className="main-content">
        <div className="profile-page">
          <div className="page-header">
            <h1>Department Profile</h1>
            <p>Your department account details</p>
          </div>

          <div className="card">
            <div className="profile-avatar" style={{ background: 'linear-gradient(135deg, #00d4aa, #0891b2)' }}>
              {initials}
            </div>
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
              <span className="profile-field-value">{user?.role}</span>
            </div>
            <div className="profile-field">
              <span className="profile-field-label">Department</span>
              <span className="dept-tag">🏛️ {user?.department}</span>
            </div>
            <div style={{ marginTop: 28, display: 'flex', gap: 12 }}>
              <button className="btn-ghost" onClick={() => navigate("/department/dashboard")}>← Dashboard</button>
              <button className="btn-danger" onClick={handleLogout}>Logout</button>
            </div>
          </div>
        </div>
      </div>
      <Footer />
    </div>
  );
}

export default DepartmentProfile;
