// src/pages/Letters.jsx
import React, { useEffect, useState } from "react";
import { Plus, Search, FileText, Calendar, Trash2, Download } from "lucide-react";
import { letterService, departmentService } from "../services/api";
import { useAuth } from "../context/AuthContext";

const DEFAULT_PAGE_SIZE = 10;

const Letters = () => {
  const { user } = useAuth();
  const isStaff = user?.role?.toLowerCase() === "staff";
  const isAdmin = user?.role?.toLowerCase() === "admin";

  const [letters, setLetters] = useState([]);
  const [departments, setDepartments] = useState([]);
  const [loading, setLoading] = useState(true);
  const [uploading, setUploading] = useState(false);
  const [searchTerm, setSearchTerm] = useState("");

  // Form fields
  const [subject, setSubject] = useState("");
  const [content, setContent] = useState("");
  const [receiverDeptId, setReceiverDeptId] = useState("");
  const [priority, setPriority] = useState("medium");
  const [file, setFile] = useState(null);

  // Pagination (client-side simple)
  const [page, setPage] = useState(1);
  const [pageSize] = useState(DEFAULT_PAGE_SIZE);

  useEffect(() => {
    loadInitialData();
  }, []);

  const loadInitialData = async () => {
    setLoading(true);
    try {
      // load letters and departments in parallel
      const [lettersData, deptData] = await Promise.all([
        letterService.getAll({ page: 1, limit: 1000 }), // get a large batch for client-side paging; change to server paging later
        departmentService.getAll(),
      ]);
      setLetters(lettersData || []);
      setDepartments(deptData || []);
    } catch (err) {
      console.error("Failed to load letters or departments:", err.response?.data || err.message || err);
      alert("Failed to load letters. See console for details.");
    } finally {
      setLoading(false);
    }
  };

  const resetForm = () => {
    setSubject("");
    setContent("");
    setReceiverDeptId("");
    setPriority("medium");
    setFile(null);
  };

  const handleFileChange = (e) => {
    setFile(e.target.files?.[0] || null);
  };

  const handleCreate = async (e) => {
    e.preventDefault();

    // only staff (and admin if you change) can create letters
    if (!isStaff && !isAdmin) {
      return alert("You are not authorized to create letters.");
    }

    if (!subject.trim() || !content.trim() || !receiverDeptId) {
      return alert("Please fill title, content and select receiver department.");
    }

    if (!file) {
      return alert("Please choose an attachment file.");
    }

    const form = new FormData();
    form.append("title", subject.trim());
    form.append("content", content.trim());
    form.append("receiver_department_id", receiverDeptId);
    form.append("priority", priority);
    form.append("attachment", file);

    setUploading(true);
    try {
      const created = await letterService.create(form);
      // backend returns created letter; add to list
      setLetters(prev => [created, ...prev]);
      resetForm();
      // If you want to reset file input visually, you can clear the input DOM node; here we rely on state.
    } catch (err) {
      console.error("Letter upload failed:", err.response?.data || err.message || err);
      const msg = err.response?.data?.detail || err.response?.data || err.message || "Upload failed";
      alert(`Upload failed: ${msg}`);
    } finally {
      setUploading(false);
    }
  };

  const handleDelete = async (id) => {
    if (!window.confirm("Delete this letter?")) return;
    try {
      await letterService.delete(id);
      setLetters(prev => prev.filter(l => l.id !== id));
    } catch (err) {
      console.error("Failed to delete letter:", err.response?.data || err.message || err);
      alert("Delete failed. Check console for details.");
    }
  };

  // client-side search + pagination
  const filtered = letters.filter(l =>
    (l.title || "").toLowerCase().includes(searchTerm.toLowerCase()) ||
    (l.content || "").toLowerCase().includes(searchTerm.toLowerCase())
  );

  const totalPages = Math.max(1, Math.ceil(filtered.length / pageSize));
  const pageItems = filtered.slice((page - 1) * pageSize, page * pageSize);

  useEffect(() => {
    if (page > totalPages) setPage(totalPages);
  }, [totalPages, page]);

  return (
    <div className="py-4">
      <div className="d-flex flex-column flex-sm-row align-items-sm-center justify-content-between gap-3 mb-4">
        <div>
          <h1 className="h2 fw-bold text-dark">Letters</h1>
          <p className="text-muted mb-0">Manage official correspondence</p>
        </div>

        <div className="d-flex align-items-center gap-2">
          <div className="input-group me-2" style={{ maxWidth: 360 }}>
            <span className="input-group-text bg-light border-end-0"><Search className="text-muted" size={16} /></span>
            <input
              type="text"
              className="form-control bg-light border-start-0 ps-0"
              placeholder="Search letters..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
            />
          </div>

          {(isStaff || isAdmin) && (
            <button className="btn btn-primary d-flex align-items-center gap-2" onClick={() => document.getElementById("letter-upload-form")?.scrollIntoView({ behavior: "smooth" })}>
              <Plus size={16} /> Create Letter
            </button>
          )}
        </div>
      </div>

      {/* Upload form (visible to staff only) */}
      {(isStaff || isAdmin) && (
        <div id="letter-upload-form" className="card mb-4 border-0 shadow-sm">
          <div className="card-body">
            <h5 className="mb-3">Create New Letter</h5>
            <form onSubmit={handleCreate}>
              <div className="row g-3">
                <div className="col-md-6">
                  <label className="form-label">Title</label>
                  <input type="text" className="form-control" value={subject} onChange={e => setSubject(e.target.value)} required />
                </div>
                <div className="col-md-6">
                  <label className="form-label">Priority</label>
                  <select className="form-select" value={priority} onChange={e => setPriority(e.target.value)}>
                    <option value="low">Low</option>
                    <option value="medium">Medium</option>
                    <option value="high">High</option>
                  </select>
                </div>

                <div className="col-12">
                  <label className="form-label">Content</label>
                  <textarea className="form-control" rows="3" value={content} onChange={e => setContent(e.target.value)} required />
                </div>

                <div className="col-md-6">
                  <label className="form-label">Receiver Department</label>
                  <select className="form-select" value={receiverDeptId} onChange={e => setReceiverDeptId(e.target.value)} required>
                    <option value="">Select department</option>
                    {departments.map(d => <option key={d.id} value={d.id}>{d.name}</option>)}
                  </select>
                </div>

                <div className="col-md-6">
                  <label className="form-label">Attachment</label>
                  <input type="file" className="form-control" onChange={handleFileChange} accept="*/*" required />
                </div>
              </div>

              <div className="d-flex justify-content-end gap-2 mt-3">
                <button type="button" className="btn btn-light" onClick={resetForm} disabled={uploading}>Reset</button>
                <button type="submit" className="btn btn-primary" disabled={uploading}>
                  {uploading ? "Uploading..." : "Upload Letter"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Letters list */}
      <div className="card border-0 shadow-sm">
        <div className="card-body p-0">
          {loading ? (
            <div className="text-center py-5 text-muted">
              <div className="spinner-border text-primary" role="status">
                <span className="visually-hidden">Loading...</span>
              </div>
            </div>
          ) : (
            <div className="table-responsive">
              <table className="table table-hover align-middle mb-0">
                <thead className="bg-light">
                  <tr>
                    <th className="px-4 py-3">ID</th>
                    <th className="px-4 py-3">Title</th>
                    <th className="px-4 py-3">Receiver Dept</th>
                    <th className="px-4 py-3">Priority</th>
                    <th className="px-4 py-3">Attachment</th>
                    <th className="px-4 py-3">Date</th>
                    <th className="px-4 py-3 text-end">Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {pageItems.length > 0 ? pageItems.map(letter => (
                    <tr key={letter.id}>
                      <td className="px-4 text-muted">#{letter.id}</td>
                      <td className="px-4">
                        <div className="d-flex align-items-center gap-3">
                          <div className="bg-success bg-opacity-10 text-success rounded p-2 d-flex align-items-center justify-content-center" style={{ width: 36, height: 36 }}>
                            <FileText size={16} />
                          </div>
                          <div>
                            <div className="fw-medium">{letter.title}</div>
                            <div className="small text-muted text-truncate" style={{ maxWidth: 420 }}>{letter.content}</div>
                          </div>
                        </div>
                      </td>
                      <td className="px-4 text-muted">{letter.receiver_department_id || "N/A"}</td>
                      <td className="px-4">
                        <span className={`badge ${letter.priority === "high" ? "bg-danger" : letter.priority === "medium" ? "bg-warning text-dark" : "bg-secondary"}`}>
                          {letter.priority?.charAt(0)?.toUpperCase() + letter.priority?.slice(1)}
                        </span>
                      </td>
                      <td className="px-4">
                        {letter.attachment ? (
                          <a href={letterService.getAttachmentUrl ? letterService.getAttachmentUrl(letter.attachment) : "#"} target="_blank" rel="noreferrer" className="text-decoration-none">
                            <Download size={14} /> Download
                          </a>
                        ) : <span className="text-muted small">No file</span>}
                      </td>
                      <td className="px-4 text-muted">{letter.created_at ? new Date(letter.created_at).toLocaleDateString() : "-"}</td>
                      <td className="px-4 text-end">
                        <div className="d-flex justify-content-end gap-2">
                          {/* View button (could open a modal) */}
                          <button className="btn btn-sm btn-outline-primary" onClick={() => alert(`Title: ${letter.title}\n\n${letter.content}`)}>View</button>

                          {/* Delete allowed for staff who created or admin per backend; we show delete for staff/admin but backend enforces permissions */}
                          {(isStaff || isAdmin) && (
                            <button className="btn btn-sm btn-outline-danger" onClick={() => handleDelete(letter.id)}>
                              <Trash2 size={14} />
                            </button>
                          )}
                        </div>
                      </td>
                    </tr>
                  )) : (
                    <tr>
                      <td colSpan="7" className="text-center py-5 text-muted">No letters found.</td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>
          )}
        </div>

        {/* Pagination footer */}
        <div className="card-footer bg-white border-top d-flex justify-content-between align-items-center">
          <div className="small text-muted">Showing {filtered.length} letters</div>
          <div className="d-flex gap-1">
            <button className="btn btn-sm btn-outline-secondary" onClick={() => setPage(prev => Math.max(1, prev - 1))} disabled={page === 1}>Prev</button>
            <div className="btn-group" role="group">
              {[...Array(totalPages)].map((_, i) => (
                <button key={i} className={`btn btn-sm ${page === i + 1 ? "btn-primary" : "btn-outline-secondary"}`} onClick={() => setPage(i + 1)}>
                  {i + 1}
                </button>
              ))}
            </div>
            <button className="btn btn-sm btn-outline-secondary" onClick={() => setPage(prev => Math.min(totalPages, prev + 1))} disabled={page === totalPages}>Next</button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Letters;
