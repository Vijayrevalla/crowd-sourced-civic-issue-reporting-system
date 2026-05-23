import { useNavigate } from "react-router-dom";
import Footer from "../components/Footer";

function Contact() {
  const navigate = useNavigate();
  return (
    <div className="page-wrapper">
      <nav className="navbar">
        <div className="nav-logo" onClick={() => navigate("/")}>CivicCare</div>
        <ul className="nav-links">
          <li onClick={() => navigate("/about")}>About</li>
          <li onClick={() => navigate("/login")}>Login</li>
        </ul>
      </nav>

      <div className="main-content">
        <div className="info-page">
          <div style={{ marginBottom: 40 }}>
            <div className="section-label">Contact</div>
            <h2>Get in touch</h2>
            <p>
              Have questions, feedback, or need support? We're here to help.
            </p>
          </div>

          <div className="info-section">
            <h3>Contact Information</h3>
            <div className="contact-detail">
              <div className="contact-detail-icon">✉️</div>
              <div className="contact-detail-info">
                <label>Email</label>
                <p>ask2keerthy28@gmail.com</p>
              </div>
            </div>
            <div className="contact-detail">
              <div className="contact-detail-icon">📱</div>
              <div className="contact-detail-info">
                <label>Phone</label>
                <p>+91 9491246976</p>
              </div>
            </div>
            <div className="contact-detail">
              <div className="contact-detail-icon">📍</div>
              <div className="contact-detail-info">
                <label>Address</label>
                <p>GMRIT, Rajam, Andhra Pradesh</p>
              </div>
            </div>
          </div>

          <div className="info-section">
            <h3>🕐 Support Hours</h3>
            <p style={{ fontSize: 14, color: 'var(--text-secondary)', lineHeight: 1.7 }}>
              Monday – Friday: 9:00 AM to 6:00 PM IST<br />
              Saturday: 10:00 AM to 2:00 PM IST<br />
              Sunday: Closed
            </p>
          </div>
        </div>
      </div>

      <Footer />
    </div>
  );
}

export default Contact;
