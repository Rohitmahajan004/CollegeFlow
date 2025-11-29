// src/pages/Unauthorized.jsx

import React from "react";
import { Link } from "react-router-dom";

const Unauthorized = () => {
  return (
    <div className="d-flex flex-column justify-content-center align-items-center min-vh-100 p-4">
      <h1 className="display-5 fw-bold text-danger">403 - Unauthorized</h1>
      <p className="text-muted mb-4">You do not have permission to access this page.</p>
      <Link to="/" className="btn btn-primary">Go to Dashboard</Link>
    </div>
  );
};

export default Unauthorized;
