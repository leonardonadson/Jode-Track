import axios from "axios";

export const baseApi = axios.create({
    baseURL: "http://localhost:5444",
    timeout: 1000
})