import React, { useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import { Building2, Users, FileText, Bell, Calendar, PieChart as PieIcon, BarChart as BarIcon, Activity } from 'lucide-react';
import { Link } from 'react-router-dom';
import {
    announcementService,
    departmentService,
    studentService,
    staffService,
    letterService
} from '../services/api';
import { useAuth } from '../context/AuthContext';
import {
    BarChart,
    Bar,
    XAxis,
    YAxis,
    CartesianGrid,
    Tooltip,
    Legend,
    ResponsiveContainer,
    PieChart,
    Pie,
    Cell,
    LineChart,
    Line
} from 'recharts';

const StatCard = ({ icon: Icon, label, value, colorClass, to }) => (
    <Link to={to} className="text-decoration-none">
        <motion.div
            whileHover={{ y: -5 }}
            className="card h-100 border-0 shadow-sm"
        >
            <div className="card-body">
                <div className="d-flex align-items-start justify-content-between">
                    <div>
                        <p className="text-muted small fw-medium mb-1">{label}</p>
                        <h3 className="fw-bold mb-0 text-dark">{value}</h3>
                    </div>
                    <div className={`p-3 rounded-3 ${colorClass} text-white`}>
                        <Icon size={24} />
                    </div>
                </div>
            </div>
        </motion.div>
    </Link>
);

const Dashboard = () => {
    const { user } = useAuth();
    const [loading, setLoading] = useState(true);

    // Data states
    const [announcements, setAnnouncements] = useState([]);
    const [departments, setDepartments] = useState([]);
    const [students, setStudents] = useState([]);
    const [staff, setStaff] = useState([]);
    const [letters, setLetters] = useState([]);

    const isAdmin = user?.role === 'admin';
    const isStaff = user?.role === 'staff';

    useEffect(() => {
        loadData();
    }, [user]);

    const loadData = async () => {
        setLoading(true);
        try {
            // Always fetch announcements as they are for everyone
            const announcementsData = await announcementService.getAll();
            setAnnouncements(announcementsData);

            if (isAdmin) {
                // Fetch all data for admin analytics
                const [deptData, studentData, staffData, letterData] = await Promise.all([
                    departmentService.getAll(),
                    studentService.getAll(),
                    staffService.getAll(),
                    letterService.getAll()
                ]);
                setDepartments(deptData);
                setStudents(studentData);
                setStaff(staffData);
                setLetters(letterData);
            }
        } catch (error) {
            console.error("Failed to load dashboard data", error);
        } finally {
            setLoading(false);
        }
    };

    // Analytics Calculations
    const getDepartmentStats = () => {
        if (!departments.length) return [];
        return departments.map(dept => {
            const studentCount = students.filter(s => s.department_id === dept.id).length;
            const staffCount = staff.filter(s => s.department_id === dept.id).length;
            return {
                name: dept.name,
                Students: studentCount,
                Staff: staffCount
            };
        });
    };

    const getEntityDistribution = () => [
        { name: 'Students', value: students.length, color: '#198754' }, // success
        { name: 'Staff', value: staff.length, color: '#0dcaf0' },    // info
        { name: 'Departments', value: departments.length, color: '#0d6efd' }, // primary
    ];

    const COLORS = ['#0088FE', '#00C49F', '#FFBB28', '#FF8042'];

    if (loading) {
        return <div className="d-flex justify-content-center align-items-center min-vh-100">
            <div className="spinner-border text-primary" role="status">
                <span className="visually-hidden">Loading...</span>
            </div>
        </div>;
    }

    // --- ADMIN DASHBOARD VIEW ---
    if (isAdmin) {
        const deptStats = getDepartmentStats();
        const entityDist = getEntityDistribution();

        return (
            <div className="py-4">
                <div className="mb-4 d-flex justify-content-between align-items-center">
                    <div>
                        <h1 className="h2 fw-bold text-dark">Analytics Dashboard</h1>
                        <p className="text-muted mb-0">Real-time overview of campus metrics</p>
                    </div>
                    <div className="d-flex gap-2">
                        <button className="btn btn-outline-primary d-flex align-items-center gap-2" onClick={loadData}>
                            <Activity size={18} /> Refresh Data
                        </button>
                    </div>
                </div>

                {/* Summary Cards Row */}
                <div className="row g-4 mb-4">
                    <div className="col-12 col-sm-6 col-xl-3">
                        <StatCard icon={Building2} label="Total Departments" value={departments.length} colorClass="bg-primary" to="/departments" />
                    </div>
                    <div className="col-12 col-sm-6 col-xl-3">
                        <StatCard icon={Users} label="Total Students" value={students.length} colorClass="bg-success" to="/students" />
                    </div>
                    <div className="col-12 col-sm-6 col-xl-3">
                        <StatCard icon={Users} label="Total Staff" value={staff.length} colorClass="bg-info" to="/staff" />
                    </div>
                    <div className="col-12 col-sm-6 col-xl-3">
                        <StatCard icon={FileText} label="Total Letters" value={letters.length} colorClass="bg-danger" to="/letters" />
                    </div>
                </div>

                {/* Charts Row 1 */}
                <div className="row g-4 mb-4">
                    {/* Department Composition Bar Chart */}
                    <div className="col-12 col-lg-8">
                        <div className="card h-100 border-0 shadow-sm">
                            <div className="card-header bg-white border-bottom-0 pt-4 px-4">
                                <h5 className="fw-bold mb-0 d-flex align-items-center gap-2">
                                    <BarIcon size={20} className="text-primary" />
                                    Department Composition
                                </h5>
                            </div>
                            <div className="card-body" style={{ height: '350px' }}>
                                <ResponsiveContainer width="100%" height="100%">
                                    <BarChart data={deptStats} margin={{ top: 20, right: 30, left: 20, bottom: 5 }}>
                                        <CartesianGrid strokeDasharray="3 3" vertical={false} />
                                        <XAxis dataKey="name" />
                                        <YAxis />
                                        <Tooltip
                                            contentStyle={{ borderRadius: '8px', border: 'none', boxShadow: '0 4px 12px rgba(0,0,0,0.1)' }}
                                            cursor={{ fill: 'rgba(0,0,0,0.05)' }}
                                        />
                                        <Legend />
                                        <Bar dataKey="Students" fill="#198754" radius={[4, 4, 0, 0]} />
                                        <Bar dataKey="Staff" fill="#0dcaf0" radius={[4, 4, 0, 0]} />
                                    </BarChart>
                                </ResponsiveContainer>
                            </div>
                        </div>
                    </div>

                    {/* Entity Distribution Pie Chart */}
                    <div className="col-12 col-lg-4">
                        <div className="card h-100 border-0 shadow-sm">
                            <div className="card-header bg-white border-bottom-0 pt-4 px-4">
                                <h5 className="fw-bold mb-0 d-flex align-items-center gap-2">
                                    <PieIcon size={20} className="text-warning" />
                                    Distribution
                                </h5>
                            </div>
                            <div className="card-body" style={{ height: '350px' }}>
                                <ResponsiveContainer width="100%" height="100%">
                                    <PieChart>
                                        <Pie
                                            data={entityDist}
                                            cx="50%"
                                            cy="50%"
                                            innerRadius={60}
                                            outerRadius={100}
                                            paddingAngle={5}
                                            dataKey="value"
                                        >
                                            {entityDist.map((entry, index) => (
                                                <Cell key={`cell-${index}`} fill={entry.color} />
                                            ))}
                                        </Pie>
                                        <Tooltip />
                                        <Legend verticalAlign="bottom" height={36} />
                                    </PieChart>
                                </ResponsiveContainer>
                            </div>
                        </div>
                    </div>
                </div>

                {/* Recent Announcements (Full Width) */}
                <div className="row g-4">
                    <div className="col-12">
                        <div className="card border-0 shadow-sm">
                            <div className="card-header bg-white border-bottom-0 pt-4 px-4 d-flex justify-content-between align-items-center">
                                <h5 className="fw-bold mb-0 d-flex align-items-center gap-2">
                                    <Bell size={20} className="text-warning" />
                                    Recent Announcements
                                </h5>
                                <Link to="/announcements" className="btn btn-sm btn-light">View All</Link>
                            </div>
                            <div className="card-body">
                                {announcements.length > 0 ? (
                                    <div className="table-responsive">
                                        <table className="table table-hover align-middle">
                                            <thead className="bg-light">
                                                <tr>
                                                    <th>Title</th>
                                                    <th>Message</th>
                                                    <th>Date</th>
                                                </tr>
                                            </thead>
                                            <tbody>
                                                {announcements.slice(0, 5).map(ann => (
                                                    <tr key={ann.id}>
                                                        <td className="fw-medium">{ann.title}</td>
                                                        <td className="text-muted text-truncate" style={{ maxWidth: '300px' }}>{ann.message}</td>
                                                        <td className="text-muted small">
                                                            {new Date(ann.created_at).toLocaleDateString()}
                                                        </td>
                                                    </tr>
                                                ))}
                                            </tbody>
                                        </table>
                                    </div>
                                ) : (
                                    <p className="text-muted text-center py-4">No announcements found.</p>
                                )}
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        );
    }

    // --- NON-ADMIN VIEW (Original Dashboard) ---
    return (
        <div className="py-4">
            <div className="mb-4">
                <h1 className="h2 fw-bold text-dark">Dashboard</h1>
                <p className="text-muted">Overview of your campus activities</p>
            </div>

            <div className="row g-4 mb-4">
                {(isStaff) && (
                    <div className="col-12 col-md-6 col-lg-3">
                        <StatCard
                            icon={Building2}
                            label="Departments"
                            value="View All"
                            colorClass="bg-primary"
                            to="/departments"
                        />
                    </div>
                )}
                {(isStaff) && (
                    <div className="col-12 col-md-6 col-lg-3">
                        <StatCard
                            icon={Users}
                            label="Students"
                            value="View All"
                            colorClass="bg-success"
                            to="/students"
                        />
                    </div>
                )}
                <div className="col-12 col-md-6 col-lg-3">
                    <StatCard
                        icon={Bell}
                        label="Announcements"
                        value={announcements.length}
                        colorClass="bg-warning"
                        to="/announcements"
                    />
                </div>
            </div>

            <div className="row g-4">
                <div className="col-12">
                    <div className="card h-100">
                        <div className="card-header bg-white border-bottom-0 pt-4 px-4">
                            <h2 className="h5 fw-bold mb-0">Recent Activities</h2>
                        </div>
                        <div className="card-body px-0">
                            {announcements.length > 0 ? (
                                <div className="list-group list-group-flush">
                                    {announcements.slice(0, 5).map((announcement) => (
                                        <div key={announcement.id} className="list-group-item px-4 py-3 border-0">
                                            <div className="d-flex align-items-start gap-3">
                                                <div className="bg-light rounded p-2 text-primary">
                                                    <Bell size={18} />
                                                </div>
                                                <div className="flex-grow-1">
                                                    <h6 className="mb-1 fw-semibold">{announcement.title}</h6>
                                                    <p className="mb-1 text-muted small text-truncate" style={{ maxWidth: '300px' }}>
                                                        {announcement.message}
                                                    </p>
                                                    <div className="d-flex align-items-center gap-2 text-muted small">
                                                        <Calendar size={12} />
                                                        <span>{new Date(announcement.created_at).toLocaleDateString()}</span>
                                                    </div>
                                                </div>
                                            </div>
                                        </div>
                                    ))}
                                </div>
                            ) : (
                                <div className="text-center py-5 text-muted">
                                    <p className="mb-0">No recent activities to show.</p>
                                </div>
                            )}
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default Dashboard;
