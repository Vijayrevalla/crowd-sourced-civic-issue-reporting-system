import { BrowserRouter, Routes, Route, Navigate } from "react-router-dom";
import { useState, useEffect } from "react";
import Login from "./pages/Login";
import Register from "./pages/Register";
import UserDashboard from "./pages/UserDashboard";
import DepartmentDashboard from "./pages/DepartmentDashboard";
import AdminDashboard from "./pages/AdminDashboard";
import Profile from "./pages/Profile";
import AdminProfile from "./pages/AdminProfile";
import DepartmentProfile from "./pages/DepartmentProfile";
import Home from "./pages/Home";
import About from "./pages/About";
import Contact from "./pages/Contact";
import RaiseComplaint from "./pages/RaiseComplaint";

function App() {
  const [user, setUser] = useState(undefined);

  useEffect(() => {
    const storedUser = JSON.parse(localStorage.getItem("user") || "null");
    setUser(storedUser);
  }, []);

  if (user === undefined) {
    return (
      <div className="loading-screen">
        <div className="spinner" />
        <span style={{ color: 'var(--text-muted)', fontSize: 14 }}>Loading CivicCare...</span>
      </div>
    );
  }

  return (
    <BrowserRouter>
      <Routes>
        <Route path="/" element={<Home />} />
        <Route path="/login" element={<Login setUser={setUser} />} />
        <Route path="/register" element={<Register />} />
        <Route path="/about" element={<About />} />
        <Route path="/contact" element={<Contact />} />

        <Route path="/raise-complaint" element={<RaiseComplaint />} />
        <Route path="/profile" element={<Profile />} />
        <Route path="/admin/profile" element={<AdminProfile />} />
        <Route path="/department/profile" element={<DepartmentProfile />} />

        <Route
          path="/admin"
          element={user?.role === "ADMIN" ? <AdminDashboard /> : <Navigate to="/login" />}
        />
        <Route
          path="/user/dashboard"
          element={user?.role === "USER" ? <UserDashboard /> : <Navigate to="/login" />}
        />
        <Route
          path="/department/dashboard"
          element={user?.role === "DEPARTMENT" ? <DepartmentDashboard /> : <Navigate to="/login" />}
        />
        <Route path="*" element={<Navigate to="/" />} />
      </Routes>
    </BrowserRouter>
  );
}

export default App;
