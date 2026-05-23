import { useEffect, useState, useRef } from "react";
import { createPortal } from "react-dom";
import API from "../services/api";

const TEMPLATES = [
  "Please respond to this complaint urgently.",
  "A complaint has been waiting too long. Immediate action required.",
  "Kindly update the status of all pending complaints.",
  "A citizen has escalated this issue. Please prioritize.",
  "Please provide an update on your department's open complaints.",
];

const DEPARTMENTS = ["Water", "Electricity", "Sanitation", "Road", "General"];

function timeAgo(dateStr) {
  if (!dateStr) return "";
  const diff = Math.floor((Date.now() - new Date(dateStr)) / 1000);
  if (diff < 60) return "just now";
  if (diff < 3600) return `${Math.floor(diff / 60)}m ago`;
  if (diff < 86400) return `${Math.floor(diff / 3600)}h ago`;
  return `${Math.floor(diff / 86400)}d ago`;
}

function typeConfig(type) {
  switch (type) {
    case "ESCALATION":    return { icon: "⚠️", label: "Escalation Alert",   color: "#ef4444", bg: "rgba(239,68,68,0.12)" };
    case "ADMIN_MESSAGE": return { icon: "📢", label: "Admin Message",       color: "#00d4aa", bg: "rgba(0,212,170,0.12)" };
    case "STATUS_UPDATE": return { icon: "🔄", label: "Status Updated",      color: "#6c63ff", bg: "rgba(108,99,255,0.12)" };
    case "DEPT_ASSIGNED": return { icon: "✅", label: "Complaint Received",  color: "#10b981", bg: "rgba(16,185,129,0.12)" };
    default:              return { icon: "🔔", label: "Notification",        color: "var(--accent)", bg: "var(--accent-soft)" };
  }
}

