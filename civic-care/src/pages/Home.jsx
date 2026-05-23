import { useNavigate } from "react-router-dom";
import Footer from "../components/Footer";

function Home() {
  const navigate = useNavigate();

  return (
    <div className="home-page">
      {/* Navbar */}
      <nav className="navbar">
        <div className="nav-logo">CivicCare</div>
        <ul className="nav-links">
          <li onClick={() => navigate("/about")}>About</li>
          <li onClick={() => navigate("/contact")}>Contact</li>
          <li onClick={() => navigate("/register")}>Register</li>
          <li className="active" onClick={() => navigate("/login")}>Login</li>
        </ul>
      </nav>

      {/* Hero */}
      <section className="hero-section">
        <div className="hero-glow" />
        <div style={{ position: 'relative', zIndex: 1 }}>
          <div className="hero-eyebrow fade-up fade-up-1">
            <span>🏙️</span>
            Civic Issue Reporting System
          </div>

          <h1 className="hero-title fade-up fade-up-2">
            Report Issues,<br />
            <span className="gradient-text">Drive Change</span>
          </h1>

          <p className="hero-desc fade-up fade-up-3">
            Submit civic complaints, track resolution progress in real-time, and connect directly with the departments that can fix them.
          </p>

          <div className="hero-actions fade-up fade-up-4">
            <button className="btn-primary btn-lg" onClick={() => navigate("/register")}>
              Get Started →
            </button>
            <button className="btn-ghost btn-lg" onClick={() => navigate("/login")}>
              Sign In
            </button>
          </div>
        </div>
      </section>

      {/* Features */}
      <section className="features-section">
        <div className="section-label">Why CivicCare?</div>
        <div className="section-title">Everything you need to<br/>report & resolve</div>

        <div className="features-grid">
          <div className="feature-card fade-up fade-up-1">
            <div className="feature-icon purple">📋</div>
            <div className="feature-title">Easy Submission</div>
            <p className="feature-desc">Submit complaints with photos, location data, and detailed descriptions in under 2 minutes.</p>
          </div>
          <div className="feature-card fade-up fade-up-2">
            <div className="feature-icon teal">🤖</div>
            <div className="feature-title">Auto-Classification</div>
            <p className="feature-desc">AI automatically routes your complaint to the correct department with priority scoring.</p>
          </div>
          <div className="feature-card fade-up fade-up-3">
            <div className="feature-icon amber">📡</div>
            <div className="feature-title">Live Tracking</div>
            <p className="feature-desc">Watch your complaint's status update in real-time — Pending, In Progress, and Resolved.</p>
          </div>
          <div className="feature-card fade-up fade-up-4">
            <div className="feature-icon green">🏛️</div>
            <div className="feature-title">Dept. Management</div>
            <p className="feature-desc">Dedicated dashboards for Water, Electricity, Sanitation, Roads and more departments.</p>
          </div>
        </div>
      </section>

      <Footer />
    </div>
  );
}

export default Home;
