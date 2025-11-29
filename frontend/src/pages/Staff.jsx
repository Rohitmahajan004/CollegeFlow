import React, { useEffect, useState } from 'react';
import { staffService } from '../services/api';
import { Plus, Search, UserCheck } from 'lucide-react';

const Staff = () => {
    const [staffList, setStaffList] = useState([]);
    const [loading, setLoading] = useState(true);
    const [searchTerm, setSearchTerm] = useState('');

    // Modal & Form State
    const [showModal, setShowModal] = useState(false);
    const [formData, setFormData] = useState({
        user_id: '',
        department_id: '',
        designation: '',
        joined_on: '',
        is_active: true
    });
    const [editingId, setEditingId] = useState(null);
    const [submitting, setSubmitting] = useState(false);

    useEffect(() => {
        loadStaff();
    }, []);

    const loadStaff = async () => {
        try {
            const data = await staffService.getAll();
            setStaffList(data);
        } catch (error) {
            console.error("Failed to load staff", error);
        } finally {
            setLoading(false);
        }
    };

    const handleInputChange = (e) => {
        const { name, value, type, checked } = e.target;
        setFormData(prev => ({
            ...prev,
            [name]: type === 'checkbox' ? checked : value
        }));
    };

    const handleEdit = (staff) => {
        setEditingId(staff.id);
        setFormData({
            user_id: staff.user_id,
            department_id: staff.department_id,
            designation: staff.designation,
            joined_on: staff.joined_on,
            is_active: staff.is_active
        });
        setShowModal(true);
    };

    const handleDelete = async (id) => {
        if (window.confirm("Are you sure you want to delete this staff member?")) {
            try {
                await staffService.delete(id);
                loadStaff();
            } catch (error) {
                console.error("Failed to delete staff", error);
                const errorMessage = error.response?.data?.detail || "Failed to delete staff. Please try again.";
                alert(errorMessage);
            }
        }
    };

    const handleCloseModal = () => {
        setShowModal(false);
        setEditingId(null);
        setFormData({
            user_id: '',
            department_id: '',
            designation: '',
            joined_on: '',
            is_active: true
        });
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        setSubmitting(true);
        try {
            if (editingId) {
                // Update: Only send allowed fields
                const payload = {
                    department_id: parseInt(formData.department_id),
                    designation: formData.designation,
                    is_active: formData.is_active
                };
                await staffService.update(editingId, payload);
            } else {
                // Create: Send all fields
                const payload = {
                    user_id: parseInt(formData.user_id),
                    department_id: parseInt(formData.department_id),
                    designation: formData.designation,
                    joined_on: formData.joined_on
                };
                await staffService.create(payload);
            }

            handleCloseModal();
            loadStaff();
        } catch (error) {
            console.error("Failed to save staff", error);
            const errorMessage = error.response?.data?.detail || "Failed to save staff. Please try again.";
            alert(errorMessage);
        } finally {
            setSubmitting(false);
        }
    };

    const filteredStaff = staffList.filter(staff =>
        (staff.name?.toLowerCase() || '').includes(searchTerm.toLowerCase()) ||
        (staff.email?.toLowerCase() || '').includes(searchTerm.toLowerCase())
    );

    return (
        <div className="py-4">
            <div className="d-flex flex-column flex-sm-row align-items-sm-center justify-content-between gap-3 mb-4">
                <div>
                    <h1 className="h2 fw-bold text-dark">Staff</h1>
                    <p className="text-muted mb-0">Manage faculty and staff members</p>
                </div>
                <button
                    className="btn btn-primary d-flex align-items-center gap-2"
                    onClick={() => setShowModal(true)}
                >
                    <Plus size={18} />
                    Add Staff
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
                            placeholder="Search by name or email..."
                            value={searchTerm}
                            onChange={(e) => setSearchTerm(e.target.value)}
                        />
                    </div>
                </div>

                <div className="card-body p-0">
                    <div className="table-responsive">
                        <table className="table table-hover align-middle mb-0">
                            <thead className="bg-light">
                                <tr>
                                    <th className="px-4 py-3">ID</th>
                                    <th className="px-4 py-3">Name</th>
                                    <th className="px-4 py-3">Email</th>
                                    <th className="px-4 py-3">Department ID</th>
                                    <th className="px-4 py-3">Designation</th>
                                    <th className="px-4 py-3">Joined On</th>
                                    <th className="px-4 py-3">Status</th>
                                    <th className="px-4 py-3 text-end">Actions</th>
                                </tr>
                            </thead>
                            <tbody>
                                {loading ? (
                                    <tr>
                                        <td colSpan="8" className="text-center py-5">
                                            <div className="spinner-border text-primary" role="status">
                                                <span className="visually-hidden">Loading...</span>
                                            </div>
                                        </td>
                                    </tr>
                                ) : filteredStaff.length > 0 ? (
                                    filteredStaff.map((staff) => (
                                        <tr key={staff.id}>
                                            <td className="px-4 text-muted">#{staff.id}</td>
                                            <td className="px-4">
                                                <div className="d-flex align-items-center gap-3">
                                                    <div className="bg-info bg-opacity-10 text-info rounded p-2 d-flex align-items-center justify-content-center" style={{ width: '32px', height: '32px' }}>
                                                        <UserCheck size={16} />
                                                    </div>
                                                    <span className="fw-medium">{staff.name || 'Unknown'}</span>
                                                </div>
                                            </td>
                                            <td className="px-4 text-muted">{staff.email || 'N/A'}</td>
                                            <td className="px-4 text-muted">{staff.department_id}</td>
                                            <td className="px-4 text-muted">{staff.designation}</td>
                                            <td className="px-4 text-muted">{staff.joined_on}</td>
                                            <td className="px-4">
                                                <span className={`badge ${staff.is_active ? 'bg-success' : 'bg-secondary'}`}>
                                                    {staff.is_active ? 'Active' : 'Inactive'}
                                                </span>
                                            </td>
                                            <td className="px-4 text-end">
                                                <button
                                                    className="btn btn-sm btn-link text-decoration-none fw-medium me-2"
                                                    onClick={() => handleEdit(staff)}
                                                >
                                                    Edit
                                                </button>
                                                <button
                                                    className="btn btn-sm btn-link text-danger text-decoration-none fw-medium"
                                                    onClick={() => handleDelete(staff.id)}
                                                >
                                                    Delete
                                                </button>
                                            </td>
                                        </tr>
                                    ))
                                ) : (
                                    <tr>
                                        <td colSpan="8" className="text-center py-5 text-muted">
                                            No staff members found.
                                        </td>
                                    </tr>
                                )}
                            </tbody>
                        </table>
                    </div>
                </div>
            </div>

            {/* Add/Edit Staff Modal */}
            {showModal && (
                <>
                    <div className="modal fade show d-block" style={{ backgroundColor: 'rgba(0,0,0,0.5)' }} tabIndex="-1">
                        <div className="modal-dialog modal-dialog-centered modal-lg">
                            <div className="modal-content">
                                <div className="modal-header">
                                    <h5 className="modal-title">{editingId ? 'Edit Staff' : 'Add New Staff'}</h5>
                                    <button type="button" className="btn-close" onClick={handleCloseModal}></button>
                                </div>
                                <form onSubmit={handleSubmit}>
                                    <div className="modal-body">
                                        <div className="row g-3">
                                            <div className="col-md-6">
                                                <label className="form-label">User ID</label>
                                                <input
                                                    type="number"
                                                    className="form-control"
                                                    name="user_id"
                                                    value={formData.user_id}
                                                    onChange={handleInputChange}
                                                    required
                                                    disabled={!!editingId}
                                                    placeholder="Linked User ID"
                                                />
                                            </div>
                                            <div className="col-md-6">
                                                <label className="form-label">Department ID</label>
                                                <input
                                                    type="number"
                                                    className="form-control"
                                                    name="department_id"
                                                    value={formData.department_id}
                                                    onChange={handleInputChange}
                                                    required
                                                    placeholder="Department ID"
                                                />
                                            </div>
                                            <div className="col-md-6">
                                                <label className="form-label">Designation</label>
                                                <input
                                                    type="text"
                                                    className="form-control"
                                                    name="designation"
                                                    value={formData.designation}
                                                    onChange={handleInputChange}
                                                    required
                                                    placeholder="e.g. Professor, Lecturer"
                                                />
                                            </div>
                                            <div className="col-md-6">
                                                <label className="form-label">Joined On</label>
                                                <input
                                                    type="date"
                                                    className="form-control"
                                                    name="joined_on"
                                                    value={formData.joined_on}
                                                    onChange={handleInputChange}
                                                    required
                                                    disabled={!!editingId}
                                                />
                                            </div>
                                            {editingId && (
                                                <div className="col-12">
                                                    <div className="form-check">
                                                        <input
                                                            className="form-check-input"
                                                            type="checkbox"
                                                            name="is_active"
                                                            checked={formData.is_active}
                                                            onChange={handleInputChange}
                                                            id="isActiveCheck"
                                                        />
                                                        <label className="form-check-label" htmlFor="isActiveCheck">
                                                            Active Status
                                                        </label>
                                                    </div>
                                                </div>
                                            )}
                                        </div>
                                    </div>
                                    <div className="modal-footer">
                                        <button type="button" className="btn btn-secondary" onClick={handleCloseModal}>Cancel</button>
                                        <button type="submit" className="btn btn-primary" disabled={submitting}>
                                            {submitting ? 'Saving...' : (editingId ? 'Update Staff' : 'Create Staff')}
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

export default Staff;
