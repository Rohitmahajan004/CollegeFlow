import React, { useEffect, useState } from 'react';
import { departmentService } from '../services/api';
import { Plus, Search, Building } from 'lucide-react';

const Departments = () => {
    const [departments, setDepartments] = useState([]);
    const [loading, setLoading] = useState(true);
    const [searchTerm, setSearchTerm] = useState('');

    // Modal & Form State
    const [showModal, setShowModal] = useState(false);
    const [formData, setFormData] = useState({
        name: '',
        head_id: ''
    });
    const [editingId, setEditingId] = useState(null);
    const [submitting, setSubmitting] = useState(false);

    useEffect(() => {
        loadDepartments();
    }, []);

    const loadDepartments = async () => {
        try {
            const data = await departmentService.getAll();
            setDepartments(data);
        } catch (error) {
            console.error("Failed to load departments", error);
        } finally {
            setLoading(false);
        }
    };

    const handleInputChange = (e) => {
        const { name, value } = e.target;
        setFormData(prev => ({
            ...prev,
            [name]: value
        }));
    };

    const handleEdit = (dept) => {
        setEditingId(dept.id);
        setFormData({
            name: dept.name,
            head_id: dept.head_id || ''
        });
        setShowModal(true);
    };

    const handleCloseModal = () => {
        setShowModal(false);
        setEditingId(null);
        setFormData({ name: '', head_id: '' });
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        setSubmitting(true);
        try {
            // Prepare payload - convert head_id to int or null
            const payload = {
                name: formData.name,
                head_id: formData.head_id ? parseInt(formData.head_id) : null
            };

            if (editingId) {
                await departmentService.update(editingId, payload);
            } else {
                await departmentService.create(payload);
            }

            // Reset and reload
            handleCloseModal();
            loadDepartments();
        } catch (error) {
            console.error("Failed to save department", error);
            const errorMessage = error.response?.data?.detail || "Failed to save department. Please try again.";
            alert(errorMessage);
        } finally {
            setSubmitting(false);
        }
    };

    const handleDelete = async (id) => {
        if (window.confirm("Are you sure you want to delete this department?")) {
            try {
                await departmentService.delete(id);
                loadDepartments();
            } catch (error) {
                console.error("Failed to delete department", error);
                const errorMessage = error.response?.data?.detail || "Failed to delete department. Please try again.";
                alert(errorMessage);
            }
        }
    };

    const filteredDepartments = departments.filter(dept =>
        dept.name.toLowerCase().includes(searchTerm.toLowerCase())
    );

    return (
        <div className="py-4">
            <div className="d-flex flex-column flex-sm-row align-items-sm-center justify-content-between gap-3 mb-4">
                <div>
                    <h1 className="h2 fw-bold text-dark">Departments</h1>
                    <p className="text-muted mb-0">Manage academic departments</p>
                </div>
                <button
                    className="btn btn-primary d-flex align-items-center gap-2"
                    onClick={() => setShowModal(true)}
                >
                    <Plus size={18} />
                    Add Department
                </button>
            </div>

            <div className="card">
                <div className="card-header bg-white border-bottom-0 pt-4 pb-0 px-4">
                    <div className="input-group" style={{ maxWidth: '400px' }}>
                        <span className="input-group-text bg-light border-end-0">
                            <Search className="text-muted" size={18} />
                        </span>
                        <input
                            type="text"
                            className="form-control bg-light border-start-0 ps-0"
                            placeholder="Search departments..."
                            value={searchTerm}
                            onChange={(e) => setSearchTerm(e.target.value)}
                        />
                    </div>
                </div>

                <div className="card-body p-0">
                    {loading ? (
                        <div className="text-center py-5 text-muted">Loading...</div>
                    ) : (
                        <div className="table-responsive">
                            <table className="table table-hover align-middle mb-0">
                                <thead className="bg-light">
                                    <tr>
                                        <th className="px-4 py-3">ID</th>
                                        <th className="px-4 py-3">Name</th>
                                        <th className="px-4 py-3">Head ID</th>
                                        <th className="px-4 py-3 text-end">Actions</th>
                                    </tr>
                                </thead>
                                <tbody>
                                    {filteredDepartments.length > 0 ? (
                                        filteredDepartments.map((dept) => (
                                            <tr key={dept.id}>
                                                <td className="px-4 text-muted">#{dept.id}</td>
                                                <td className="px-4">
                                                    <div className="d-flex align-items-center gap-3">
                                                        <div className="bg-primary bg-opacity-10 text-primary rounded p-2 d-flex align-items-center justify-content-center" style={{ width: '32px', height: '32px' }}>
                                                            <Building size={16} />
                                                        </div>
                                                        <span className="fw-medium">{dept.name}</span>
                                                    </div>
                                                </td>
                                                <td className="px-4 text-muted">{dept.head_id || 'N/A'}</td>
                                                <td className="px-4 text-end">
                                                    <button
                                                        className="btn btn-sm btn-link text-decoration-none fw-medium me-2"
                                                        onClick={() => handleEdit(dept)}
                                                    >
                                                        Edit
                                                    </button>
                                                    <button
                                                        className="btn btn-sm btn-link text-danger text-decoration-none fw-medium"
                                                        onClick={() => handleDelete(dept.id)}
                                                    >
                                                        Delete
                                                    </button>
                                                </td>
                                            </tr>
                                        ))
                                    ) : (
                                        <tr>
                                            <td colSpan="4" className="text-center py-5 text-muted">
                                                No departments found.
                                            </td>
                                        </tr>
                                    )}
                                </tbody>
                            </table>
                        </div>
                    )}
                </div>
            </div>

            {/* Add/Edit Department Modal */}
            {showModal && (
                <>
                    <div className="modal fade show d-block" style={{ backgroundColor: 'rgba(0,0,0,0.5)' }} tabIndex="-1">
                        <div className="modal-dialog modal-dialog-centered">
                            <div className="modal-content">
                                <div className="modal-header">
                                    <h5 className="modal-title">{editingId ? 'Edit Department' : 'Add New Department'}</h5>
                                    <button type="button" className="btn-close" onClick={handleCloseModal}></button>
                                </div>
                                <form onSubmit={handleSubmit}>
                                    <div className="modal-body">
                                        <div className="mb-3">
                                            <label className="form-label">Department Name</label>
                                            <input
                                                type="text"
                                                className="form-control"
                                                name="name"
                                                value={formData.name}
                                                onChange={handleInputChange}
                                                required
                                                placeholder="e.g. Computer Science"
                                            />
                                        </div>
                                        <div className="mb-3">
                                            <label className="form-label">Head of Department ID (Optional)</label>
                                            <input
                                                type="number"
                                                className="form-control"
                                                name="head_id"
                                                value={formData.head_id}
                                                onChange={handleInputChange}
                                                placeholder="User ID of HOD"
                                            />
                                        </div>
                                    </div>
                                    <div className="modal-footer">
                                        <button type="button" className="btn btn-secondary" onClick={handleCloseModal}>Cancel</button>
                                        <button type="submit" className="btn btn-primary" disabled={submitting}>
                                            {submitting ? 'Saving...' : (editingId ? 'Update Department' : 'Create Department')}
                                        </button>
                                    </div>
                                </form>
                            </div>
                        </div>
                    </div>
                </>
            )}
        </div>
    );
};

export default Departments;
