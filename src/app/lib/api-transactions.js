import { apiFetch } from "./api";

// GET all transactions
export const getTransactions = () => apiFetch("/api/transactions");

// GET single transaction
export const getTransaction = (id) => apiFetch(`/api/transactions/${id}`);

// CREATE new transaction
export const createTransaction = (data) =>
    apiFetch("/api/transactions", { method: "POST", body: JSON.stringify(data) });

// UPDATE transaction
export const updateTransaction = (id, data) =>
    apiFetch(`/api/transactions/${id}`, { method: "PUT", body: JSON.stringify(data) });

// DELETE transaction
export const deleteTransaction = (id) =>
    apiFetch(`/api/transactions/${id}`, { method: "DELETE" });
