import axios from "axios";
const API_BASE_URL = "http://localhost:4000";

const AxiosInstance = axios.create({
  baseURL: API_BASE_URL,
  headers: {
    "Content-Type": "application/json",
  },
});

// Add a request interceptor to inject the token dynamically
AxiosInstance.interceptors.request.use(
  (config) => {
    // Only access localStorage if we are in a browser environment
    if (typeof window !== "undefined") {
      const token = localStorage.getItem("token");
      if (token) {
        config.headers.Authorization = `Bearer ${token}`;
      }
    }
    return config;
  },
  (error) => Promise.reject(error),
);

export default AxiosInstance;