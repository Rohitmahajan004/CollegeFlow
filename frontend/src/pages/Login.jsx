import React, { useState } from 'react';
import { useAuth } from '../context/AuthContext';
import { useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { User, Lock, ArrowRight, GraduationCap, Users } from 'lucide-react';

const Login = () => {
    const [loginType, setLoginType] = useState('staff'); // 'staff' or 'student'

    // Staff/Admin login fields
    const [username, setUsername] = useState('');
    const [password, setPassword] = useState('');

    // Student login fields
    const [enrollmentNumber, setEnrollmentNumber] = useState('');
    const [section, setSection] = useState('');

    const [error, setError] = useState('');
    const [loading, setLoading] = useState(false);

    const { login } = useAuth();
    const navigate = useNavigate();

    const handleStaffLogin = async (e) => {
        e.preventDefault();
        setError('');
        setLoading(true);
        try {
            await login(username, password);
            navigate('/');
        } catch (err) {
            setError('Invalid credentials. Please try again.');
        } finally {
            setLoading(false);
        }
    };

    const handleStudentLogin = async (e) => {
        e.preventDefault();
        setError('');
        setLoading(true);
        try {
            // Call the student login API
            const response = await fetch('http://localhost:8000/auth/student-login', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                },
                body: JSON.stringify({
                    enrollment_number: enrollmentNumber,
                    section: section
                }),
            });

            const data = await response.json();

            if (!response.ok) {
                throw new Error(data.detail || 'Login failed');
            }

            // Store token and fetch user data
            localStorage.setItem('token', data.access_token);

            // Fetch user data
            const userResponse = await fetch('http://localhost:8000/auth/me', {
                headers: {
                    'Authorization': `Bearer ${data.access_token}`
                }
            });

            const userData = await userResponse.json();

            // Reload to trigger auth context
            window.location.href = '/';
        } catch (err) {
            setError(err.message || 'Invalid credentials. Please check your Enrollment Number and Section.');
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="d-flex align-items-center justify-content-center min-vh-100 bg-light">
            <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                className="card shadow-lg border-0"
                style={{ maxWidth: '450px', width: '100%' }}
            >
                <div className="card-body p-5">
                    <div className="text-center mb-4">
                        <h1 className="h3 fw-bold text-primary">CollegeFlow</h1>
                        <p className="text-muted">Welcome back! Please login to continue.</p>
                    </div>

                    {/* Login Type Tabs */}
                    <div className="btn-group w-100 mb-4" role="group">
                        <button
                            type="button"
                            className={`btn ${loginType === 'staff' ? 'btn-primary' : 'btn-outline-primary'}`}
                            onClick={() => {
                                setLoginType('staff');
                                setError('');
                            }}
                        >
                            <Users size={16} className="me-2" />
                            Staff / Admin
                        </button>
                        <button
                            type="button"
                            className={`btn ${loginType === 'student' ? 'btn-primary' : 'btn-outline-primary'}`}
                            onClick={() => {
                                setLoginType('student');
                                setError('');
                            }}
                        >
                            <GraduationCap size={16} className="me-2" />
                            Student
                        </button>
                    </div>

                    {error && (
                        <div className="alert alert-danger py-2" role="alert">
                            {error}
                        </div>
                    )}

                    {/* Staff/Admin Login Form */}
                    {loginType === 'staff' && (
                        <form onSubmit={handleStaffLogin}>
                            <div className="mb-3">
                                <label className="form-label fw-medium">Username</label>
                                <div className="input-group">
                                    <span className="input-group-text bg-white border-end-0">
                                        <User className="text-muted" size={18} />
                                    </span>
                                    <input
                                        type="text"
                                        className="form-control border-start-0 ps-0"
                                        value={username}
                                        onChange={(e) => setUsername(e.target.value)}
                                        placeholder="Enter your username"
                                        required
                                        disabled={loading}
                                    />
                                </div>
                            </div>

                            <div className="mb-4">
                                <label className="form-label fw-medium">Password</label>
                                <div className="input-group">
                                    <span className="input-group-text bg-white border-end-0">
                                        <Lock className="text-muted" size={18} />
                                    </span>
                                    <input
                                        type="password"
                                        className="form-control border-start-0 ps-0"
                                        value={password}
                                        onChange={(e) => setPassword(e.target.value)}
                                        placeholder="Enter your password"
                                        required
                                        disabled={loading}
                                    />
                                </div>
                            </div>

                            <button
                                type="submit"
                                className="btn btn-primary w-100 py-2 d-flex align-items-center justify-content-center gap-2"
                                disabled={loading}
                            >
                                {loading ? (
                                    <>
                                        <span className="spinner-border spinner-border-sm" role="status" aria-hidden="true"></span>
                                        Signing In...
                                    </>
                                ) : (
                                    <>
                                        Sign In
                                        <ArrowRight size={18} />
                                    </>
                                )}
                            </button>
                        </form>
                    )}

                    {/* Student Login Form */}
                    {loginType === 'student' && (
                        <form onSubmit={handleStudentLogin}>
                            <div className="mb-3">
                                <label className="form-label fw-medium">Enrollment Number</label>
                                <div className="input-group">
                                    <span className="input-group-text bg-white border-end-0">
                                        <User className="text-muted" size={18} />
                                    </span>
                                    <input
                                        type="text"
                                        className="form-control border-start-0 ps-0"
                                        value={enrollmentNumber}
                                        onChange={(e) => setEnrollmentNumber(e.target.value)}
                                        placeholder="Enter your Enrollment Number"
                                        required
                                        disabled={loading}
                                    />
                                </div>
                                <small className="text-muted">Your unique enrollment number (e.g., 01, 02, etc.)</small>
                            </div>

                            <div className="mb-4">
                                <label className="form-label fw-medium">Section</label>
                                <div className="input-group">
                                    <span className="input-group-text bg-white border-end-0">
                                        <GraduationCap className="text-muted" size={18} />
                                    </span>
                                    <input
                                        type="text"
                                        className="form-control border-start-0 ps-0"
                                        value={section}
                                        onChange={(e) => setSection(e.target.value.toUpperCase())}
                                        placeholder="Enter your Section (e.g., MCA, BCA)"
                                        required
                                        disabled={loading}
                                    />
                                </div>
                                <small className="text-muted">Your class section</small>
                            </div>

                            <button
                                type="submit"
                                className="btn btn-primary w-100 py-2 d-flex align-items-center justify-content-center gap-2"
                                disabled={loading}
                            >
                                {loading ? (
                                    <>
                                        <span className="spinner-border spinner-border-sm" role="status" aria-hidden="true"></span>
                                        Signing In...
                                    </>
                                ) : (
                                    <>
                                        Sign In
                                        <ArrowRight size={18} />
                                    </>
                                )}
                            </button>
                        </form>
                    )}
                </div>
            </motion.div>
        </div>
    );
};

export default Login;
