"use client";

import { useEffect, useState } from "react";
import { getSuppliers, createSupplier, updateSupplier, deleteSupplier } from "@/app/lib/api-suppliers";

export default function SuppliersPage() {
    const [suppliers, setSuppliers] = useState([]);
    const [loading, setLoading] = useState(true);
    const [form, setForm] = useState({
        name: "",
        contact_name: "",
        phone: "",
        email: "",
        address: "",
    });
    const [editingSupplier, setEditingSupplier] = useState(null);

    const fetchSuppliers = async () => {
        setLoading(true);
        try {
            const data = await getSuppliers();
            setSuppliers(data);
        } catch (err) {
            console.error("Error fetching suppliers:", err);
        }
        setLoading(false);
    };

    useEffect(() => {
        fetchSuppliers();
    }, []);

    const handleChange = (e) => setForm({ ...form, [e.target.name]: e.target.value });

    const handleSubmit = async (e) => {
        e.preventDefault();
        try {
            if (editingSupplier) {
                await updateSupplier(editingSupplier.supplier_id, form);
            } else {
                await createSupplier(form);
            }
            setForm({ name: "", contact_name: "", phone: "", email: "", address: "" });
            setEditingSupplier(null);
            fetchSuppliers();
        } catch (err) {
            console.error("Error saving supplier:", err);
        }
    };

    const handleEdit = (supplier) => {
        setForm(supplier);
        setEditingSupplier(supplier);
    };

    const handleDelete = async (id) => {
        if (!confirm("Are you sure you want to delete this supplier?")) return;
        try {
            await deleteSupplier(id);
            fetchSuppliers();
        } catch (err) {
            console.error("Error deleting supplier:", err);
        }
    };

    return (
        <div>
            <h1 className="text-2xl font-bold mb-4">🏢 Suppliers</h1>

            <form onSubmit={handleSubmit} className="bg-white p-4 rounded shadow mb-6 grid grid-cols-2 gap-4">
                <input type="text" name="name" placeholder="Name" value={form.name} onChange={handleChange} className="border p-2 rounded" required />
                <input type="text" name="contact_name" placeholder="Contact Name" value={form.contact_name} onChange={handleChange} className="border p-2 rounded" />
                <input type="text" name="phone" placeholder="Phone" value={form.phone} onChange={handleChange} className="border p-2 rounded" />
                <input type="email" name="email" placeholder="Email" value={form.email} onChange={handleChange} className="border p-2 rounded" />
                <input type="text" name="address" placeholder="Address" value={form.address} onChange={handleChange} className="border p-2 rounded col-span-2" />
                <button type="submit" className="bg-blue-600 text-white px-4 py-2 rounded col-span-2">
                    {editingSupplier ? "Update Supplier" : "Add Supplier"}
                </button>
            </form>

            {loading ? (
                <p>Loading suppliers...</p>
            ) : (
                <table className="w-full bg-white rounded shadow">
                    <thead>
                        <tr className="bg-gray-200 text-left">
                            <th className="p-2">ID</th>
                            <th className="p-2">Name</th>
                            <th className="p-2">Contact Name</th>
                            <th className="p-2">Phone</th>
                            <th className="p-2">Email</th>
                            <th className="p-2">Address</th>
                            <th className="p-2">Actions</th>
                        </tr>
                    </thead>
                    <tbody>
                        {suppliers.map((s) => (
                            <tr key={s.supplier_id} className="border-t">
                                <td className="p-2">{s.supplier_id}</td>
                                <td className="p-2">{s.name}</td>
                                <td className="p-2">{s.contact_name}</td>
                                <td className="p-2">{s.phone}</td>
                                <td className="p-2">{s.email}</td>
                                <td className="p-2">{s.address}</td>
                                <td className="p-2 flex gap-2">
                                    <button onClick={() => handleEdit(s)} className="px-3 py-1 bg-yellow-500 text-white rounded">Edit</button>
                                    <button onClick={() => handleDelete(s.supplier_id)} className="px-3 py-1 bg-red-600 text-white rounded">Delete</button>
                                </td>
                            </tr>
                        ))}
                    </tbody>
                </table>
            )}
        </div>
    );
}
