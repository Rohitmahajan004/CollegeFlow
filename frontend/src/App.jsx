// src/App.jsx
// Full routing setup with Tasks support for Staff + Students

import React from "react";
import { BrowserRouter as Router, Routes, Route, Navigate } from "react-router-dom";

import { AuthProvider } from "./context/AuthContext";
import PrivateRoute from "./components/PrivateRoute";
import RoleRoute from "./components/RoleRoute";

import Layout from "./components/Layout";
import Login from "./pages/Login";
import Unauthorized from "./pages/Unauthorized";

import Dashboard from "./pages/Dashboard";
import Departments from "./pages/Departments";
import Students from "./pages/Students";
import Staff from "./pages/Staff";
import Announcements from "./pages/Announcements";
import Letters from "./pages/Letters";

// New Task Pages
import Tasks from "./pages/Tasks";               // Staff full CRUD
import StudentTasks from "./pages/StudentTasks"; // Student-only view

function App() {
  return (
    <AuthProvider>
      <Router>
        <Routes>

          {/* Public */}
          <Route path="/login" element={<Login />} />
          <Route path="/unauthorized" element={<Unauthorized />} />

          {/* Protected */}
          <Route
            path="/"
            element={
              <PrivateRoute>
                <Layout />
              </PrivateRoute>
            }
          >

            {/* Dashboard (all roles) */}
            <Route index element={<Dashboard />} />

            {/* Admin + Staff */}
            <Route
              path="departments"
              element={
                <RoleRoute allowedRoles={["admin", "staff"]}>
                  <Departments />
                </RoleRoute>
              }
            />

            <Route
              path="students"
              element={
                <RoleRoute allowedRoles={["admin", "staff"]}>
                  <Students />
                </RoleRoute>
              }
            />

            {/* Admin-only */}
            <Route
              path="staff"
              element={
                <RoleRoute allowedRoles={["admin"]}>
                  <Staff />
                </RoleRoute>
              }
            />

            {/* Admin + Staff */}
            <Route
              path="letters"
              element={
                <RoleRoute allowedRoles={["admin", "staff"]}>
                  <Letters />
                </RoleRoute>
              }
            />

            {/* All roles */}
            <Route
              path="announcements"
              element={
                <RoleRoute allowedRoles={["admin", "staff", "student"]}>
                  <Announcements />
                </RoleRoute>
              }
            />

            {/* ********** TASK ROUTES ********** */}

            {/* STAFF ONLY → Full CRUD tasks */}
            <Route
              path="tasks"
              element={
                <RoleRoute allowedRoles={["staff"]}>
                  <Tasks />
                </RoleRoute>
              }
            />

            {/* STUDENT ONLY → Student tasks */}
            <Route
              path="my-tasks"
              element={
                <RoleRoute allowedRoles={["student"]}>
                  <StudentTasks />
                </RoleRoute>
              }
            />
          </Route>

          {/* Fallback */}
          <Route path="*" element={<Navigate to="/" />} />
        </Routes>
      </Router>
    </AuthProvider>
  );
}

export default App;
