import { useNavigate } from "react-router-dom";
import Footer from "../components/Footer";

function About() {
  const navigate = useNavigate();
  return (
    <div className="page-wrapper">
      <nav className="navbar">
        <div className="nav-logo" onClick={() => navigate("/")}>CivicCare</div>
        <ul className="nav-links">
          <li onClick={() => navigate("/login")}>Login</li>
          <li onClick={() => navigate("/contact")}>Contact</li>
        </ul>
      </nav>

      <div className="main-content">
        <div className="info-page">
          <div style={{ marginBottom: 40 }}>
            <div className="section-label">About</div>
            <h2>Civic complaints,<br />handled transparently</h2>
            <p>
              CivicCare is a digital platform designed to help citizens report civic issues easily
              and enable government departments to resolve them efficiently and transparently.
            </p>
          </div>

          <div className="info-section">
            <h3>🎯 Our Mission</h3>
            <p style={{ fontSize: 14, color: 'var(--text-secondary)', lineHeight: 1.7 }}>
              To provide a transparent and digital bridge between citizens and civic authorities —
              where users can submit complaints and track their real-time resolution status.
            </p>
          </div>

          <div className="info-section">
            <h3>⚙️ Features</h3>
            <ul className="info-list">
              <li>Easy citizen complaint registration with photo uploads</li>
              <li>AI-powered auto department and priority assignment</li>
              <li>Department-wise complaint management dashboards</li>
              <li>Real-time status tracking (Pending → In Progress → Resolved)</li>
              <li>Secure admin monitoring and oversight system</li>
              <li>Location-aware complaint submission</li>
            </ul>
          </div>

          <div className="info-section">
            <h3>🚀 Technology Stack</h3>
            <ul className="info-list">
              <li>React — Frontend UI</li>
              <li>Spring Boot — Backend REST API</li>
              <li>MySQL — Relational Database</li>
              <li>AI Classification — Smart department routing</li>
            </ul>
          </div>
        </div>
      </div>

      <Footer />
    </div>
  );
}

export default About;
