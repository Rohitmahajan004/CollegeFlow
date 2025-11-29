// src/pages/StudentTasks.jsx
// STUDENT TASK VIEW – ONLY View + Mark Completed

import React, { useEffect, useState } from "react";
import { CheckCircle2, Calendar, Search } from "lucide-react";
import { taskService } from "../services/api";
import { useAuth } from "../context/AuthContext";

const StudentTasks = () => {
  const { user } = useAuth();
  const role = user?.role?.toLowerCase();

  // Only students can access this page
  if (role !== "student") {
    return (
      <div className="text-center py-5">
        <h3 className="text-danger">403 - Not Authorized</h3>
      </div>
    );
  }

  const [tasks, setTasks] = useState([]);
  const [loading, setLoading] = useState(true);

  // Search + pagination
  const [searchTerm, setSearchTerm] = useState("");
  const itemsPerPage = 6;
  const [page, setPage] = useState(1);

  useEffect(() => {
    loadTasks();
  }, []);

  const loadTasks = async () => {
    setLoading(true);
    try {
      const res = await taskService.getAll(); // backend returns only tasks for this student
      setTasks(res.data || res);
    } catch (err) {
      console.error("Failed to load student tasks:", err.response?.data || err);
      alert("Failed to load tasks");
    } finally {
      setLoading(false);
    }
  };

  const markCompleted = async (task) => {
    try {
      await taskService.update(task.id, { status: "completed" });
      loadTasks();
    } catch (err) {
      console.error("Failed to update status:", err.response?.data || err);
      alert("Failed to update task status.");
    }
  };

  // Filter tasks by search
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
      <div className="d-flex flex-column flex-sm-row justify-content-between align-items-sm-center mb-4 gap-3">
        <div>
          <h1 className="h2 fw-bold text-dark">My Tasks</h1>
          <p className="text-muted mb-0">Tasks assigned to you</p>
        </div>

        <div className="input-group" style={{ maxWidth: 350 }}>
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
      </div>

      {/* Analytics Summary */}
      <div className="row g-3 mb-4">
        <div className="col-md-4">
          <div className="card shadow-sm border-0 p-3 text-center">
            <h5 className="fw-bold">{tasks.length}</h5>
            <p className="text-muted small mb-0">Total Tasks</p>
          </div>
        </div>

        <div className="col-md-4">
          <div className="card shadow-sm border-0 p-3 text-center">
            <h5 className="fw-bold">
              {tasks.filter((t) => t.status === "completed").length}
            </h5>
            <p className="text-muted small mb-0">Completed</p>
          </div>
        </div>

        <div className="col-md-4">
          <div className="card shadow-sm border-0 p-3 text-center">
            <h5 className="fw-bold">
              {tasks.filter((t) => t.status === "pending").length}
            </h5>
            <p className="text-muted small mb-0">Pending</p>
          </div>
        </div>
      </div>

      {/* Tasks Table */}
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
                    <th className="px-4 py-3">Deadline</th>
                    <th className="px-4 py-3">Status</th>
                    <th className="px-4 py-3 text-end">Action</th>
                  </tr>
                </thead>

                <tbody>
                  {currentItems.length > 0 ? (
                    currentItems.map((task) => (
                      <tr key={task.id}>
                        <td className="px-4">{task.title}</td>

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
                          {task.status === "pending" && (
                            <button
                              className="btn btn-sm btn-outline-success d-flex align-items-center gap-1"
                              onClick={() => markCompleted(task)}
                            >
                              <CheckCircle2 size={15} />
                              Mark Completed
                            </button>
                          )}

                          {task.status !== "pending" && (
                            <span className="text-muted small">
                              No action needed
                            </span>
                          )}
                        </td>
                      </tr>
                    ))
                  ) : (
                    <tr>
                      <td colSpan="4" className="text-center py-5 text-muted">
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
          <div className="card-footer bg-white border-top d-flex justify-content-between">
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
    </div>
  );
};

export default StudentTasks;
