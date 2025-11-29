import React, { useState } from 'react';
import { useAuth } from '../context/AuthContext';
import { useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { User, Lock, ArrowRight } from 'lucide-react';

const Login = () => {
    const [username, setUsername] = useState('');
    const [password, setPassword] = useState('');
    const [error, setError] = useState('');
    const { login } = useAuth();
    const navigate = useNavigate();

    const handleSubmit = async (e) => {
        e.preventDefault();
        setError('');
        try {
            await login(username, password);
            navigate('/');
        } catch (err) {
            setError('Invalid credentials. Please try again.');
        }
    };

    return (
        <div className="d-flex align-items-center justify-content-center min-vh-100 bg-light">
            <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                className="card shadow-lg border-0"
                style={{ maxWidth: '400px', width: '100%' }}
            >
                <div className="card-body p-5">
                    <div className="text-center mb-4">
                        <h1 className="h3 fw-bold text-primary">CollegeFlow</h1>
                        <p className="text-muted">Welcome back! Please login to continue.</p>
                    </div>

                    {error && (
                        <div className="alert alert-danger py-2" role="alert">
                            {error}
                        </div>
                    )}

                    <form onSubmit={handleSubmit}>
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
                                />
                            </div>
                        </div>

                        <button
                            type="submit"
                            className="btn btn-primary w-100 py-2 d-flex align-items-center justify-content-center gap-2"
                        >
                            Sign In
                            <ArrowRight size={18} />
                        </button>
                    </form>
                </div>
            </motion.div>
        </div>
    );
};

export default Login;
