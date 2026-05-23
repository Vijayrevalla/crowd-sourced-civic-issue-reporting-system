import { useState } from "react";
import API from "../services/api";
import DashboardNavbar from "../components/DashboardNavbar";
import Footer from "../components/Footer";
import { useNavigate } from "react-router-dom";

const RaiseComplaint = () => {
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [latitude, setLatitude] = useState("");
  const [longitude, setLongitude] = useState("");
  const [image, setImage] = useState(null);
  const [fileName, setFileName] = useState("");
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();

  const storedUser = JSON.parse(localStorage.getItem("user") || "{}");
  const userId = storedUser?.id;

  const handleGeolocate = () => {
    if (!navigator.geolocation) { alert("Geolocation not supported"); return; }
    navigator.geolocation.getCurrentPosition(pos => {
      setLatitude(pos.coords.latitude.toFixed(6));
      setLongitude(pos.coords.longitude.toFixed(6));
    });
  };

  const handleFileChange = (e) => {
    const file = e.target.files[0];
    if (file) { setImage(file); setFileName(file.name); }
  };

  const handleSubmit = async () => {
    if (!title || !description || !latitude || !longitude) {
      alert("Please fill in all required fields"); return;
    }
    setLoading(true);
    const formData = new FormData();
    formData.append("title", title);
    formData.append("description", description);
    formData.append("latitude", latitude);
    formData.append("longitude", longitude);
    formData.append("userId", userId);
    if (image) formData.append("image", image);

    try {
      await API.post("/complaints/submit", formData);
      alert("Complaint submitted successfully!");
      navigate("/user/dashboard");
    } catch (e) {
      console.error(e);
      alert("Error submitting complaint");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="page-wrapper">
      <DashboardNavbar />

      <div className="main-content">
        <div className="raise-complaint-page">
          <div className="page-header">
            <h1>Raise a Complaint</h1>
            <p>Describe your civic issue and we'll route it to the right department automatically</p>
          </div>

          <div className="card">
            <div style={{ marginBottom: 28 }}>
              <div style={{
                display: 'inline-flex', alignItems: 'center', gap: 8,
                background: 'var(--teal-soft)', border: '1px solid rgba(0,212,170,0.2)',
                borderRadius: 8, padding: '8px 14px', fontSize: 13,
                color: 'var(--teal)', fontWeight: 500
              }}>
                🤖 AI will auto-assign department & priority based on your description
              </div>
            </div>

            <div className="input-group">
              <label className="input-label">Complaint Title *</label>
              <input
                placeholder="e.g. Broken streetlight on Main Street"
                value={title}
                onChange={e => setTitle(e.target.value)}
              />
            </div>

            <div className="input-group">
              <label className="input-label">Description *</label>
              <textarea
                placeholder="Describe the issue in detail. Mention if it involves water, electricity, road, garbage, etc. — this helps with auto-classification."
                value={description}
                onChange={e => setDescription(e.target.value)}
                style={{ minHeight: 130 }}
              />
            </div>

            <div className="divider" />

            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 12 }}>
              <label className="input-label" style={{ marginBottom: 0 }}>Location Coordinates *</label>
              <button
                className="btn-ghost"
                style={{ padding: '7px 14px', fontSize: 13 }}
                onClick={handleGeolocate}
              >
                📍 Use My Location
              </button>
            </div>

            <div className="location-grid">
              <div className="input-group" style={{ marginBottom: 0 }}>
                <label className="input-label">Latitude</label>
                <input
                  type="number"
                  placeholder="e.g. 18.5204"
                  value={latitude}
                  onChange={e => setLatitude(e.target.value)}
                />
              </div>
              <div className="input-group" style={{ marginBottom: 0 }}>
                <label className="input-label">Longitude</label>
                <input
                  type="number"
                  placeholder="e.g. 73.8567"
                  value={longitude}
                  onChange={e => setLongitude(e.target.value)}
                />
              </div>
            </div>

            <div className="divider" />

            <div className="input-group">
              <label className="input-label">Attach Photo (optional)</label>
              <label className="file-upload-area" htmlFor="file-upload" style={{ cursor: 'pointer' }}>
                <div className="file-upload-icon">{fileName ? '✅' : '📸'}</div>
                <div className="file-upload-text">
                  {fileName
                    ? <><strong style={{ color: 'var(--text-primary)' }}>{fileName}</strong><br /><span style={{ fontSize: 12 }}>Click to change</span></>
                    : <><span>Click to upload</span> or drag and drop<br /><span style={{ fontSize: 12 }}>PNG, JPG up to 5MB</span></>
                  }
                </div>
                <input
                  id="file-upload"
                  type="file"
                  accept="image/*"
                  style={{ display: 'none' }}
                  onChange={handleFileChange}
                />
              </label>
            </div>

            <div style={{ display: 'flex', gap: 12, marginTop: 8 }}>
              <button
                className="btn-primary"
                style={{ flex: 1, justifyContent: 'center', padding: '13px' }}
                onClick={handleSubmit}
                disabled={loading}
              >
                {loading ? "Submitting..." : "Submit Complaint →"}
              </button>
              <button
                className="btn-ghost"
                style={{ padding: '13px 20px' }}
                onClick={() => navigate("/user/dashboard")}
              >
                Cancel
              </button>
            </div>
          </div>
        </div>
      </div>

      <Footer />
    </div>
  );
};

export default RaiseComplaint;
