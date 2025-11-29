// src/pages/Tasks.jsx
// STAFF TASK MANAGEMENT – FULL CRUD

import React, { useEffect, useState } from "react";
import {
  Plus,
  Search,
  Calendar,
  Edit2,
  Trash2,
  Save,
  CheckCircle2,
  X,
} from "lucide-react";
import { taskService, studentService } from "../services/api";
import { useAuth } from "../context/AuthContext";

const Tasks = () => {
  const { user } = useAuth();
  const role = user?.role?.toLowerCase();

  // Only staff is allowed
  if (role !== "staff") {
    return (
      <div className="text-center py-5">
        <h3 className="text-danger">403 - Not Authorized</h3>
      </div>
    );
  }

  const [tasks, setTasks] = useState([]);
  const [students, setStudents] = useState([]);
  const [loading, setLoading] = useState(true);

  // Search / pagination
  const [searchTerm, setSearchTerm] = useState("");
  const itemsPerPage = 6;
  const [page, setPage] = useState(1);

  // Modal
  const [showModal, setShowModal] = useState(false);
  const [isEditing, setIsEditing] = useState(false);
  const [editId, setEditId] = useState(null);

  // Form Data
  const [formData, setFormData] = useState({
    title: "",
    description: "",
    assigned_to_id: "",
    deadline: "",
  });

  useEffect(() => {
    loadData();
  }, []);

  const loadData = async () => {
    setLoading(true);

    try {
      const [taskData, studentData] = await Promise.all([
        taskService.getAll(),
        studentService.getAll(),
      ]);

      setTasks(taskData.data || taskData);
      setStudents(studentData);
    } catch (err) {
      console.error("Failed to load tasks", err.response?.data || err);
      alert("Failed to load tasks");
    } finally {
      setLoading(false);
    }
  };

  const openCreate = () => {
    setIsEditing(false);
    setEditId(null);
    setFormData({
      title: "",
      description: "",
      assigned_to_id: "",
      deadline: "",
    });
    setShowModal(true);
  };

  const openEdit = (task) => {
    setIsEditing(true);
    setEditId(task.id);
    setFormData({
      title: task.title,
      description: task.description,
      assigned_to_id: task.assigned_to_id,
      deadline: task.deadline,
    });
    setShowModal(true);
  };

  const handleSave = async (e) => {
    e.preventDefault();

    const payload = {
      title: formData.title,
      description: formData.description,
      assigned_to_id: parseInt(formData.assigned_to_id),
      deadline: formData.deadline,
    };

    try {
      if (isEditing) {
        await taskService.update(editId, payload);
      } else {
        await taskService.create(payload);
      }

      setShowModal(false);
      loadData();
    } catch (err) {
      console.error("Save failed", err.response?.data || err);
      alert("Failed to save task");
    }
  };

  const handleDelete = async (id) => {
    if (!window.confirm("Delete this task?")) return;

    try {
      await taskService.delete(id);
      setTasks((prev) => prev.filter((t) => t.id !== id));
    } catch (err) {
      console.error("Delete failed", err.response?.data || err);
      alert("Failed to delete task");
    }
  };

  const handleVerify = async (task) => {
    try {
      await taskService.update(task.id, { status: "verified" });
      loadData();
    } catch (err) {
      alert("Failed to verify task");
    }
  };

  const handleInput = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({
      ...prev,
      [name]: value,
    }));
  };

  // Filtering
  const filtered = tasks.filter((t) =>
    t.title.toLowerCase().includes(searchTerm.toLowerCase())
  );

  const totalPages = Math.ceil(filtered.length / itemsPerPage);
  const currentItems = filtered.slice(
    (page - 1) * itemsPerPage,
    page * itemsPerPage
  );

  return (
    <div className="py-4">
      {/* Header */}
      <div className="d-flex flex-column flex-sm-row justify-content-between align-items-sm-center gap-3 mb-4">
        <div>
          <h1 className="h2 fw-bold text-dark">Tasks (Assigned by You)</h1>
          <p className="text-muted mb-0">Manage student tasks</p>
        </div>

        <div className="d-flex gap-2">
          <div className="input-group" style={{ maxWidth: 320 }}>
            <span className="input-group-text bg-light border-end-0">
              <Search size={16} className="text-muted" />
            </span>
            <input
              type="text"
              className="form-control bg-light border-start-0 ps-0"
              placeholder="Search tasks..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
            />
          </div>

          <button className="btn btn-primary d-flex align-items-center gap-2" onClick={openCreate}>
            <Plus size={16} />
            New Task
          </button>
        </div>
      </div>

      {/* Table */}
      <div className="card shadow-sm border-0">
        <div className="card-body p-0">
          {loading ? (
            <div className="text-center py-5">
              <div className="spinner-border text-primary"></div>
            </div>
          ) : (
            <div className="table-responsive">
              <table className="table table-hover align-middle mb-0">
                <thead className="bg-light">
                  <tr>
                    <th className="px-4 py-3">Title</th>
                    <th className="px-4 py-3">Student</th>
                    <th className="px-4 py-3">Deadline</th>
                    <th className="px-4 py-3">Status</th>
                    <th className="px-4 py-3 text-end">Actions</th>
                  </tr>
                </thead>

                <tbody>
                  {currentItems.length > 0 ? (
                    currentItems.map((task) => (
                      <tr key={task.id}>
                        <td className="px-4">{task.title}</td>

                        <td className="px-4">
                          {students.find((s) => s.id === task.assigned_to_id)?.enrollment_number ||
                            "Unknown"}
                        </td>

                        <td className="px-4">
                          {task.deadline
                            ? new Date(task.deadline).toLocaleDateString()
                            : "-"}
                        </td>

                        <td className="px-4">
                          <span
                            className={`badge ${
                              task.status === "pending"
                                ? "bg-warning text-dark"
                                : task.status === "completed"
                                ? "bg-info"
                                : "bg-success"
                            }`}
                          >
                            {task.status}
                          </span>
                        </td>

                        <td className="px-4 text-end">
                          <div className="d-flex justify-content-end gap-2">
                            {/* Verify button */}
                            {task.status === "completed" && (
                              <button
                                className="btn btn-sm btn-outline-success"
                                onClick={() => handleVerify(task)}
                              >
                                <CheckCircle2 size={16} />
                              </button>
                            )}

                            <button
                              className="btn btn-sm btn-outline-secondary"
                              onClick={() => openEdit(task)}
                            >
                              <Edit2 size={16} />
                            </button>

                            <button
                              className="btn btn-sm btn-outline-danger"
                              onClick={() => handleDelete(task.id)}
                            >
                              <Trash2 size={16} />
                            </button>
                          </div>
                        </td>
                      </tr>
                    ))
                  ) : (
                    <tr>
                      <td colSpan="5" className="text-center py-5 text-muted">
                        No tasks found.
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
          <div className="card-footer d-flex justify-content-between">
            <span className="small text-muted">
              Page {page} of {totalPages}
            </span>

            <div className="d-flex gap-2">
              <button
                className="btn btn-sm btn-outline-secondary"
                disabled={page === 1}
                onClick={() => setPage(page - 1)}
              >
                Prev
              </button>
              <button
                className="btn btn-sm btn-outline-secondary"
                disabled={page === totalPages}
                onClick={() => setPage(page + 1)}
              >
                Next
              </button>
            </div>
          </div>
        )}
      </div>

      {/* Modal */}
      {showModal && (
        <div
          className="position-fixed top-0 start-0 w-100 h-100 d-flex justify-content-center align-items-center"
          style={{ background: "rgba(0,0,0,0.5)", zIndex: 1050 }}
        >
          <div className="card shadow-lg w-100" style={{ maxWidth: 520 }}>
            <div className="card-header d-flex justify-content-between">
              <h5 className="mb-0">
                {isEditing ? "Edit Task" : "Create Task"}
              </h5>
              <button className="btn btn-link text-dark" onClick={() => setShowModal(false)}>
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
                  <label className="form-label">Description</label>
                  <textarea
                    name="description"
                    className="form-control"
                    rows={3}
                    value={formData.description}
                    onChange={handleInput}
                    required
                  />
                </div>

                <div className="mb-3">
                  <label className="form-label">Assign to Student</label>
                  <select
                    name="assigned_to_id"
                    className="form-select"
                    value={formData.assigned_to_id}
                    onChange={handleInput}
                    required
                  >
                    <option value="">Select Student</option>
                    {students.map((s) => (
                      <option key={s.id} value={s.id}>
                        {s.enrollment_number}
                      </option>
                    ))}
                  </select>
                </div>

                <div className="mb-3">
                  <label className="form-label">Deadline</label>
                  <input
                    name="deadline"
                    type="date"
                    className="form-control"
                    value={formData.deadline}
                    onChange={handleInput}
                    required
                  />
                </div>

                <div className="d-flex justify-content-end gap-2 mt-4">
                  <button className="btn btn-secondary" type="button" onClick={() => setShowModal(false)}>
                    Cancel
                  </button>

                  <button className="btn btn-primary" type="submit">
                    <Save size={16} />
                    {isEditing ? " Update" : " Create"}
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

export default Tasks;
