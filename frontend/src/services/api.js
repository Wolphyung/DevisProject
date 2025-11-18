import axios from "axios";

// =====================================
// BASE URL API
// =====================================
const API_BASE_URL = "http://localhost:8000/api";

const api = axios.create({
  baseURL: API_BASE_URL,
  headers: {
    "Content-Type": "application/json",
    Accept: "application/json",
  }
});

// =====================================================
// INTERCEPTEUR → Authorization: Bearer TOKEN
// =====================================================
api.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem("auth_token");
    if (token) config.headers.Authorization = `Bearer ${token}`;
    return config;
  },
  (error) => Promise.reject(error)
);

// =====================================================
// INTERCEPTEUR → Gestion erreurs
// =====================================================
api.interceptors.response.use(
  (response) => response,
  (error) => {
    console.error("API Error:", error.response?.data);

    // Si 401 → déconnexion automatique
    /*if (error.response?.status === 401) {
      localStorage.removeItem("auth_token");
      localStorage.removeItem("auth_user");
      window.location.href = "/login";
    }*/

    return Promise.reject(error);
  }
);

// =====================================================
// SANCTUM CSRF (si tu veux utiliser Sanctum pour certaines routes)
// =====================================================
const sanctumApi = axios.create({
  baseURL: "http://localhost:8000",
  withCredentials: true,
});

// =====================================
// AUTH API
// =====================================
export const authAPI = {
  login: async (credentials) => {
    await sanctumApi.get("/sanctum/csrf-cookie"); // Si tu utilises CSRF Sanctum
    const response = await api.post("/login", credentials);

    if (response.data.token) {
      localStorage.setItem("auth_token", response.data.token);
      localStorage.setItem("auth_user", JSON.stringify(response.data.user));
    }

    return response;
  },

  logout: async () => {
    await api.post("/logout");
    localStorage.removeItem("auth_token");
    localStorage.removeItem("auth_user");
  },

  getUser: () => api.get("/user"),
  register: (data) => api.post("/register", data),
};

// =====================================
// PROJECT API
// =====================================
export const projectAPI = {
  getAll: () => api.get("/projects"),
  getById: (id) => api.get(`/projects/${id}`),
  create: (data) =>
    api.post("/projects", data, {
      headers: { "Content-Type": "multipart/form-data" },
    }),
  update: (id, data) => api.put(`/projects/${id}`, data),
  delete: (id) => api.delete(`/projects/${id}`),
};

// =====================================
// CLIENT API
// =====================================
export const clientAPI = {
  getAll: () => api.get("/clients"),
  getById: (id) => api.get(`/clients/${id}`),
  create: (data) => api.post("/clients", data),
  update: (id, data) => api.put(`/clients/${id}`, data),
  delete: (id) => api.delete(`/clients/${id}`),
  search: (q) => api.get("/clients/search", { params: { q } }),
};

// =====================================
// QUOTE / DEVIS API
// =====================================
export const quoteAPI = {
  getAll: () => api.get("/devis"),
  getById: (id) => api.get(`/devis/${id}`),
  create: (data) => api.post("/devis", data),
  update: (id, data) => api.put(`/devis/${id}`, data),
  delete: (id) => api.delete(`/devis/${id}`),
  downloadPdf: (id) =>
    api.get(`/devis/${id}/download-pdf`, { responseType: "blob" }),
};

// =====================================
// CONTACT API
// =====================================
export const contactAPI = {
  getAll: () => api.get("/contacts"),
  getById: (id) => api.get(`/contacts/${id}`),
  create: (data) => api.post("/contacts", data),
  update: (id, data) => api.put(`/contacts/${id}`, data),
  delete: (id) => api.delete(`/contacts/${id}`),
};

// =====================================
// STATISTIQUES API
// =====================================
export const statsAPI = {
  getQuoteStats: () => api.get("/statistiques/devis"),
  getProjectStats: () => api.get("/statistiques/projets"),
  getClientStats: () => api.get("/statistiques/clients"),
  getDashboardStats: () => api.get("/statistiques/dashboard"),
  getMonthlyStats: (year) =>
    api.get("/statistiques/monthly", { params: { year } }),
  getConversionRates: () => api.get("/statistiques/conversion-rates"),
};

// =====================================
// GESTION ERREURS UTILE
// =====================================
export const handleApiError = (error) => {
  if (error.response) {
    return {
      message:
        error.response.data?.message ||
        error.response.data?.error ||
        "Erreur serveur",
      status: error.response.status,
    };
  } else if (error.request) {
    return { message: "Serveur injoignable", status: 0 };
  }
  return { message: error.message, status: -1 };
};

export default api;
