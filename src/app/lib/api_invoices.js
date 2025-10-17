import { apiFetch } from "./api";

// GET all invoices
export const getInvoices = () => apiFetch("/api/invoices");

// GET single Invoice
export const getInvoice = (id) => apiFetch(`/api/invoices/${id}`);

// CREATE new Invoice
export const createInvoice = (data) =>
    apiFetch("/api/invoices", { method: "POST", body: JSON.stringify(data) });

// UPDATE Invoice
export const updateInvoice = (id, data) =>
    apiFetch(`/api/invoices/${id}`, { method: "PUT", body: JSON.stringify(data) });

// DELETE Invoice
export const deleteInvoice = (id) =>
    apiFetch(`/api/invoices/${id}`, { method: "DELETE" });
