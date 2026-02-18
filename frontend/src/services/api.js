import axios from "axios";

const ACCESS_TOKEN_KEY = "recipe_access_token";
const REFRESH_TOKEN_KEY = "recipe_refresh_token";
const USER_KEY = "recipe_user";

export const API_BASE_URL =
  import.meta.env.VITE_API_BASE_URL || "http://127.0.0.1:8000";

const api = axios.create({
  baseURL: API_BASE_URL,
});

let refreshPromise = null;

export function getAccessToken() {
  return localStorage.getItem(ACCESS_TOKEN_KEY);
}

export function getRefreshToken() {
  return localStorage.getItem(REFRESH_TOKEN_KEY);
}

export function setTokens(access, refresh) {
  localStorage.setItem(ACCESS_TOKEN_KEY, access);
  localStorage.setItem(REFRESH_TOKEN_KEY, refresh);
}

export function clearTokens() {
  localStorage.removeItem(ACCESS_TOKEN_KEY);
  localStorage.removeItem(REFRESH_TOKEN_KEY);
}

export function getStoredUser() {
  const raw = localStorage.getItem(USER_KEY);
  if (!raw) {
    return null;
  }

  try {
    return JSON.parse(raw);
  } catch {
    return null;
  }
}

export function setStoredUser(user) {
  localStorage.setItem(USER_KEY, JSON.stringify(user));
}

export function clearStoredUser() {
  localStorage.removeItem(USER_KEY);
}

export function clearAuthStorage() {
  clearTokens();
  clearStoredUser();
}

function parseError(error, fallback = "Request failed.") {
  const data = error?.response?.data;
  if (!data) {
    return fallback;
  }
  if (typeof data === "string") {
    return data;
  }
  if (Array.isArray(data)) {
    return data.join(" ");
  }
  if (typeof data.detail === "string") {
    return data.detail;
  }
  if (typeof data === "object") {
    return Object.entries(data)
      .map(([key, value]) => {
        const message = Array.isArray(value) ? value.join(", ") : String(value);
        return `${key}: ${message}`;
      })
      .join(" | ");
  }
  return fallback;
}

async function refreshAccessToken() {
  if (!refreshPromise) {
    const refresh = getRefreshToken();
    if (!refresh) {
      throw new Error("No refresh token available.");
    }

    refreshPromise = axios
      .post(`${API_BASE_URL}/api/token/refresh/`, { refresh })
      .then((response) => {
        const newAccessToken = response.data.access;
        setTokens(newAccessToken, refresh);
        return newAccessToken;
      })
      .finally(() => {
        refreshPromise = null;
      });
  }

  return refreshPromise;
}

api.interceptors.request.use((config) => {
  const token = getAccessToken();
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

api.interceptors.response.use(
  (response) => response,
  async (error) => {
    const originalRequest = error.config;
    const isUnauthorized = error.response?.status === 401;
    const hasRefreshToken = Boolean(getRefreshToken());
    const isRefreshEndpoint = originalRequest?.url?.includes("/api/token/refresh/");

    if (isUnauthorized && hasRefreshToken && !originalRequest?._retry && !isRefreshEndpoint) {
      originalRequest._retry = true;
      try {
        const newAccessToken = await refreshAccessToken();
        originalRequest.headers.Authorization = `Bearer ${newAccessToken}`;
        return api(originalRequest);
      } catch (refreshError) {
        clearAuthStorage();
        return Promise.reject(refreshError);
      }
    }

    return Promise.reject(error);
  }
);

export async function loginApi(credentials) {
  const response = await axios.post(`${API_BASE_URL}/api/token/`, credentials);
  return response.data;
}

export async function registerApi(payload) {
  const response = await axios.post(`${API_BASE_URL}/api/register/`, payload);
  return response.data;
}

export async function getProfileApi() {
  const response = await api.get("/api/profile/");
  return response.data;
}

export async function updateProfileApi(payload) {
  const response = await api.patch("/api/profile/", payload);
  return response.data;
}

export async function getDashboardStatsApi() {
  const response = await api.get("/api/dashboard-stats/");
  return response.data;
}

export async function getRecipesApi(params) {
  const response = await api.get("/api/recipes/", { params });
  return response.data;
}

export async function getRecipeDetailsApi(recipeId) {
  const response = await api.get(`/api/recipes/${recipeId}/`);
  return response.data;
}

export async function createRecipeApi(payload) {
  const response = await api.post("/api/recipes/", payload, {
    headers: { "Content-Type": "multipart/form-data" },
  });
  return response.data;
}

export async function updateRecipeApi(recipeId, payload) {
  const response = await api.patch(`/api/recipes/${recipeId}/`, payload, {
    headers: { "Content-Type": "multipart/form-data" },
  });
  return response.data;
}

export async function deleteRecipeApi(recipeId) {
  const response = await api.delete(`/api/recipes/${recipeId}/`);
  return response.data;
}

export async function incrementRecipeViewApi(recipeId) {
  const response = await api.post(`/api/recipes/${recipeId}/increment-view/`);
  return response.data;
}

export async function getMyRecipesApi(params) {
  const response = await api.get("/api/my-recipes/", { params });
  return response.data;
}

export async function getReportsApi(params) {
  const response = await api.get("/api/reports/", { params });
  return response.data;
}

export async function getAdminDashboardApi() {
  const response = await api.get("/api/admin/dashboard/");
  return response.data;
}

export async function getAdminUsersApi(params) {
  const response = await api.get("/api/admin/users/", { params });
  return response.data;
}

export async function getAdminUserDetailsApi(userId) {
  const response = await api.get(`/api/admin/users/${userId}/`);
  return response.data;
}

export async function toggleAdminUserBlockApi(userId) {
  const response = await api.post(`/api/admin/users/${userId}/toggle-block/`);
  return response.data;
}

export async function getAdminRecipesApi(params) {
  const response = await api.get("/api/admin/recipes/", { params });
  return response.data;
}

export async function getActivityMonitorApi(params) {
  const response = await api.get("/api/admin/activities/", { params });
  return response.data;
}

export { api, parseError };
