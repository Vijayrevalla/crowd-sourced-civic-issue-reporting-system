import { useNavigate } from "react-router-dom";

function Footer() {
  const navigate = useNavigate();

  return (
    <footer className="footer">
      <div className="footer-inner">
        <div className="footer-top">
          <div>
            <div className="footer-brand-name">CivicCare</div>
            <p className="footer-brand-desc">
              A transparent digital platform for registering and tracking civic complaints. Built to bridge citizens and government departments.
            </p>
          </div>

          <div>
            <div className="footer-col-title">Navigation</div>
            <span className="footer-link" onClick={() => navigate("/about")}>About</span>
            <span className="footer-link" onClick={() => navigate("/contact")}>Contact</span>
            <span className="footer-link" onClick={() => navigate("/login")}>Login</span>
            <span className="footer-link" onClick={() => navigate("/register")}>Register</span>
          </div>

          <div>
            <div className="footer-col-title">Contact</div>
            <span className="footer-link">ask2keerthy28@gmail.com</span>
            <span className="footer-link">+91 9491246976</span>
            <span className="footer-link">GMRIT, Rajam</span>
          </div>
        </div>

        <div className="footer-bottom">
          <span className="footer-copy">© 2026 CivicCare. All Rights Reserved.</span>
          <span className="footer-copy">Built with React & Spring Boot</span>
        </div>
      </div>
    </footer>
  );
}

export default Footer;
