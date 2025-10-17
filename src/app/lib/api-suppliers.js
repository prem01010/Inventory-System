import { apiFetch } from "./api";

// GET all suppliers
export const getSuppliers = () => apiFetch("/api/supplier");

// GET single supplier
export const getSupplier = (id) => apiFetch(`/api/supplier/${id}`);

// CREATE new supplier
export const createSupplier = (data) =>
  apiFetch("/api/supplier", { method: "POST", body: JSON.stringify(data) });

// UPDATE supplier
export const updateSupplier = (id, data) =>
  apiFetch(`/api/supplier/${id}`, { method: "PUT", body: JSON.stringify(data) });

// DELETE supplier
export const deleteSupplier = (id) =>
  apiFetch(`/api/supplier/${id}`, { method: "DELETE" });
