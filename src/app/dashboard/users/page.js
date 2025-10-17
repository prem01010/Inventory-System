"use client";

import { useEffect, useState } from "react";
import {
    getUsers, createUser, updateUser, deleteUser as apiDeleteUser
} from "@/app/lib/apiuser"; // we'll create this helper next
import { getRoles } from "@/app/lib/apiroles";

export default function UsersPage() {
    const [users, setUsers] = useState([]);
    const [roles, setRoles] = useState([]);
    const [loading, setLoading] = useState(true);
    const [form, setForm] = useState({
        name: "",
        email: "",
        password: "",
        role_id: 2, // default to Staff
        company_id: 2
    });
    const [editingUser, setEditingUser] = useState(null);
   
    // Fetch users
    const fetchUsers = async () => {
        setLoading(true);
        try {
            const data = await getUsers();
            setUsers(data);
        } catch (err) {
            console.error("Error fetching users:", err);
        }
        setLoading(false);
    };

    // Fetch roles (Admin, Staff)
    const fetchRoles = async () => {
        try {
            const data = await getRoles();
            setRoles(data);
        } catch (err) {
            console.error("Error fetching roles:", err);
        }
    };

    useEffect(() => {
        fetchUsers();
        fetchRoles();
    }, []);

    // Handle input change
    const handleChange = (e) => {
        setForm({ ...form, [e.target.name]: e.target.value });
    };

    // Create or Update user
    const handleSubmit = async (e) => {
        e.preventDefault();
        try {
            if (editingUser) {
                await updateUser(editingUser.user_id, form);
            } else {
                await createUser(form);
            }

            setForm({ name: "", email: "", password: "", role_id: 2 });
            setEditingUser(null);
            fetchUsers();
        } catch (err) {

            console.error("Error saving user:", err);
        }
    };

    // Edit user
    const handleEdit = (user) => {
        setForm({ ...user, password: "" }); // don’t show password
        setEditingUser(user);
    };

    // Delete user
    const handleDelete = async (id) => {
        if (!confirm("Are you sure you want to delete this user?")) return;
        try {
            await apiDeleteUser(id);
            fetchUsers();
        } catch (err) {
            console.error("Error deleting user:", err);
        }
    };

    return (
        <div>
            <h1 className="text-2xl font-bold mb-4">👥 Users</h1>

            {/* Add / Edit Form */}
            <form
                onSubmit={handleSubmit}
                className="bg-white p-4 rounded shadow mb-6 grid grid-cols-2 gap-4"
            >
                <input
                    type="text"
                    name="name"
                    placeholder="Full Name"
                    value={form.name}
                    onChange={handleChange}
                    className="border p-2 rounded"
                    required
                />
                <input
                    type="email"
                    name="email"
                    placeholder="Email"
                    value={form.email}
                    onChange={handleChange}
                    className="border p-2 rounded"
                    required
                />
                {!editingUser && (
                    <input
                        type="password"
                        name="password"
                        placeholder="Password"
                        value={form.password}
                        onChange={handleChange}
                        className="border p-2 rounded"
                        required
                    />
                )}
                <select
                    name="role_id"
                    value={form.role_id}
                    onChange={handleChange}
                    className="border p-2 rounded"
                >
                    {roles.map((role) => (
                        <option key={role.role_id} value={role.role_id}>
                            {role.role_name}
                        </option>
                    ))}
                </select>

                <button
                    type="submit"
                    className="bg-blue-600 text-white px-4 py-2 rounded col-span-2"
                >
                    {editingUser ? "Update User" : "Add User"}
                </button>
            </form>

            {/* Users Table */}
            {loading ? (
                <p>Loading users...</p>
            ) : (
                <table className="w-full bg-white rounded shadow">
                    <thead>
                        <tr className="bg-gray-200 text-left">
                            <th className="p-2">ID</th>
                            <th className="p-2">Name</th>
                            <th className="p-2">Email</th>
                            <th className="p-2">Role</th>
                            <th className="p-2">Created At</th>
                            <th className="p-2">Actions</th>
                        </tr>
                    </thead>
                    <tbody>
                        {users.map((u) => (
                            <tr key={u.user_id} className="border-t">
                                <td className="p-2">{u.user_id}</td>
                                <td className="p-2">{u.name}</td>
                                <td className="p-2">{u.email}</td>
                                <td className="p-2">
                                    {roles.find((r) => r.role_id === u.role_id)?.role_name || "Unknown"}
                                </td>
                                <td className="p-2">
                                    {u.created_at ? new Date(u.created_at).toLocaleString() : "-"}
                                </td>
                                <td className="p-2 flex gap-2">
                                    <button
                                        onClick={() => handleEdit(u)}
                                        className="px-3 py-1 bg-yellow-500 text-white rounded"
                                    >
                                        Edit
                                    </button>
                                    <button
                                        onClick={() => handleDelete(u.user_id)}
                                        className="px-3 py-1 bg-red-600 text-white rounded"
                                    >
                                        Delete
                                    </button>
                                </td>
                            </tr>
                        ))}
                    </tbody>
                </table>
            )}
        </div>
    );
}
