import { useEffect, useState } from "react";
import API from "../services/api";
import DashboardNavbar from "../components/DashboardNavbar";
import Footer from "../components/Footer";
import { useNavigate } from "react-router-dom";

const ProgressRow = ({ label, value, total, color }) => {
  const pct = total > 0 ? Math.round((value / total) * 100) : 0;
  return (
    <div style={{ marginBottom: 10 }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 4 }}>
        <span style={{ fontSize: 12, color: 'var(--text-secondary)' }}>{label}</span>
        <span style={{ fontSize: 12, fontWeight: 700, color }}>{value}</span>
      </div>
      <div style={{ height: 4, background: 'var(--bg-elevated)', borderRadius: 2, overflow: 'hidden' }}>
        <div style={{ height: '100%', width: `${pct}%`, background: color, borderRadius: 2, transition: 'width 1s ease' }} />
      </div>
    </div>
  );
};

const UserDashboard = () => {
  const [complaints, setComplaints] = useState([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState("ALL");
  const storedUser = JSON.parse(localStorage.getItem("user") || "{}");
  const userId = storedUser?.id;
  const navigate = useNavigate();

  useEffect(() => { fetchComplaints(); }, []);

  const fetchComplaints = async () => {
    try {
      const res = await API.get(`/complaints/user/${userId}`);
      setComplaints(res.data);
    } catch (e) { console.error(e); }
    finally { setLoading(false); }
  };

  const total = complaints.length;
  const pending = complaints.filter(c => c.status === "PENDING").length;
  const inProgress = complaints.filter(c => c.status === "IN_PROGRESS").length;
  const resolved = complaints.filter(c => c.status === "RESOLVED").length;

  const filtered = filter === "ALL" ? complaints : complaints.filter(c => c.status === filter);

  return (
    <div className="page-wrapper">
      <DashboardNavbar />
      <div className="main-content">

        <div className="page-header" style={{ display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between' }}>
          <div>
            <h1>My Complaints</h1>
            <p>Track the status of all your submitted civic issues</p>
          </div>
          <button className="btn-primary" onClick={() => navigate("/raise-complaint")}>
            + New Complaint
          </button>
        </div>

        {/* ── STATS + MINI CHART ── */}
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr 1.2fr', gap: 16, marginBottom: 36 }}>
          {[
            { cls: 'total', num: total, label: 'Total', icon: '📋' },
            { cls: 'pending', num: pending, label: 'Pending', icon: '⏳' },
            { cls: 'progress', num: inProgress, label: 'In Progress', icon: '🔄' },
            { cls: 'resolved', num: resolved, label: 'Resolved', icon: '✅' },
          ].map(s => (
            <div key={s.cls} className={`stat-card ${s.cls}`} style={{ display: 'flex', alignItems: 'center', gap: 14 }}>
              <div style={{ fontSize: 26 }}>{s.icon}</div>
              <div>
                <div className="stat-number" style={{ fontSize: 30, lineHeight: 1 }}>{s.num}</div>
                <div className="stat-label">{s.label}</div>
              </div>
            </div>
          ))}
        </div>

        {/* Quick progress summary (only if there are complaints) */}
        {total > 0 && (
          <div className="card" style={{ marginBottom: 28 }}>
            <div style={{ fontSize: 12, fontWeight: 700, color: 'var(--text-muted)', textTransform: 'uppercase', letterSpacing: '0.1em', marginBottom: 16 }}>Your Complaint Progress</div>
            <ProgressRow label="Pending" value={pending} total={total} color="#f59e0b" />
            <ProgressRow label="In Progress" value={inProgress} total={total} color="#6c63ff" />
            <ProgressRow label="Resolved" value={resolved} total={total} color="#10b981" />
          </div>
        )}

        {/* ── FILTER BAR ── */}
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 20 }}>
          <div style={{ fontFamily: 'Syne,sans-serif', fontSize: 20, fontWeight: 800, color: 'var(--text-primary)' }}>
            Complaints
            <span style={{ marginLeft: 10, fontSize: 14, fontWeight: 500, color: 'var(--text-muted)', fontFamily: 'DM Sans,sans-serif' }}>{filtered.length} shown</span>
          </div>
          <div style={{ display: 'flex', gap: 6 }}>
            {["ALL", "PENDING", "IN_PROGRESS", "RESOLVED"].map(f => (
              <button key={f} onClick={() => setFilter(f)} style={{
                padding: '6px 14px', borderRadius: 8, fontSize: 12, fontWeight: 600, cursor: 'pointer',
                border: filter === f ? '1px solid var(--accent)' : '1px solid var(--border)',
                background: filter === f ? 'var(--accent-soft)' : 'var(--bg-elevated)',
                color: filter === f ? 'var(--accent)' : 'var(--text-secondary)', transition: 'all 0.2s',
              }}>
                {f.replace("_", " ")}
              </button>
            ))}
          </div>
        </div>

        {/* ── CARD GRID ── */}
        {loading ? (
          <div className="empty-state"><div className="spinner" style={{ margin: '0 auto 16px' }} /><p>Loading your complaints...</p></div>
        ) : filtered.length === 0 ? (
          <div className="empty-state">
            <div className="empty-state-icon">📋</div>
            <p>{total === 0 ? 'No complaints yet. Click "+ New Complaint" to get started.' : 'No complaints match this filter.'}</p>
          </div>
        ) : (
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(270px, 1fr))', gap: 16 }}>
            {filtered.map((c, i) => (
              <div key={c.id} className="complaint-card fade-up" style={{ margin: 0, animationDelay: `${Math.min(i, 10) * 0.05}s`, display: 'flex', flexDirection: 'column' }}>

                {/* Badges */}
                <div style={{ display: 'flex', gap: 6, marginBottom: 10, flexWrap: 'wrap' }}>
                  <span className={`priority-badge ${c.priority}`}>{c.priority}</span>
                  <span className={`status-badge ${c.status}`}>{c.status?.replace("_", " ")}</span>
                </div>

                <div className="complaint-title" style={{ fontSize: 15, marginBottom: 8 }}>{c.title}</div>

                <p className="complaint-desc" style={{
                  fontSize: 13, flex: 1,
                  display: '-webkit-box', WebkitLineClamp: 3,
                  WebkitBoxOrient: 'vertical', overflow: 'hidden',
                  marginBottom: 12,
                }}>{c.description}</p>

                {c.imagePath && (
                  <img
                    src={`http://localhost:1234/uploads/${c.imagePath}`}
                    alt="complaint"
                    style={{ width: '100%', height: 130, objectFit: 'cover', borderRadius: 10, marginBottom: 10, border: '1px solid var(--border)' }}
                  />
                )}

                <div style={{ marginTop: 'auto', borderTop: '1px solid var(--border)', paddingTop: 12, display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 8 }}>
                  <span className="dept-tag">🏛️ {c.department}</span>
                  {c.latitude && (
                    <span style={{ fontSize: 11, color: 'var(--text-muted)' }}>
                      📍 {parseFloat(c.latitude).toFixed(3)}
                    </span>
                  )}
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
      <Footer />
    </div>
  );
};

export default UserDashboard;
