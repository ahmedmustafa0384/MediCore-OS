import axios from "axios";

const API_BASE_URL = process.env.NEXT_PUBLIC_API_URL || "http://localhost:4000";

const AxiosInstance = axios.create({
  baseURL: API_BASE_URL,
  headers: {
    "Content-Type": "application/json",
  },
});

let isRefreshing = false;
let refreshSubscribers = [];

const onTokenRefreshed = (token) => {
  refreshSubscribers.forEach((cb) => cb(token));
  refreshSubscribers = [];
};

const addRefreshSubscriber = (cb) => {
  refreshSubscribers.push(cb);
};

// Request interceptor - inject token from sessionStorage
AxiosInstance.interceptors.request.use(
  (config) => {
    if (typeof window !== "undefined") {
      const token = sessionStorage.getItem("clinic_token");
      if (token) {
        config.headers.Authorization = `Bearer ${token}`;
      }
    }
    return config;
  },
  (error) => Promise.reject(error)
);

// Response interceptor - handle 401 with token refresh, 403/409 with clear messages
AxiosInstance.interceptors.response.use(
  (response) => response,
  async (error) => {
    const originalRequest = error.config;
    originalRequest._retry = originalRequest._retry || false;

    if (error.response?.status === 401 && !originalRequest._retry) {
      if (!isRefreshing) {
        isRefreshing = true;
        try {
          const refreshToken = sessionStorage.getItem("clinic_refresh_token");
          if (!refreshToken) {
            throw new Error("No refresh token");
          }
          const response = await axios.post(`${API_BASE_URL}/auth/refresh`, {
            refreshToken,
          });
          const { accessToken } = response.data;
          sessionStorage.setItem("clinic_token", accessToken);
          AxiosInstance.defaults.headers.common.Authorization = `Bearer ${accessToken}`;
          onTokenRefreshed(accessToken);
          isRefreshing = false;
        } catch (refreshError) {
          isRefreshing = false;
          sessionStorage.removeItem("clinic_token");
          sessionStorage.removeItem("clinic_refresh_token");
          if (typeof window !== "undefined") {
            window.location.href = "/login";
          }
          return Promise.reject(refreshError);
        }
      }

      return new Promise((resolve) => {
        addRefreshSubscriber((newToken) => {
          originalRequest.headers.Authorization = `Bearer ${newToken}`;
          resolve(AxiosInstance(originalRequest));
        });
      });
    }

    // Handle 403 - Forbidden
    if (error.response?.status === 403) {
      const message = error.response.data?.message || "Access denied - insufficient permissions";
      return Promise.reject(new Error(message));
    }

    // Handle 409 - Conflict (e.g., double booking, idempotency)
    if (error.response?.status === 409) {
      const message = error.response.data?.message || "Request conflict - please try again";
      return Promise.reject(new Error(message));
    }

    return Promise.reject(error);
  }
);

export default AxiosInstance;