// src/pages/Announcements.jsx
import React, { useEffect, useState } from "react";
import {
  Plus,
  Search,
  Bell,
  Calendar,
  Edit2,
  Trash2,
  X,
  Save,
} from "lucide-react";
import { announcementService, departmentService } from "../services/api";
import { useAuth } from "../context/AuthContext";

const Announcements = () => {
  const { user } = useAuth();
  const role = user?.role?.toLowerCase();
  const isAdmin = role === "admin";
  const isStaff = role === "staff";
  const canModify = isAdmin || isStaff; // Students = read-only

  const [announcements, setAnnouncements] = useState([]);
  const [departments, setDepartments] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState("");

  // Pagination
  const itemsPerPage = 5;
  const [page, setPage] = useState(1);

  // Modal & Form
  const [showModal, setShowModal] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [isEditing, setIsEditing] = useState(false);
  const [editId, setEditId] = useState(null);

  const [formData, setFormData] = useState({
    title: "",
    message: "",
    department_id: "",
    expiry_date: "",
  });

  // Load data
  useEffect(() => {
    loadData();
  }, []);

  const loadData = async () => {
    setLoading(true);
    try {
      const [anns, depts] = await Promise.all([
        announcementService.getAll(),
        departmentService.getAll(),
      ]);
      setAnnouncements(anns);
      setDepartments(depts);
    } catch (err) {
      console.error("Failed loading announcements:", err.response?.data || err);
      alert("Unable to load announcements. See console.");
    } finally {
      setLoading(false);
    }
  };

  // Form changes
  const handleInput = (e) => {
    const { name, value } = e.target;
    setFormData((p) => ({ ...p, [name]: value }));
  };

  // Create Modal
  const openCreate = () => {
    setIsEditing(false);
    setEditId(null);
    setFormData({
      title: "",
      message: "",
      department_id: "",
      expiry_date: "",
    });
    setShowModal(true);
  };

  // Edit Modal
  const openEdit = (item) => {
    setIsEditing(true);
    setEditId(item.id);
    setFormData({
      title: item.title,
      message: item.message,
      department_id: item.department_id || "",
      expiry_date: item.expiry_date
        ? item.expiry_date.split("T")[0]
        : "",
    });
    setShowModal(true);
  };

  // Save
  const handleSave = async (e) => {
    e.preventDefault();
    setSubmitting(true);
    try {
      const payload = {
        ...formData,
        department_id: formData.department_id
          ? parseInt(formData.department_id)
          : null,
        expiry_date: formData.expiry_date
          ? new Date(formData.expiry_date).toISOString()
          : null,
      };

      if (isEditing) {
        await announcementService.update(editId, payload);
      } else {
        await announcementService.create(payload);
        setPage(1);
      }

      setShowModal(false);
      await loadData();
    } catch (err) {
      console.error("Save failed:", err.response?.data || err);
      alert("Failed to save announcement. See console.");
    } finally {
      setSubmitting(false);
    }
  };

  const handleDelete = async (id) => {
    if (!window.confirm("Delete this announcement?")) return;
    try {
      await announcementService.delete(id);
      setAnnouncements((p) => p.filter((x) => x.id !== id));
    } catch (err) {
      console.error("Delete failed:", err.response?.data || err);
      alert("Delete failed.");
    }
  };

  // Filter
  const filtered = announcements.filter(
    (a) =>
      a.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
      a.message.toLowerCase().includes(searchTerm.toLowerCase())
  );

  // Pagination
  const totalPages = Math.ceil(filtered.length / itemsPerPage);
  const currentItems = filtered.slice(
    (page - 1) * itemsPerPage,
    page * itemsPerPage
  );

  useEffect(() => setPage(1), [searchTerm]);

  return (
    <div className="py-4">
      {/* Header */}
      <div className="d-flex flex-column flex-sm-row align-items-sm-center justify-content-between gap-3 mb-4">
        <div>
          <h1 className="h2 fw-bold text-dark">Announcements</h1>
          <p className="text-muted mb-0">
            View and manage all announcements
          </p>
        </div>

        <div className="d-flex align-items-center gap-2">
          <div className="input-group me-2" style={{ maxWidth: 400 }}>
            <span className="input-group-text bg-light border-end-0">
              <Search size={16} className="text-muted" />
            </span>
            <input
              type="text"
              className="form-control bg-light border-start-0 ps-0"
              placeholder="Search..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
            />
          </div>

          {canModify && (
            <button
              className="btn btn-primary d-flex align-items-center gap-2"
              onClick={openCreate}
            >
              <Plus size={18} /> New
            </button>
          )}
        </div>
      </div>

      {/* Table */}
      <div className="card border-0 shadow-sm">
        <div className="card-body p-0">
          {loading ? (
            <div className="text-center py-5 text-muted">
              <div className="spinner-border text-primary" />
            </div>
          ) : (
            <div className="table-responsive">
              <table className="table table-hover align-middle mb-0">
                <thead className="bg-light">
                  <tr>
                    <th className="px-4 py-3">ID</th>
                    <th className="px-4 py-3">Title</th>
                    <th className="px-4 py-3">Department</th>
                    <th className="px-4 py-3">Created</th>
                    <th className="px-4 py-3">Expiry</th>
                    <th className="px-4 py-3 text-end">Actions</th>
                  </tr>
                </thead>

                <tbody>
                  {currentItems.length > 0 ? (
                    currentItems.map((a) => (
                      <tr key={a.id}>
                        <td className="px-4 text-muted">#{a.id}</td>

                        <td className="px-4">
                          <div className="d-flex align-items-center gap-3">
                            <div
                              className="rounded p-2 bg-warning bg-opacity-10 text-warning"
                              style={{ width: 36, height: 36 }}
                            >
                              <Bell size={16} />
                            </div>
                            <div className="fw-medium">{a.title}</div>
                          </div>
                        </td>

                        <td className="px-4 text-muted">
                          {a.department_id
                            ? departments.find(
                                (d) => d.id === a.department_id
                              )?.name || `Dept #${a.department_id}`
                            : "Global"}
                        </td>

                        <td className="px-4 text-muted">
                          {a.created_at
                            ? new Date(a.created_at).toLocaleDateString()
                            : "-"}
                        </td>

                        <td className="px-4 text-muted">
                          {a.expiry_date
                            ? new Date(a.expiry_date).toLocaleDateString()
                            : "No expiry"}
                        </td>

                        <td className="px-4 text-end">
                          <div className="d-flex justify-content-end gap-2">
                            {canModify && (
                              <>
                                <button
                                  className="btn btn-sm btn-outline-secondary"
                                  onClick={() => openEdit(a)}
                                >
                                  <Edit2 size={16} />
                                </button>

                                <button
                                  className="btn btn-sm btn-outline-danger"
                                  onClick={() => handleDelete(a.id)}
                                >
                                  <Trash2 size={16} />
                                </button>
                              </>
                            )}
                          </div>
                        </td>
                      </tr>
                    ))
                  ) : (
                    <tr>
                      <td colSpan="6" className="text-center py-5 text-muted">
                        No announcements found.
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>
          )}
        </div>

        {/* Pagination */}
        {totalPages > 1 && (
          <div className="card-footer bg-white border-top d-flex justify-content-between align-items-center">
            <span className="small text-muted">
              Page {page} of {totalPages}
            </span>
            <div className="d-flex gap-2">
              <button
                className="btn btn-sm btn-outline-secondary"
                onClick={() => setPage((p) => Math.max(1, p - 1))}
                disabled={page === 1}
              >
                Prev
              </button>
              <button
                className="btn btn-sm btn-outline-secondary"
                onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
                disabled={page === totalPages}
              >
                Next
              </button>
            </div>
          </div>
        )}
      </div>

      {/* Modal (Create/Edit) */}
      {showModal && (
        <div
          className="position-fixed top-0 start-0 w-100 h-100 d-flex align-items-center justify-content-center"
          style={{ backgroundColor: "rgba(0,0,0,0.5)", zIndex: 1050 }}
        >
          <div className="card shadow-lg w-100" style={{ maxWidth: 500 }}>
            <div className="card-header d-flex justify-content-between">
              <h5 className="mb-0">{isEditing ? "Edit" : "Create"} Announcement</h5>
              <button
                className="btn btn-link text-dark"
                onClick={() => setShowModal(false)}
              >
                <X size={20} />
              </button>
            </div>

            <div className="card-body">
              <form onSubmit={handleSave}>
                <div className="mb-3">
                  <label className="form-label">Title</label>
                  <input
                    name="title"
                    type="text"
                    className="form-control"
                    value={formData.title}
                    onChange={handleInput}
                    required
                  />
                </div>

                <div className="mb-3">
                  <label className="form-label">Message</label>
                  <textarea
                    name="message"
                    className="form-control"
                    rows={4}
                    value={formData.message}
                    onChange={handleInput}
                    required
                  />
                </div>

                <div className="mb-3">
                  <label className="form-label">Department</label>
                  <select
                    name="department_id"
                    className="form-select"
                    value={formData.department_id}
                    onChange={handleInput}
                  >
                    <option value="">Global (All)</option>
                    {departments.map((d) => (
                      <option key={d.id} value={d.id}>
                        {d.name}
                      </option>
                    ))}
                  </select>
                </div>

                <div className="mb-3">
                  <label className="form-label">Expiry Date</label>
                  <input
                    name="expiry_date"
                    type="date"
                    className="form-control"
                    value={formData.expiry_date}
                    onChange={handleInput}
                  />
                </div>

                <div className="d-flex justify-content-end gap-2 mt-4">
                  <button
                    type="button"
                    className="btn btn-secondary"
                    onClick={() => setShowModal(false)}
                  >
                    Cancel
                  </button>

                  <button
                    type="submit"
                    className="btn btn-primary d-flex align-items-center gap-2"
                    disabled={submitting}
                  >
                    <Save size={16} />
                    {submitting ? "Saving..." : "Save"}
                  </button>
                </div>
              </form>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default Announcements;