// ═══════════════════════════════════════════
//  SEND NOTIFICATION MODAL — rendered via portal
//  so it escapes the navbar stacking context
// ═══════════════════════════════════════════
function SendNotificationModal({ onClose }) {
  const [targetDept, setTargetDept] = useState("");
  const [msgType, setMsgType] = useState("template");
  const [selectedTemplate, setSelectedTemplate] = useState("");
  const [customMsg, setCustomMsg] = useState("");
  const [sending, setSending] = useState(false);

  const message = msgType === "template" ? selectedTemplate : customMsg;

  const handleSend = async () => {
    if (!targetDept) { alert("Please select a department."); return; }
    if (!message.trim()) { alert("Please write or select a message."); return; }
    setSending(true);
    try {
      await API.post("/notifications/send", {
        targetDepartment: targetDept,
        message,
        type: "ADMIN_MESSAGE",
      });
      alert(`Notification sent to ${targetDept} department!`);
      onClose();
    } catch {
      alert("Failed to send. Please try again.");
    } finally {
      setSending(false);
    }
  };

  const modal = (
    <div
      onClick={e => e.target === e.currentTarget && onClose()}
      style={{
        position: 'fixed', inset: 0,
        background: 'rgba(0,0,0,0.75)',
        display: 'flex', alignItems: 'center', justifyContent: 'center',
        zIndex: 99999, padding: 20,
      }}
    >
      <div style={{
        background: 'var(--bg-card)',
        border: '1px solid var(--border-bright)',
        borderRadius: 22, padding: 36,
        width: '100%', maxWidth: 500,
        boxShadow: '0 24px 80px rgba(0,0,0,0.7)',
      }}>
        <div style={{ fontFamily: 'Syne,sans-serif', fontSize: 22, fontWeight: 800, color: 'var(--text-primary)', marginBottom: 4 }}>
          Send Notification
        </div>
        <div style={{ fontSize: 13, color: 'var(--text-muted)', marginBottom: 28 }}>
          Send a message directly to a department's notification panel
        </div>

        {/* Target Department */}
        <div style={{ marginBottom: 20 }}>
          <label style={{ display: 'block', fontSize: 12, fontWeight: 700, color: 'var(--text-muted)', textTransform: 'uppercase', letterSpacing: '0.08em', marginBottom: 8 }}>
            Target Department
          </label>
          <select
            value={targetDept}
            onChange={e => setTargetDept(e.target.value)}
            style={{
              width: '100%', padding: '11px 40px 11px 16px',
              background: 'var(--bg-elevated)',
              border: '1px solid var(--border)',
              borderRadius: 8, color: 'var(--text-primary)',
              fontSize: 15, outline: 'none', cursor: 'pointer',
              appearance: 'none',
              backgroundImage: "url(\"data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='12' height='12' viewBox='0 0 24 24' fill='none' stroke='%238888aa' stroke-width='2'%3E%3Cpath d='m6 9 6 6 6-6'/%3E%3C/svg%3E\")",
              backgroundRepeat: 'no-repeat',
              backgroundPosition: 'right 14px center',
            }}
          >
            <option value="" disabled>Select a department...</option>
            {DEPARTMENTS.map(d => (
              <option key={d} value={d} style={{ background: '#16161f', color: '#f0f0f8' }}>
                {d}
              </option>
            ))}
          </select>
        </div>

        {/* Message type toggle */}
        <div style={{ display: 'flex', gap: 8, marginBottom: 20 }}>
          {[["template", "📋 Use Template"], ["custom", "✏️ Custom Message"]].map(([val, label]) => (
            <button
              key={val}
              onClick={() => setMsgType(val)}
              style={{
                flex: 1, padding: '9px', borderRadius: 9,
                fontSize: 13, fontWeight: 600, cursor: 'pointer',
                border: msgType === val ? '1px solid var(--accent)' : '1px solid var(--border)',
                background: msgType === val ? 'var(--accent-soft)' : 'var(--bg-elevated)',
                color: msgType === val ? 'var(--accent)' : 'var(--text-secondary)',
              }}
            >
              {label}
            </button>
          ))}
        </div>

        {/* Template picker */}
        {msgType === "template" ? (
          <div style={{ marginBottom: 20 }}>
            <label style={{ display: 'block', fontSize: 12, fontWeight: 700, color: 'var(--text-muted)', textTransform: 'uppercase', letterSpacing: '0.08em', marginBottom: 8 }}>
              Select Template
            </label>
            <select
              value={selectedTemplate}
              onChange={e => setSelectedTemplate(e.target.value)}
              style={{
                width: '100%', padding: '11px 40px 11px 16px',
                background: 'var(--bg-elevated)',
                border: '1px solid var(--border)',
                borderRadius: 8, color: 'var(--text-primary)',
                fontSize: 14, outline: 'none', cursor: 'pointer',
                appearance: 'none',
                backgroundImage: "url(\"data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='12' height='12' viewBox='0 0 24 24' fill='none' stroke='%238888aa' stroke-width='2'%3E%3Cpath d='m6 9 6 6 6-6'/%3E%3C/svg%3E\")",
                backgroundRepeat: 'no-repeat',
                backgroundPosition: 'right 14px center',
              }}
            >
              <option value="" disabled>Choose a template...</option>
              {TEMPLATES.map((t, i) => (
                <option key={i} value={t} style={{ background: '#16161f', color: '#f0f0f8' }}>
                  {t}
                </option>
              ))}
            </select>
            {selectedTemplate && (
              <div style={{
                marginTop: 12, padding: '12px 16px',
                background: 'var(--bg-elevated)',
                borderRadius: 10, fontSize: 13,
                color: 'var(--text-secondary)',
                lineHeight: 1.6,
                border: '1px solid var(--border)',
              }}>
                {selectedTemplate}
              </div>
            )}
          </div>
        ) : (
          <div style={{ marginBottom: 20 }}>
            <label style={{ display: 'block', fontSize: 12, fontWeight: 700, color: 'var(--text-muted)', textTransform: 'uppercase', letterSpacing: '0.08em', marginBottom: 8 }}>
              Your Message
            </label>
            <textarea
              placeholder="Type your message to the department..."
              value={customMsg}
              onChange={e => setCustomMsg(e.target.value)}
              style={{
                width: '100%', minHeight: 110,
                padding: '11px 16px',
                background: 'var(--bg-elevated)',
                border: '1px solid var(--border)',
                borderRadius: 8, color: 'var(--text-primary)',
                fontSize: 14, outline: 'none', resize: 'vertical',
                fontFamily: 'DM Sans, sans-serif',
              }}
            />
          </div>
        )}

        {/* Actions */}
        <div style={{ display: 'flex', gap: 10 }}>
          <button
            onClick={handleSend}
            disabled={sending}
            style={{
              flex: 1, padding: '13px', borderRadius: 11,
              fontSize: 14, fontWeight: 700, cursor: sending ? 'not-allowed' : 'pointer',
              background: 'var(--accent)', color: '#fff',
              border: 'none', opacity: sending ? 0.6 : 1,
              transition: 'all 0.2s',
            }}
          >
            {sending ? "Sending..." : "Send Notification →"}
          </button>
          <button
            onClick={onClose}
            style={{
              padding: '13px 22px', borderRadius: 11,
              fontSize: 14, cursor: 'pointer',
              background: 'var(--bg-elevated)',
              color: 'var(--text-secondary)',
              border: '1px solid var(--border)',
            }}
          >
            Cancel
          </button>
        </div>
      </div>
    </div>
  );

  // Portal renders outside navbar stacking context → no z-index clipping
  return createPortal(modal, document.body);
}

