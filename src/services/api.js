
import axios from "axios";

const API = axios.create({
  baseURL: import.meta.env.VITE_API_BASE_URL || "",
  headers: {
    "Content-Type": "application/json",
  },
});

// REQUEST INTERCEPTOR
API.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem("ocai_token");
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => Promise.reject(error)
);

// RESPONSE INTERCEPTOR
API.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response?.status === 401) {
      localStorage.removeItem("ocai_token");
      localStorage.removeItem("ocai_user");
      window.dispatchEvent(new Event("ocai:unauthorized"));
    }

    return Promise.reject(error);
  }
);

export const authService = {
  register: async (data) => {
    const response = await API.post("/api/auth/register", data);
    return response.data;
  },

  login: async (data) => {
    const response = await API.post("/api/auth/login", data);

    const { token, user } = response.data;

    localStorage.setItem("ocai_token", token);
    localStorage.setItem("ocai_user", JSON.stringify(user));

    return response.data;
  },
};

export const awardService = {
  list: () => API.get("/api/awards"),
  delete: (id) => API.delete(`/api/admin/awards/${id}`),
  update: (id, data) => API.patch(`/api/admin/awards/${id}`, data),
  create: (data) => API.post("/api/admin/awards", data),
};

export const nominationService = {
  create: (data) => API.post("/api/nominations", data),
  mine: () => API.get("/api/nominations/me"),
  list: () => API.get("/api/nominations"),
  get: (id) => API.get(`/api/nominations/${id}`),
  updateStatus: (id, data) => API.patch(`/api/nominations/${id}/status`, data),
};

export const adminService = {
  dashboard:  () => API.get("/api/admin/dashboard"),
  nominations: () => API.get("/api/admin/nominations"),
  updateNomination: (id, data) =>  API.patch(`/api/admin/nominations/${id}/status`, data),
  createAward: (data) =>  API.post(`/api/admin/awards`, data),
  updateAward: (id, data) => API.patch(`/api/admin/awards/${id}`, data),
  deleteAward: (id) => API.delete(`/api/admin/awards/${id}`),
  users: () => API.get("/api/admin/users"),
  userDetail: (id) => API.get(`/api/admin/users/${id}`),
};

export default API;
