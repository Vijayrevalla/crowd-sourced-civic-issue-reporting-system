import { useEffect, useState, useCallback } from "react";
import API from "../services/api";
import DepartmentNavbar from "../components/DepartmentNavbar";
import Footer from "../components/Footer";

/* ── SVG Donut ── */
const DonutChart = ({ data, size = 150 }) => {
  const total = data.reduce((s, d) => s + d.value, 0);
  if (total === 0) return (
    <div style={{ width: size, height: size, borderRadius: '50%', background: 'var(--bg-elevated)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 12, color: 'var(--text-muted)' }}>No data</div>
  );
  const r = 54, cx = size / 2, cy = size / 2, strokeW = 22, circ = 2 * Math.PI * r;
  let cum = 0;
  const slices = data.map(d => { const dash = (d.value / total) * circ; const s = { ...d, dash, offset: cum }; cum += dash; return s; });
  return (
    <svg width={size} height={size} viewBox={`0 0 ${size} ${size}`}>
      <circle cx={cx} cy={cy} r={r} fill="none" stroke="var(--bg-elevated)" strokeWidth={strokeW} />
      {slices.map((s, i) => (
        <circle key={i} cx={cx} cy={cy} r={r} fill="none" stroke={s.color} strokeWidth={strokeW}
          strokeDasharray={`${s.dash} ${circ - s.dash}`}
          strokeDashoffset={-(s.offset - circ * 0.25)}
          style={{ transform: `rotate(-90deg)`, transformOrigin: `${cx}px ${cy}px`, transition: 'all 0.6s ease' }} />
      ))}
      <text x={cx} y={cy - 7} textAnchor="middle" fontSize="24" fontWeight="800" fill="var(--text-primary)" fontFamily="Syne,sans-serif">{total}</text>
      <text x={cx} y={cy + 13} textAnchor="middle" fontSize="10" fill="var(--text-muted)" letterSpacing="1" fontFamily="DM Sans,sans-serif">ASSIGNED</text>
    </svg>
  );
};

/* ── SVG Bar ── */
const BarChart = ({ data, height = 110 }) => {
  const max = Math.max(...data.map(d => d.value), 1);
  const barW = 44, gap = 22, totalW = data.length * (barW + gap) + gap;
  return (
    <svg width="100%" viewBox={`0 0 ${totalW} ${height + 32}`} preserveAspectRatio="xMidYMid meet">
      {data.map((d, i) => {
        const barH = Math.max((d.value / max) * height, 4);
        const x = gap + i * (barW + gap), y = height - barH;
        return (
          <g key={i}>
            <rect x={x} y={0} width={barW} height={height} fill="var(--bg-elevated)" rx={6} />
            <rect x={x} y={y} width={barW} height={barH} fill={d.color} rx={6} opacity={0.9}>
              <animate attributeName="height" from="0" to={barH} dur="0.7s" begin={`${i * 0.1}s`} fill="freeze" calcMode="spline" keySplines="0.4 0 0.2 1" />
              <animate attributeName="y" from={height} to={y} dur="0.7s" begin={`${i * 0.1}s`} fill="freeze" calcMode="spline" keySplines="0.4 0 0.2 1" />
            </rect>
            <text x={x + barW / 2} y={y - 7} textAnchor="middle" fontSize="13" fontWeight="800" fill={d.color} fontFamily="Syne,sans-serif">{d.value}</text>
            <text x={x + barW / 2} y={height + 20} textAnchor="middle" fontSize="10" fill="var(--text-muted)" fontFamily="DM Sans,sans-serif">{d.label}</text>
          </g>
        );
      })}
    </svg>
  );
};

const ProgressRow = ({ label, value, total, color }) => {
  const pct = total > 0 ? Math.round((value / total) * 100) : 0;
  return (
    <div style={{ marginBottom: 12 }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 5 }}>
        <span style={{ fontSize: 13, color: 'var(--text-secondary)' }}>{label}</span>
        <span style={{ fontSize: 13, fontWeight: 700, color }}>{value} <span style={{ color: 'var(--text-muted)', fontWeight: 400 }}>({pct}%)</span></span>
      </div>
      <div style={{ height: 5, background: 'var(--bg-elevated)', borderRadius: 3, overflow: 'hidden' }}>
        <div style={{ height: '100%', width: `${pct}%`, background: color, borderRadius: 3, transition: 'width 1s ease' }} />
      </div>
    </div>
  );
};

const DepartmentDashboard = () => {
  const [allComplaints, setAllComplaints] = useState([]);
  const [searchResults, setSearchResults] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searching, setSearching] = useState(false);
  const [isSearchMode, setIsSearchMode] = useState(false);

  const [keyword, setKeyword] = useState("");
  const [filterPriority, setFilterPriority] = useState("");
  const [filterStatus, setFilterStatus] = useState("");

  const storedUser = JSON.parse(localStorage.getItem("user") || "{}");
  const department = storedUser?.department || localStorage.getItem("department");

  useEffect(() => { fetchAll(); }, []);

  const fetchAll = async () => {
    try {
      const res = await API.get(`/complaints/department/${department}`);
      setAllComplaints(res.data);
      setSearchResults(res.data);
    } catch (e) { console.error(e); }
    finally { setLoading(false); }
  };

  const handleSearch = useCallback(async () => {
    setSearching(true);
    setIsSearchMode(true);
    try {
      const params = new URLSearchParams();
      if (keyword.trim()) params.append("keyword", keyword.trim());
      if (filterPriority) params.append("priority", filterPriority);
      if (filterStatus) params.append("status", filterStatus);
      const res = await API.get(`/complaints/department/${department}/search?${params.toString()}`);
      setSearchResults(res.data);
    } catch (e) { console.error(e); }
    finally { setSearching(false); }
  }, [keyword, filterPriority, filterStatus, department]);

  const handleClear = () => {
    setKeyword(""); setFilterPriority(""); setFilterStatus("");
    setIsSearchMode(false);
    setSearchResults(allComplaints);
  };

  const handleStatusChange = async (id, newStatus) => {
    await API.put(`/complaints/department/update-status/${id}?status=${newStatus}`);
    fetchAll();
    if (isSearchMode) setTimeout(handleSearch, 300);
  };

  const total = allComplaints.length;
  const pending = allComplaints.filter(c => c.status === "PENDING").length;
  const inProgress = allComplaints.filter(c => c.status === "IN_PROGRESS").length;
  const resolved = allComplaints.filter(c => c.status === "RESOLVED").length;
  const high = allComplaints.filter(c => c.priority === "HIGH").length;
  const medium = allComplaints.filter(c => c.priority === "MEDIUM").length;
  const low = allComplaints.filter(c => c.priority === "LOW").length;
  const resolutionRate = total > 0 ? Math.round((resolved / total) * 100) : 0;

  const displayed = searchResults;

  return (
    <div className="page-wrapper">
      <DepartmentNavbar />
      <div className="main-content">

        <div className="page-header">
          <h1>{department} Department</h1>
          <p>Manage and resolve complaints assigned to your department</p>
        </div>

        {/* ── STAT CARDS ── */}
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4,1fr)', gap: 16, marginBottom: 28 }}>
          {[
            { cls: 'total', num: total, label: 'Assigned', icon: '📋' },
            { cls: 'pending', num: pending, label: 'Pending', icon: '⏳' },
            { cls: 'progress', num: inProgress, label: 'In Progress', icon: '🔄' },
            { cls: 'resolved', num: resolved, label: 'Resolved', icon: '✅' },
          ].map(s => (
            <div key={s.cls} className={`stat-card ${s.cls}`} style={{ display: 'flex', alignItems: 'center', gap: 16 }}>
              <div style={{ fontSize: 28 }}>{s.icon}</div>
              <div>
                <div className="stat-number" style={{ fontSize: 30, lineHeight: 1 }}>{s.num}</div>
                <div className="stat-label">{s.label}</div>
              </div>
            </div>
          ))}
        </div>

        {/* ── ANALYTICS ROW ── */}
        <div style={{ display: 'grid', gridTemplateColumns: '1.1fr 1fr 1fr', gap: 20, marginBottom: 36 }}>
          <div className="card">
            <div style={{ fontSize: 12, fontWeight: 700, color: 'var(--text-muted)', textTransform: 'uppercase', letterSpacing: '0.1em', marginBottom: 20 }}>Resolution Status</div>
            <div style={{ display: 'flex', alignItems: 'center', gap: 24 }}>
              <DonutChart size={150} data={[
                { value: pending, color: '#f59e0b' },
                { value: inProgress, color: '#00d4aa' },
                { value: resolved, color: '#10b981' },
              ]} />
              <div style={{ flex: 1 }}>
                <ProgressRow label="Pending" value={pending} total={total} color="#f59e0b" />
                <ProgressRow label="In Progress" value={inProgress} total={total} color="#00d4aa" />
                <ProgressRow label="Resolved" value={resolved} total={total} color="#10b981" />
              </div>
            </div>
          </div>

          <div className="card">
            <div style={{ fontSize: 12, fontWeight: 700, color: 'var(--text-muted)', textTransform: 'uppercase', letterSpacing: '0.1em', marginBottom: 16 }}>Priority Breakdown</div>
            <BarChart data={[
              { label: 'HIGH', value: high, color: '#ef4444' },
              { label: 'MEDIUM', value: medium, color: '#f59e0b' },
              { label: 'LOW', value: low, color: '#10b981' },
            ]} />
            <div style={{ marginTop: 12 }}>
              <ProgressRow label="High" value={high} total={total} color="#ef4444" />
              <ProgressRow label="Medium" value={medium} total={total} color="#f59e0b" />
              <ProgressRow label="Low" value={low} total={total} color="#10b981" />
            </div>
          </div>

          <div className="card" style={{ display: 'flex', flexDirection: 'column', justifyContent: 'space-between' }}>
            <div style={{ fontSize: 12, fontWeight: 700, color: 'var(--text-muted)', textTransform: 'uppercase', letterSpacing: '0.1em', marginBottom: 16 }}>Performance</div>
            <div style={{ textAlign: 'center', padding: '8px 0' }}>
              <svg width={130} height={130} viewBox="0 0 130 130" style={{ display: 'block', margin: '0 auto' }}>
                <circle cx={65} cy={65} r={54} fill="none" stroke="var(--bg-elevated)" strokeWidth={14} />
                <circle cx={65} cy={65} r={54} fill="none" stroke="#10b981" strokeWidth={14}
                  strokeDasharray={`${(resolutionRate / 100) * 2 * Math.PI * 54} ${2 * Math.PI * 54}`}
                  strokeDashoffset={2 * Math.PI * 54 * 0.25} strokeLinecap="round"
                  style={{ transform: 'rotate(-90deg)', transformOrigin: '65px 65px', transition: 'stroke-dasharray 1s ease' }} />
                <text x={65} y={58} textAnchor="middle" fontSize="26" fontWeight="800" fill="#10b981" fontFamily="Syne,sans-serif">{resolutionRate}%</text>
                <text x={65} y={78} textAnchor="middle" fontSize="10" fill="var(--text-muted)" fontFamily="DM Sans,sans-serif">RESOLVED</text>
              </svg>
            </div>
            <div style={{ display: 'flex', flexDirection: 'column', gap: 10, marginTop: 8 }}>
              <div style={{ background: 'var(--bg-elevated)', borderRadius: 10, padding: '10px 14px', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <span style={{ fontSize: 12, color: 'var(--text-secondary)' }}>Dominant Priority</span>
                <span className={`priority-badge ${high >= medium && high >= low ? 'HIGH' : medium >= low ? 'MEDIUM' : 'LOW'}`} style={{ fontSize: 11 }}>
                  {high >= medium && high >= low ? 'HIGH' : medium >= low ? 'MEDIUM' : 'LOW'}
                </span>
              </div>
              <div style={{ background: 'var(--bg-elevated)', borderRadius: 10, padding: '10px 14px', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <span style={{ fontSize: 12, color: 'var(--text-secondary)' }}>Pending Rate</span>
                <span style={{ fontSize: 13, fontWeight: 700, color: '#f59e0b' }}>{total > 0 ? Math.round((pending / total) * 100) : 0}%</span>
              </div>
            </div>
          </div>
        </div>

        {/* ── SEARCH & FILTER BAR ── */}
        <div className="card" style={{ marginBottom: 24, padding: '20px 24px' }}>
          <div style={{ fontSize: 13, fontWeight: 700, color: 'var(--text-muted)', textTransform: 'uppercase', letterSpacing: '0.1em', marginBottom: 14 }}>
            🔍 Search & Filter
          </div>
          <div style={{ display: 'grid', gridTemplateColumns: '1fr auto auto auto', gap: 10, alignItems: 'end' }}>
            <div>
              <div style={{ fontSize: 11, color: 'var(--text-muted)', marginBottom: 5, fontWeight: 600 }}>KEYWORD</div>
              <input
                placeholder="Search by title or description..."
                value={keyword}
                onChange={e => setKeyword(e.target.value)}
                onKeyDown={e => e.key === 'Enter' && handleSearch()}
                style={{ margin: 0 }}
              />
            </div>
            <div>
              <div style={{ fontSize: 11, color: 'var(--text-muted)', marginBottom: 5, fontWeight: 600 }}>PRIORITY</div>
              <select value={filterPriority} onChange={e => setFilterPriority(e.target.value)} style={{ margin: 0, width: 130 }}>
                <option value="">All Priorities</option>
                <option value="HIGH">High</option>
                <option value="MEDIUM">Medium</option>
                <option value="LOW">Low</option>
              </select>
            </div>
            <div>
              <div style={{ fontSize: 11, color: 'var(--text-muted)', marginBottom: 5, fontWeight: 600 }}>STATUS</div>
              <select value={filterStatus} onChange={e => setFilterStatus(e.target.value)} style={{ margin: 0, width: 140 }}>
                <option value="">All Statuses</option>
                <option value="PENDING">Pending</option>
                <option value="IN_PROGRESS">In Progress</option>
                <option value="RESOLVED">Resolved</option>
              </select>
            </div>
            <div style={{ display: 'flex', gap: 8 }}>
              <button onClick={handleSearch} disabled={searching}
                style={{ padding: '10px 20px', background: 'var(--teal)', color: '#000', border: 'none', borderRadius: 8, fontWeight: 700, fontSize: 13, cursor: 'pointer' }}>
                {searching ? "..." : "Search"}
              </button>
              {isSearchMode && (
                <button onClick={handleClear}
                  style={{ padding: '10px 14px', background: 'var(--bg-elevated)', color: 'var(--text-secondary)', border: '1px solid var(--border)', borderRadius: 8, fontWeight: 600, fontSize: 13, cursor: 'pointer' }}>
                  Clear
                </button>
              )}
            </div>
          </div>
          {isSearchMode && (
            <div style={{ marginTop: 12, fontSize: 13, color: 'var(--text-muted)' }}>
              Showing <strong style={{ color: 'var(--teal)' }}>{displayed.length}</strong> result{displayed.length !== 1 ? 's' : ''}
            </div>
          )}
        </div>

        {/* ── COMPLAINTS HEADER ── */}
        <div style={{ fontFamily: 'Syne,sans-serif', fontSize: 20, fontWeight: 800, color: 'var(--text-primary)', marginBottom: 16 }}>
          {isSearchMode ? "Search Results" : "Complaints"}
          <span style={{ marginLeft: 10, fontSize: 14, fontWeight: 500, color: 'var(--text-muted)', fontFamily: 'DM Sans,sans-serif' }}>{displayed.length} shown</span>
        </div>

        {/* ── CARD GRID ── */}
        {loading ? (
          <div className="empty-state"><div className="spinner" style={{ margin: '0 auto 16px' }} /><p>Loading...</p></div>
        ) : displayed.length === 0 ? (
          <div className="empty-state">
            <div className="empty-state-icon">{isSearchMode ? '🔍' : '✅'}</div>
            <p>{isSearchMode ? "No complaints match your search." : "No complaints assigned yet."}</p>
          </div>
        ) : (
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(270px, 1fr))', gap: 16 }}>
            {displayed.map((c, i) => (
              <div key={c.id} className="complaint-card fade-up" style={{ margin: 0, animationDelay: `${Math.min(i, 10) * 0.04}s`, display: 'flex', flexDirection: 'column' }}>
                <div style={{ display: 'flex', gap: 6, marginBottom: 10, flexWrap: 'wrap' }}>
                  <span className={`priority-badge ${c.priority}`}>{c.priority}</span>
                  <span className={`status-badge ${c.status}`}>{c.status?.replace("_", " ")}</span>
                </div>
                <div className="complaint-title" style={{ fontSize: 15, marginBottom: 8 }}>{c.title}</div>
                <p className="complaint-desc" style={{
                  fontSize: 13, flex: 1,
                  display: '-webkit-box', WebkitLineClamp: 3, WebkitBoxOrient: 'vertical', overflow: 'hidden', marginBottom: 10
                }}>{c.description}</p>
                {c.imagePath && (
                  <img src={`http://localhost:1234/uploads/${c.imagePath}`} alt="complaint"
                    style={{ width: '100%', height: 130, objectFit: 'cover', borderRadius: 10, marginBottom: 10, border: '1px solid var(--border)' }} />
                )}
                {c.latitude && (
                  <div style={{ fontSize: 12, color: 'var(--text-muted)', marginBottom: 10 }}>
                    📍 {parseFloat(c.latitude).toFixed(4)}, {parseFloat(c.longitude).toFixed(4)}
                  </div>
                )}
                <div style={{ marginTop: 'auto', borderTop: '1px solid var(--border)', paddingTop: 12 }}>
                  <select value={c.status} onChange={e => handleStatusChange(c.id, e.target.value)}
                    style={{ width: '100%', padding: '8px 36px 8px 12px', fontSize: 13, borderRadius: 8 }}>
                    <option value="PENDING">⏳ Pending</option>
                    <option value="IN_PROGRESS">🔄 In Progress</option>
                    <option value="RESOLVED">✅ Resolved</option>
                  </select>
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

export default DepartmentDashboard;
