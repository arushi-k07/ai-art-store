import axios from "axios";

// One shared axios "instance" so every request automatically:
// 1. goes to the right backend URL
// 2. carries the logged-in user's token, if there is one
const api = axios.create({
  baseURL: import.meta.env.VITE_API_URL || "http://localhost:5000",
});

api.interceptors.request.use((config) => {
  const token = localStorage.getItem("token");
  if (token) config.headers.Authorization = `Bearer ${token}`;
  return config;
});

export default api;
