// src/components/PrivateRoute.jsx
// Protects routes: user must be logged in

import React from "react";
import { Navigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";

const PrivateRoute = ({ children }) => {
  const { user, loading } = useAuth();

  // Still checking token -> show simple loader
  if (loading) {
    return (
      <div className="d-flex justify-content-center align-items-center min-vh-100">
        <div className="spinner-border text-primary" role="status">
          <span className="visually-hidden">Loading...</span>
        </div>
      </div>
    );
  }

  // User not logged in → redirect
  if (!user) {
    return <Navigate to="/login" replace />;
  }

  // Authenticated → show page
  return children;
};

export default PrivateRoute;
