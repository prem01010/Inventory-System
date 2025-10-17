import { apiFetch } from "./api";

// GET all items
export const getItems = () => apiFetch("/api/items");

// GET single item
export const getItem = (id) => apiFetch(`/api/items/${id}`);

// CREATE new item
export const createItem = (data) =>
  apiFetch("/api/items", { method: "POST", body: JSON.stringify(data) });

// UPDATE item
export const updateItem = (id, data) =>
  apiFetch(`/api/items/${id}`, { method: "PUT", body: JSON.stringify(data) });

// DELETE item
export const deleteItem = (id) =>
  apiFetch(`/api/items/${id}`, { method: "DELETE" });
