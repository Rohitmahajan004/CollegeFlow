import React, { useState } from "react";
import { Outlet, Link, useLocation, useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";

import {
  LayoutDashboard,
  Building2,
  Users,
  LogOut,
  Menu,
  GraduationCap,
  Bell,
  FileText,
  ClipboardList,
} from "lucide-react";

const SidebarItem = ({ icon: Icon, label, to, active }) => (
  <Link to={to} className={`nav-link ${active ? "active" : ""}`}>
    <Icon size={20} />
    <span>{label}</span>
  </Link>
);

const Layout = () => {
  const { user, logout } = useAuth();
  const location = useLocation();
  const navigate = useNavigate();
  const [sidebarOpen, setSidebarOpen] = useState(false);

  const toggleSidebar = () => setSidebarOpen(!sidebarOpen);

  const handleLogout = () => {
    logout();
    navigate("/login");
  };

  return (
    <div className="d-flex min-vh-100 bg-light">
      {/* Desktop Sidebar */}
      <aside
        className="bg-white border-end d-none d-md-flex flex-column"
        style={{
          width: "30%",
          minWidth: "250px",
          maxWidth: "350px",
          height: "100vh",
          position: "sticky",
          top: 0,
          zIndex: 1000,
          overflowY: "auto",
        }}
      >
        <div className="p-4 border-bottom">
          <div className="d-flex align-items-center gap-2 text-primary fw-bold fs-4">
            <GraduationCap size={32} />
            <span>CollegeFlow</span>
          </div>
        </div>

        <nav className="flex-grow-1 p-3">
          <div className="nav flex-column gap-1">
            {/* Dashboard */}
            <SidebarItem
              icon={LayoutDashboard}
              label="Dashboard"
              to="/"
              active={location.pathname === "/"}
            />

            {/* Departments — admin + staff */}
            {(user?.role === "admin" || user?.role === "staff") && (
              <SidebarItem
                icon={Building2}
                label="Departments"
                to="/departments"
                active={location.pathname.startsWith("/departments")}
              />
            )}

            {/* Students — admin + staff */}
            {(user?.role === "admin" || user?.role === "staff") && (
              <SidebarItem
                icon={Users}
                label="Students"
                to="/students"
                active={location.pathname.startsWith("/students")}
              />
            )}

            {/* Staff — ONLY admin */}
            {user?.role === "admin" && (
              <SidebarItem
                icon={Users}
                label="Staff"
                to="/staff"
                active={location.pathname.startsWith("/staff")}
              />
            )}

            {/* Letters — admin + staff */}
            {(user?.role === "admin" || user?.role === "staff") && (
              <SidebarItem
                icon={FileText}
                label="Letters"
                to="/letters"
                active={location.pathname.startsWith("/letters")}
              />
            )}

            {/* Announcements — all roles */}
            <SidebarItem
              icon={Bell}
              label="Announcements"
              to="/announcements"
              active={location.pathname.startsWith("/announcements")}
            />

            {/* Tasks — STAFF ONLY */}
            {user?.role === "staff" && (
              <SidebarItem
                icon={ClipboardList}
                label="Tasks"
                to="/tasks"
                active={location.pathname.startsWith("/tasks")}
              />
            )}

            {/* My Tasks — STUDENT ONLY */}
            {user?.role === "student" && (
              <SidebarItem
                icon={ClipboardList}
                label="My Tasks"
                to="/my-tasks"
                active={location.pathname.startsWith("/my-tasks")}
              />
            )}
          </div>
        </nav>

        {/* Footer */}
        <div className="p-3 border-top">
          <div className="d-flex align-items-center gap-3 px-3 py-2 mb-2">
            <div className="avatar-placeholder bg-primary bg-opacity-10 text-primary">
              {user?.username?.[0]?.toUpperCase()}
            </div>
            <div className="flex-grow-1 overflow-hidden">
              <p className="mb-0 fw-medium text-truncate">{user?.username}</p>
              <p className="mb-0 small text-muted text-capitalize text-truncate">
                {user?.role}
              </p>
            </div>
          </div>

          <button
            onClick={handleLogout}
            className="btn btn-outline-danger w-100 d-flex align-items-center justify-content-center gap-2 btn-sm"
          >
            <LogOut size={16} /> Sign Out
          </button>
        </div>
      </aside>

      {/* Mobile Header */}
      <div className="d-md-none fixed-top bg-white border-bottom p-3 d-flex align-items-center justify-content-between">
        <div className="d-flex align-items-center gap-2 text-primary fw-bold">
          <GraduationCap size={24} />
          <span>CollegeFlow</span>
        </div>
        <button className="btn btn-link p-0 text-dark" onClick={toggleSidebar}>
          <Menu size={24} />
        </button>
      </div>

      {/* Mobile Sidebar */}
      {sidebarOpen && (
        <div
          className="position-fixed top-0 start-0 w-100 h-100 bg-dark bg-opacity-50 z-3 d-md-none"
          onClick={toggleSidebar}
        >
          <div
            className="bg-white h-100 w-75 p-3"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="d-flex align-items-center justify-content-between mb-4">
              <div className="d-flex align-items-center gap-2 text-primary fw-bold">
                <GraduationCap size={24} />
                <span>CollegeFlow</span>
              </div>
              <button className="btn-close" onClick={toggleSidebar}></button>
            </div>

            <nav className="nav flex-column gap-2">

              <SidebarItem
                icon={LayoutDashboard}
                label="Dashboard"
                to="/"
                active={location.pathname === "/"}
              />

              {(user?.role === "admin" || user?.role === "staff") && (
                <SidebarItem
                  icon={Building2}
                  label="Departments"
                  to="/departments"
                  active={location.pathname.startsWith("/departments")}
                />
              )}

              {(user?.role === "admin" || user?.role === "staff") && (
                <SidebarItem
                  icon={Users}
                  label="Students"
                  to="/students"
                  active={location.pathname.startsWith("/students")}
                />
              )}

              {user?.role === "admin" && (
                <SidebarItem
                  icon={Users}
                  label="Staff"
                  to="/staff"
                  active={location.pathname.startsWith("/staff")}
                />
              )}

              {(user?.role === "admin" || user?.role === "staff") && (
                <SidebarItem
                  icon={FileText}
                  label="Letters"
                  to="/letters"
                  active={location.pathname.startsWith("/letters")}
                />
              )}

              <SidebarItem
                icon={Bell}
                label="Announcements"
                to="/announcements"
                active={location.pathname.startsWith("/announcements")}
              />

              {user?.role === "staff" && (
                <SidebarItem
                  icon={ClipboardList}
                  label="Tasks"
                  to="/tasks"
                  active={location.pathname.startsWith("/tasks")}
                />
              )}

              {user?.role === "student" && (
                <SidebarItem
                  icon={ClipboardList}
                  label="My Tasks"
                  to="/my-tasks"
                  active={location.pathname.startsWith("/my-tasks")}
                />
              )}
            </nav>

            <div className="mt-auto pt-4 border-top">
              <button
                onClick={handleLogout}
                className="btn btn-outline-danger w-100 d-flex align-items-center justify-content-center gap-2"
              >
                <LogOut size={16} /> Sign Out
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Main Content */}
      <main className="flex-grow-1 p-4">
        <div className="d-md-none" style={{ height: "60px" }}></div>
        <div className="container-fluid">
          <Outlet />
        </div>
      </main>
    </div>
  );
};

export default Layout;