// ═══════════════════════════════════════════
//  NOTIFICATION BELL — used in all navbars
// ═══════════════════════════════════════════
export function NotificationBell({ role, department, userId }) {
  const [open, setOpen] = useState(false);
  const [notifications, setNotifications] = useState([]);
  const [unread, setUnread] = useState(0);
  const [showSendModal, setShowSendModal] = useState(false);
  const ref = useRef(null);

  useEffect(() => {
    fetchNotifications();
    fetchUnread();
    const interval = setInterval(() => {
      fetchNotifications();
      fetchUnread();
    }, 30000);
    return () => clearInterval(interval);
  }, []);

  useEffect(() => {
    const handler = (e) => {
      if (ref.current && !ref.current.contains(e.target)) setOpen(false);
    };
    document.addEventListener("mousedown", handler);
    return () => document.removeEventListener("mousedown", handler);
  }, []);

  const getUrl = (path) => {
    if (role === "ADMIN")      return `/notifications/admin${path}`;
    if (role === "DEPARTMENT") return `/notifications/department/${department}${path}`;
    return `/notifications/user/${userId}${path}`;
  };

  const fetchNotifications = async () => {
    try {
      const res = await API.get(getUrl(""));
      setNotifications(res.data);
    } catch (e) { console.error(e); }
  };

  const fetchUnread = async () => {
    try {
      const res = await API.get(getUrl("/unread-count"));
      setUnread(res.data.count || 0);
    } catch (e) { console.error(e); }
  };

  const markAllRead = async () => {
    try {
      await API.put(getUrl("/read-all"));
      fetchNotifications();
      setUnread(0);
    } catch (e) { console.error(e); }
  };

  const markOneRead = async (id) => {
    try {
      await API.put(`/notifications/read/${id}`);
      fetchNotifications();
      fetchUnread();
    } catch (e) { console.error(e); }
  };

  return (
    <>
      <div ref={ref} style={{ position: 'relative' }}>

        {/* ── Bell Button ── */}
        <button
          onClick={() => setOpen(o => !o)}
          title="Notifications"
          style={{
            position: 'relative', width: 38, height: 38, borderRadius: 10,
            background: open ? 'var(--accent-soft)' : 'var(--bg-elevated)',
            border: `1px solid ${open ? 'rgba(108,99,255,0.35)' : 'var(--border)'}`,
            display: 'flex', alignItems: 'center', justifyContent: 'center',
            fontSize: 16, cursor: 'pointer', transition: 'all 0.2s',
          }}
        >
          🔔
          {unread > 0 && (
            <span style={{
              position: 'absolute', top: -5, right: -5,
              background: '#ef4444', color: '#fff',
              fontSize: 10, fontWeight: 800,
              minWidth: 18, height: 18, borderRadius: '50%', padding: '0 3px',
              display: 'flex', alignItems: 'center', justifyContent: 'center',
              border: '2px solid var(--bg)',
            }}>
              {unread > 9 ? '9+' : unread}
            </span>
          )}
        </button>

        {/* ── Dropdown Panel ── */}
        {open && (
          <div style={{
            position: 'absolute', top: 48, right: 0,
            width: 390, maxHeight: 520,
            background: 'var(--bg-card)', border: '1px solid var(--border-bright)',
            borderRadius: 16, boxShadow: '0 24px 60px rgba(0,0,0,0.55)',
            zIndex: 1000, display: 'flex', flexDirection: 'column', overflow: 'hidden',
          }}>
            {/* Header */}
            <div style={{
              padding: '14px 18px', borderBottom: '1px solid var(--border)',
              display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexShrink: 0,
            }}>
              <div style={{ fontFamily: 'Syne,sans-serif', fontWeight: 800, fontSize: 15, color: 'var(--text-primary)', display: 'flex', alignItems: 'center', gap: 8 }}>
                Notifications
                {unread > 0 && (
                  <span style={{ background: '#ef4444', color: '#fff', fontSize: 10, fontWeight: 800, padding: '2px 7px', borderRadius: 100 }}>
                    {unread} new
                  </span>
                )}
              </div>
              <div style={{ display: 'flex', gap: 6 }}>
                {unread > 0 && (
                  <button onClick={markAllRead} style={{
                    fontSize: 11, fontWeight: 600, padding: '5px 10px', borderRadius: 6, cursor: 'pointer',
                    background: 'var(--accent-soft)', color: 'var(--accent)', border: '1px solid rgba(108,99,255,0.2)',
                  }}>
                    Mark all read
                  </button>
                )}
                {role === "ADMIN" && (
                  <button
                    onClick={() => { setOpen(false); setShowSendModal(true); }}
                    style={{
                      fontSize: 11, fontWeight: 600, padding: '5px 10px', borderRadius: 6, cursor: 'pointer',
                      background: 'var(--teal-soft)', color: 'var(--teal)', border: '1px solid rgba(0,212,170,0.2)',
                    }}
                  >
                    📤 Send
                  </button>
                )}
              </div>
            </div>

            {/* Notification List */}
            <div style={{ overflowY: 'auto', flex: 1 }}>
              {notifications.length === 0 ? (
                <div style={{ padding: '48px 20px', textAlign: 'center', color: 'var(--text-muted)' }}>
                  <div style={{ fontSize: 36, marginBottom: 10 }}>🔕</div>
                  <div style={{ fontSize: 14 }}>No notifications yet</div>
                </div>
              ) : (
                notifications.map(n => {
                  const cfg = typeConfig(n.type);
                  return (
                    <div
                      key={n.id}
                      onClick={() => !n.read && markOneRead(n.id)}
                      style={{
                        padding: '13px 18px', borderBottom: '1px solid var(--border)',
                        background: n.read ? 'transparent' : 'rgba(108,99,255,0.04)',
                        cursor: n.read ? 'default' : 'pointer',
                        display: 'flex', gap: 12, alignItems: 'flex-start',
                        transition: 'background 0.2s',
                      }}
                    >
                      <div style={{
                        width: 34, height: 34, borderRadius: 9, flexShrink: 0,
                        display: 'flex', alignItems: 'center', justifyContent: 'center',
                        fontSize: 15, background: cfg.bg,
                      }}>
                        {cfg.icon}
                      </div>
                      <div style={{ flex: 1, minWidth: 0 }}>
                        <div style={{ fontSize: 11, fontWeight: 700, color: cfg.color, textTransform: 'uppercase', letterSpacing: '0.05em', marginBottom: 3 }}>
                          {cfg.label}
                        </div>
                        <div style={{ fontSize: 13, color: 'var(--text-secondary)', lineHeight: 1.55 }}>
                          {n.message}
                        </div>
                        <div style={{ fontSize: 11, color: 'var(--text-muted)', marginTop: 5, display: 'flex', alignItems: 'center', gap: 8 }}>
                          {timeAgo(n.createdAt)}
                          {!n.read && (
                            <span style={{ color: 'var(--accent)', fontWeight: 700, fontSize: 10 }}>● UNREAD</span>
                          )}
                        </div>
                      </div>
                    </div>
                  );
                })
              )}
            </div>
          </div>
        )}
      </div>

      {/* Modal rendered via portal — outside navbar stacking context */}
      {showSendModal && role === "ADMIN" && (
        <SendNotificationModal onClose={() => setShowSendModal(false)} />
      )}
    </>
  );
}

export default NotificationBell;
