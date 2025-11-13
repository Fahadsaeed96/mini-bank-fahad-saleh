import axios from "axios";
import storage from "./storage";

const api = axios.create({
  baseURL: "https://react-bank-project.eapi.joincoded.com/mini-project/api",
  timeout: 10000, // 10 second timeout
  headers: {
    "Content-Type": "application/json",
  },
});

api.interceptors.request.use(async (config) => {
  const token = await storage.getToken();
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }

  if (config.data instanceof FormData) {
    delete config.headers["Content-Type"];
  }
  return config;
});

api.interceptors.response.use(
  (response) => response,
  (error) => {
    // Don't override error messages for 500 errors - let the actual error show
    if (error.response?.status === 500) {
      // Keep the original error message for 500 errors
      return Promise.reject(error);
    }

    if (
      error.response?.data?.message === "ERROR" ||
      error.response?.status === 404
    ) {
      const isAuthEndpoint = error.config?.url?.includes("/auth/");
      if (isAuthEndpoint) {
        error.message =
          "Backend server is not available. The API appears to be down. Please check if the backend is deployed and running.";
      } else {
        error.message =
          "Backend server is not available. Please check if the API is running.";
      }
    } else if (!error.response) {
      error.message = "Network error. Please check your internet connection.";
    }
    return Promise.reject(error);
  }
);

export default api;
