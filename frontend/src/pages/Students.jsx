import React, { useEffect, useState } from 'react';
import { studentService } from '../services/api';
import { Plus, Search, User } from 'lucide-react';

const Students = () => {
    const [students, setStudents] = useState([]);
    const [loading, setLoading] = useState(true);
    const [searchTerm, setSearchTerm] = useState('');

    // Modal & Form State
    const [showModal, setShowModal] = useState(false);
    const [formData, setFormData] = useState({
        user_id: '',
        department_id: '',
        enrollment_number: '',
        year: '',
        section: '',
        joined_on: ''
    });
    const [editingId, setEditingId] = useState(null);
    const [submitting, setSubmitting] = useState(false);

    useEffect(() => {
        loadStudents();
    }, []);

    const loadStudents = async () => {
        try {
            const data = await studentService.getAll();
            setStudents(data);
        } catch (error) {
            console.error("Failed to load students", error);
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

    const handleEdit = (student) => {
        setEditingId(student.id);
        setFormData({
            user_id: student.user_id,
            department_id: student.department_id,
            enrollment_number: student.enrollment_number,
            year: student.year,
            section: student.section,
            joined_on: student.joined_on
        });
        setShowModal(true);
    };

    const handleDelete = async (id) => {
        if (window.confirm("Are you sure you want to delete this student?")) {
            try {
                await studentService.delete(id);
                loadStudents();
            } catch (error) {
                console.error("Failed to delete student", error);
                const errorMessage = error.response?.data?.detail || "Failed to delete student. Please try again.";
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
            enrollment_number: '',
            year: '',
            section: '',
            joined_on: ''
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
                    year: parseInt(formData.year),
                    section: formData.section
                };
                await studentService.update(editingId, payload);
            } else {
                // Create: Send all fields
                const payload = {
                    user_id: parseInt(formData.user_id),
                    department_id: parseInt(formData.department_id),
                    enrollment_number: formData.enrollment_number,
                    year: parseInt(formData.year),
                    section: formData.section,
                    joined_on: formData.joined_on
                };
                await studentService.create(payload);
            }

            handleCloseModal();
            loadStudents();
        } catch (error) {
            console.error("Failed to save student", error);
            const errorMessage = error.response?.data?.detail || "Failed to save student. Please try again.";
            alert(errorMessage);
        } finally {
            setSubmitting(false);
        }
    };

    const filteredStudents = students.filter(student =>
        student.enrollment_number.toLowerCase().includes(searchTerm.toLowerCase())
    );

    return (
        <div className="py-4">
            <div className="d-flex flex-column flex-sm-row align-items-sm-center justify-content-between gap-3 mb-4">
                <div>
                    <h1 className="h2 fw-bold text-dark">Students</h1>
                    <p className="text-muted mb-0">Manage student records</p>
                </div>
                <button
                    className="btn btn-primary d-flex align-items-center gap-2"
                    onClick={() => setShowModal(true)}
                >
                    <Plus size={18} />
                    Add Student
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
                            placeholder="Search by enrollment number..."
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
                                        <th className="px-4 py-3">Enrollment No</th>
                                        <th className="px-4 py-3">Department ID</th>
                                        <th className="px-4 py-3">User ID</th>
                                        <th className="px-4 py-3">Year</th>
                                        <th className="px-4 py-3">Section</th>
                                        <th className="px-4 py-3">Joined On</th>
                                        <th className="px-4 py-3 text-end">Actions</th>
                                    </tr>
                                </thead>
                                <tbody>
                                    {filteredStudents.length > 0 ? (
                                        filteredStudents.map((student) => (
                                            <tr key={student.id}>
                                                <td className="px-4 text-muted">#{student.id}</td>
                                                <td className="px-4">
                                                    <div className="d-flex align-items-center gap-3">
                                                        <div className="bg-success bg-opacity-10 text-success rounded p-2 d-flex align-items-center justify-content-center" style={{ width: '32px', height: '32px' }}>
                                                            <User size={16} />
                                                        </div>
                                                        <span className="fw-medium">{student.enrollment_number}</span>
                                                    </div>
                                                </td>
                                                <td className="px-4 text-muted">{student.department_id}</td>
                                                <td className="px-4 text-muted">{student.user_id}</td>
                                                <td className="px-4 text-muted">{student.year}</td>
                                                <td className="px-4 text-muted">{student.section}</td>
                                                <td className="px-4 text-muted">{student.joined_on}</td>
                                                <td className="px-4 text-end">
                                                    <button
                                                        className="btn btn-sm btn-link text-decoration-none fw-medium me-2"
                                                        onClick={() => handleEdit(student)}
                                                    >
                                                        Edit
                                                    </button>
                                                    <button
                                                        className="btn btn-sm btn-link text-danger text-decoration-none fw-medium"
                                                        onClick={() => handleDelete(student.id)}
                                                    >
                                                        Delete
                                                    </button>
                                                </td>
                                            </tr>
                                        ))
                                    ) : (
                                        <tr>
                                            <td colSpan="8" className="text-center py-5 text-muted">
                                                No students found.
                                            </td>
                                        </tr>
                                    )}
                                </tbody>
                            </table>
                        </div>
                    )}
                </div>
            </div>

            {/* Add/Edit Student Modal */}
            {showModal && (
                <>
                    <div className="modal fade show d-block" style={{ backgroundColor: 'rgba(0,0,0,0.5)' }} tabIndex="-1">
                        <div className="modal-dialog modal-dialog-centered modal-lg">
                            <div className="modal-content">
                                <div className="modal-header">
                                    <h5 className="modal-title">{editingId ? 'Edit Student' : 'Add New Student'}</h5>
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
                                                <label className="form-label">Enrollment Number</label>
                                                <input
                                                    type="text"
                                                    className="form-control"
                                                    name="enrollment_number"
                                                    value={formData.enrollment_number}
                                                    onChange={handleInputChange}
                                                    required
                                                    disabled={!!editingId}
                                                    placeholder="e.g. 2023CS001"
                                                />
                                            </div>
                                            <div className="col-md-6">
                                                <label className="form-label">Year</label>
                                                <input
                                                    type="number"
                                                    className="form-control"
                                                    name="year"
                                                    value={formData.year}
                                                    onChange={handleInputChange}
                                                    required
                                                    placeholder="Current Year (1-4)"
                                                />
                                            </div>
                                            <div className="col-md-6">
                                                <label className="form-label">Section</label>
                                                <input
                                                    type="text"
                                                    className="form-control"
                                                    name="section"
                                                    value={formData.section}
                                                    onChange={handleInputChange}
                                                    required
                                                    placeholder="e.g. A, B"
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
                                        </div>
                                    </div>
                                    <div className="modal-footer">
                                        <button type="button" className="btn btn-secondary" onClick={handleCloseModal}>Cancel</button>
                                        <button type="submit" className="btn btn-primary" disabled={submitting}>
                                            {submitting ? 'Saving...' : (editingId ? 'Update Student' : 'Create Student')}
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

export default Students;
