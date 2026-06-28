import axios from "axios";
import { useActiveUser } from "../stores/activeUser";

export const baseApi = axios.create({
    baseURL: import.meta.env.VITE_API_URL ?? "http://127.0.0.1:8000",
    timeout: 10000
});

baseApi.interceptors.request.use(
  (config) => {
    const token = useActiveUser.getState().token;
    if (token && config.url !== "/auth/login" && config.url !== "/auth/register") {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => {
    return Promise.reject(error);
  }
);
