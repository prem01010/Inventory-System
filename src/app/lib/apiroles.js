import { apiFetch } from "./api";

export const getRoles = () => apiFetch("/api/roles");
