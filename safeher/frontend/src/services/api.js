/**
 * Centralized Axios client for backend communication.
 * The base URL is read from the frontend environment configuration, with a
 * local default provided for development and academic evaluation.
 */
import axios from "axios";

const DEFAULT_API_HOST = "127.0.0.1";
const DEFAULT_API_PORT = "5002";
export const BASE_URL =
  import.meta.env.VITE_API_URL ||
  `http://${DEFAULT_API_HOST}:${DEFAULT_API_PORT}`;

export const api = axios.create({
  baseURL: BASE_URL,
  headers: {
    "Content-Type": "application/json",
  },
});

// Accepts either a raw array response or the common `{ success, data }` shape.
export const extractCollection = (payload) => {
  if (Array.isArray(payload)) return payload;
  if (Array.isArray(payload?.data)) return payload.data;
  return [];
};

// Adds the stored authentication token to outgoing requests when available.
api.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem("safeher_token");
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (err) => Promise.reject(err)
);

// Handles expired or invalid sessions by clearing local state and redirecting.
api.interceptors.response.use(
  (res) => res,
  (err) => {
    if (err.response?.status === 401) {
      const storedUser = localStorage.getItem("safeher_user");
      let isAdmin = false;
      if (storedUser) {
        try {
          isAdmin = Boolean(JSON.parse(storedUser)?.isAdmin);
        } catch {
          isAdmin = false;
        }
      }
      localStorage.removeItem("safeher_token");
      localStorage.removeItem("safeher_user");
      window.location.href = isAdmin ? "/admin/login" : "/login";
    }
    return Promise.reject(err);
  }
);

export default api;
