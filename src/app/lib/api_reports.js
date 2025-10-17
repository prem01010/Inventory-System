import { apiFetch } from "./api";

// GET all items
export const getReports = () => apiFetch("/api/reports");

export const updateReport = ( data) =>
    apiFetch(`/api/reports`, { method: "POST", body: JSON.stringify(data) });
