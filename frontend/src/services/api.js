// src/services/api.js
import axios from "axios";

const API_URL = import.meta.env.VITE_API_URL || "http://localhost:8000";


const api = axios.create({
  baseURL: API_URL,
  headers: {
    "Content-Type": "application/json",
  },
});

// Request interceptor: attach token
api.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem("token");
    if (token) {
      config.headers["Authorization"] = `Bearer ${token}`;
    }
    return config;
  },
  (error) => Promise.reject(error)
);

// Response interceptor: handle 401 globally
api.interceptors.response.use(
  (res) => res,
  (error) => {
    const status = error?.response?.status;
    if (status === 401) {
      localStorage.removeItem("token");
      // Force reload to ensure app state resets and route guard sends to /login
      window.location.href = "/login";
    }
    return Promise.reject(error);
  }
);

/* ------------------------------
   Auth service
   ------------------------------ */
export const authService = {
  login: async (username, password) => {
    const params = new URLSearchParams();
    params.append("username", username);
    params.append("password", password);
    const response = await api.post("/auth/token", params, {
      headers: { "Content-Type": "application/x-www-form-urlencoded" },
    });
    return response.data;
  },

  register: async (userData) => {
    const response = await api.post("/auth/register", userData);
    return response.data;
  },

  getCurrentUser: async () => {
    const response = await api.get("/auth/me");
    return response.data;
  },
};

/* ------------------------------
   Departments
   ------------------------------ */
export const departmentService = {
  getAll: async (params) => {
    const response = await api.get("/departments/", { params });
    return response.data;
  },
  getById: async (id) => {
    const response = await api.get(`/departments/${id}`);
    return response.data;
  },
  create: async (data) => {
    const response = await api.post("/departments/", data);
    return response.data;
  },
  update: async (id, data) => {
    const response = await api.put(`/departments/${id}`, data);
    return response.data;
  },
  delete: async (id) => {
    const response = await api.delete(`/departments/${id}`);
    return response.data;
  },
};

/* ------------------------------
   Students
   ------------------------------ */
export const studentService = {
  getAll: async (params) => {
    const response = await api.get("/students/", { params });
    return response.data;
  },
  getById: async (id) => {
    const response = await api.get(`/students/${id}`);
    return response.data;
  },
  create: async (data) => {
    const response = await api.post("/students/", data);
    return response.data;
  },
  update: async (id, data) => {
    const response = await api.put(`/students/${id}`, data);
    return response.data;
  },
  delete: async (id) => {
    const response = await api.delete(`/students/${id}`);
    return response.data;
  },
};

/* ------------------------------
   Staff
   ------------------------------ */
export const staffService = {
  getAll: async (params) => {
    const response = await api.get("/staff/", { params });
    return response.data;
  },
  getById: async (id) => {
    const response = await api.get(`/staff/${id}`);
    return response.data;
  },
  create: async (data) => {
    const response = await api.post("/staff/", data);
    return response.data;
  },
  update: async (id, data) => {
    const response = await api.put(`/staff/${id}`, data);
    return response.data;
  },
  delete: async (id) => {
    const response = await api.delete(`/staff/${id}`);
    return response.data;
  },
};

/* ------------------------------
   Announcements
   ------------------------------ */
export const announcementService = {
  getAll: async (params) => {
    const response = await api.get("/announcements/", { params });
    return response.data;
  },
  getById: async (id) => {
    const response = await api.get(`/announcements/${id}`);
    return response.data;
  },
  create: async (data) => {
    const response = await api.post("/announcements/", data);
    return response.data;
  },
  update: async (id, data) => {
    const response = await api.put(`/announcements/${id}`, data);
    return response.data;
  },
  delete: async (id) => {
    const response = await api.delete(`/announcements/${id}`);
    return response.data;
  },
};

/* ------------------------------
   Letters (multipart)
   ------------------------------ */
export const letterService = {
  getAll: async (params) => {
    const response = await api.get("/letters/", { params });
    return response.data;
  },

  // create accepts either FormData (for attachments) or JSON (if you change)
  create: async (payload) => {
    // If payload is FormData -> send multipart/form-data
    if (payload instanceof FormData) {
      // create a fresh axios instance so Content-Type includes boundary automatically
      const config = {
        headers: {
          "Content-Type": "multipart/form-data",
        },
      };
      const response = await api.post("/letters/", payload, config);
      return response.data;
    } else {
      const response = await api.post("/letters/", payload);
      return response.data;
    }
  },

  getById: async (id) => {
    const response = await api.get(`/letters/${id}`);
    return response.data;
  },

  delete: async (id) => {
    const response = await api.delete(`/letters/${id}`);
    return response.data;
  },

  // helper to build attachment URL
  getAttachmentUrl: (filename) => {
    if (!filename) return null;
    return `${API_URL}/letters/attachment/${encodeURIComponent(filename)}`;
  },
};

/* ------------------------------
   Tasks
   ------------------------------ */
export const taskService = {
  getAll: async (params) => {
    const response = await api.get("/tasks/", { params });
    return response.data;
  },
  create: async (payload) => {
    const response = await api.post("/tasks/", payload);
    return response.data;
  },
  update: async (id, payload) => {
    const response = await api.put(`/tasks/${id}`, payload);
    return response.data;
  },
  delete: async (id) => {
    const response = await api.delete(`/tasks/${id}`);
    return response.data;
  },
};

export default api;
