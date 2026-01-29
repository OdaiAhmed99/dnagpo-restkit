import axios from "axios";

const API_BASE = import.meta.env.VITE_API_BASE;
const AUTH_MODE = import.meta.env.VITE_AUTH_MODE || "cookie"; // cookie | header | hybrid

let onAuthFail = null;     // called when refresh fails (redirect to login)
let onAnyError = null;     // called for any request error (global display)

export function setApiHandlers({ authFail, anyError } = {}) {
  onAuthFail = authFail || null;
  onAnyError = anyError || null;
}

function getAccessToken() {
  return localStorage.getItem("access");
}
function getRefreshToken() {
  return localStorage.getItem("refresh");
}
function setAccessToken(t) {
  if (t) localStorage.setItem("access", t);
}
function setRefreshToken(t) {
  if (t) localStorage.setItem("refresh", t);
}
export function clearTokens() {
  localStorage.removeItem("access");
  localStorage.removeItem("refresh");
}

/** Prevent multiple refresh calls at the same time */
let refreshPromise = null;

async function refreshAccessToken() {
  // Cookie mode: refresh endpoint reads refresh cookie; body can be empty
  if (AUTH_MODE === "cookie") {
    await axios.post(`${API_BASE}/api/auth/refresh/`, {}, { withCredentials: true });
    return { access: null, refresh: null };
  }

  // Header/Hybrid: refresh token in localStorage (backend returns new access)
  const refresh = getRefreshToken();
  if (!refresh) throw new Error("No refresh token");

  const r = await axios.post(
    `${API_BASE}/api/auth/refresh/`,
    { refresh },
    { withCredentials: true }
  );

  if (r.data?.access) setAccessToken(r.data.access);
  if (r.data?.refresh) setRefreshToken(r.data.refresh);

  return { access: r.data?.access || null, refresh: r.data?.refresh || null };
}

function buildApiClient() {
  const api = axios.create({
    baseURL: API_BASE,
    withCredentials: AUTH_MODE !== "header", // cookie/hybrid => send cookies
  });

  // Attach Authorization header in header/hybrid
  api.interceptors.request.use((config) => {
    if (AUTH_MODE === "header" || AUTH_MODE === "hybrid") {
      const access = getAccessToken();
      if (access) config.headers.Authorization = `Bearer ${access}`;
    }
    return config;
  });

  api.interceptors.response.use(
    (res) => res,
    async (error) => {
      // Global error hook (for dev/toasts/logs)
      if (onAnyError) {
        onAnyError(error);
      }

      const original = error.config;
      const status = error.response?.status;

      // Only handle 401 once per request
      if (status === 401 && original && !original._retry) {
        original._retry = true;

        try {
          // Only one refresh call globally; others wait for it
          if (!refreshPromise) {
            refreshPromise = refreshAccessToken().finally(() => {
              refreshPromise = null;
            });
          }
          const tokens = await refreshPromise;

          // Retry original request
          if ((AUTH_MODE === "header" || AUTH_MODE === "hybrid") && tokens?.access) {
            original.headers.Authorization = `Bearer ${tokens.access}`;
          }
          return api(original);
        } catch (e) {
          // Refresh failed => logout + redirect to login
          clearTokens();
          if (onAuthFail) onAuthFail();
          return Promise.reject(e);
        }
      }

      return Promise.reject(error);
    }
  );

  return api;
}

// ✅ Singleton instance used everywhere
export const api = buildApiClient();
