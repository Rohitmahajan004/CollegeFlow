// src/components/RoleRoute.jsx
// Protects routes by user roles (admin, staff, student)

import React from "react";
import { Navigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";

const RoleRoute = ({ allowedRoles = [], children }) => {
  const { user, loading } = useAuth();

  // Still loading user → show loader
  if (loading) {
    return (
      <div className="d-flex justify-content-center align-items-center min-vh-100">
        <div className="spinner-border text-primary" role="status">
          <span className="visually-hidden">Loading...</span>
        </div>
      </div>
    );
  }

  // No user → redirect to login
  if (!user) {
    return <Navigate to="/login" replace />;
  }

  // Check role (user.role must match allowedRoles)
  const role = user.role?.toLowerCase();
  const isAllowed = allowedRoles.map((r) => r.toLowerCase()).includes(role);

  if (!isAllowed) {
    return <Navigate to="/unauthorized" replace />;
  }

  return children;
};

export default RoleRoute;
